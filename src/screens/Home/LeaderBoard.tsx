import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  BackHandler,
  Dimensions,
  FlatList,
  PanResponder,
  StyleSheet,
  Text,
  View,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Image,
  TouchableOpacity,
} from "react-native";
import { moderateScale } from "@utils/scaling";
import { useNavigation } from "@react-navigation/native";
import Podium from "@components/molecules/Podium";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import Star from "@assets/Svg/Star";
import LinearGradient from "react-native-linear-gradient";
import fontFamily from "@constants/fontFamily";
import { jwtDecode } from "jwt-decode";
import apiConfig from "@utils/apiConfig";
const BASE_URL = `${apiConfig.BASE_URL}/api`;
import { useSafeAreaInsets } from "react-native-safe-area-context";
import axios from "axios";

interface StudentImage {
  [studentId: string]: string;
}

interface LeaderboardItem {
  student_id: number;
  first_name: string;
  last_name: string;
  class?: string;
  total_points: number;
}

const LeaderBoard = () => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const navigation = useNavigation();
  const [leaderboardData, setLeaderBoardData] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [studentImages, setStudentImages] = useState<StudentImage>({});
  const [loadingImages, setLoadingImages] = useState<{ [key: string]: boolean }>({});
  const screenHeight = Dimensions.get("window").height;
  const minHeight = screenHeight * 0.4;
  const maxHeight = screenHeight * 0.8;
  const flatListHeight = useRef(new Animated.Value(minHeight)).current;
  const scrollOffset = useRef(0);
  const flatListRef = useRef<FlatList>(null);
  const isAtTop = useRef(true);
  const isExpanded = useRef(false);
  const isAnimating = useRef(false);
  const lastScrollY = useRef(0);
  const insets = useSafeAreaInsets();
  const imageFetchController = useRef(new AbortController());
  const imageCache = useRef<StudentImage>({}); // Persistent image cache

  // Improved PanResponder for drag handle
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        isAnimating.current = true;
      },
      onPanResponderMove: (_, gestureState) => {
        const currentHeight = flatListHeight.__getValue();
        const newHeight = Math.max(minHeight, Math.min(maxHeight, currentHeight - gestureState.dy));
        flatListHeight.setValue(newHeight);
      },
      onPanResponderRelease: (_, gestureState) => {
        const currentHeight = flatListHeight.__getValue();
        const velocity = gestureState.vy;
        
        let targetHeight;
        if (Math.abs(velocity) > 0.5) {
          targetHeight = velocity < 0 ? maxHeight : minHeight;
        } else {
          const midPoint = (minHeight + maxHeight) / 2;
          targetHeight = currentHeight > midPoint ? maxHeight : minHeight;
        }
        
        isExpanded.current = targetHeight === maxHeight;
        isAnimating.current = true;
        
        Animated.spring(flatListHeight, {
          toValue: targetHeight,
          useNativeDriver: false,
          damping: 20,
          stiffness: 90,
          restSpeedThreshold: 0.5,
        }).start(() => {
          isAnimating.current = false;
        });
      },
    }),
  ).current;

  // Improved scroll handler with better detection
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const scrollDiff = offsetY - lastScrollY.current;
    lastScrollY.current = offsetY;
    
    scrollOffset.current = offsetY;
    isAtTop.current = offsetY <= 0;

    // Only trigger expand/collapse if not currently animating
    if (isAnimating.current) return;

    // Expand when scrolling up from near top
    if (scrollDiff > 5 && offsetY < 50 && !isExpanded.current) {
      isExpanded.current = true;
      isAnimating.current = true;
      Animated.spring(flatListHeight, {
        toValue: maxHeight,
        useNativeDriver: false,
        damping: 20,
        stiffness: 90,
      }).start(() => {
        isAnimating.current = false;
      });
    }
  };

  const onPressNotification = () => {
    navigation.navigate("Notification");
  };

  const handleScrollBeginDrag = () => {
    // Reset animation state when user starts scrolling
    isAnimating.current = false;
  };

  const handleScrollEndDrag = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    const velocityY = event.nativeEvent.velocity?.y || 0;

    // Collapse when pulled down from top with sufficient velocity
    if (offsetY <= 10 && velocityY > 1.5 && isExpanded.current && !isAnimating.current) {
      isExpanded.current = false;
      isAnimating.current = true;
      Animated.spring(flatListHeight, {
        toValue: minHeight,
        useNativeDriver: false,
        damping: 20,
        stiffness: 90,
      }).start(() => {
        isAnimating.current = false;
      });
    }
  };

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;

    // Ensure expanded state when scrolled away from top
    if (offsetY > 50 && !isExpanded.current && !isAnimating.current) {
      isExpanded.current = true;
      isAnimating.current = true;
      Animated.spring(flatListHeight, {
        toValue: maxHeight,
        useNativeDriver: false,
        damping: 20,
        stiffness: 90,
      }).start(() => {
        isAnimating.current = false;
      });
    }
  };

  const fetchDecodeToken = useCallback((token: string) => {
    if (!token) return;

    try {
      const decodedToken = jwtDecode(token);
      const userId =
        (decodedToken as any)?.id ||
        (decodedToken as any)?.sub ||
        (decodedToken as any)?.student_id ||
        null;
      setCurrentUserId(userId);
    } catch (error) {
      console.error("Invalid Token", error);
    }
  }, []);

  // Optimized image fetching with persistent cache
  const fetchStudentImage = async (studentId: number) => {
    // Check both state and persistent cache
    if (studentImages[studentId] || imageCache.current[studentId] || loadingImages[studentId]) {
      return;
    }

    try {
      setLoadingImages((prev) => ({ ...prev, [studentId]: true }));

      const imageUrl = `${BASE_URL}/get-image?imageId=Image-EdApp:${studentId}:learner`;

      const response = await axios.get(imageUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: imageFetchController.current.signal,
        timeout: 10000,
      });

      if (response.status === 200 && response.data?.dataUrl) {
        const dataUrl = response.data.dataUrl;

        // Update both state and persistent cache
        imageCache.current[studentId] = dataUrl;
        setStudentImages((prev) => ({
          ...prev,
          [studentId]: dataUrl,
        }));
      }
    } catch (error: any) {
      if (error.name !== "AbortError" && error.name !== "CanceledError") {
        console.error(`Error fetching image for student ${studentId}:`, error);
        // Cache the failure to prevent retries
        imageCache.current[studentId] = "";
      }
    } finally {
      setLoadingImages((prev) => ({ ...prev, [studentId]: false }));
    }
  };

  // Initialize images from cache on mount
  useEffect(() => {
    if (Object.keys(imageCache.current).length > 0) {
      setStudentImages({ ...imageCache.current });
    }
  }, []);

  // Cleanup function
  useEffect(() => {
    return () => {
      imageFetchController.current.abort();
    };
  }, []);

  useEffect(() => {
    const fetchLeaderBoard = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${BASE_URL}/student-leader-board`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();
        const leaderboard = data?.leaderBoard || [];
        setLeaderBoardData(leaderboard);

        // Fetch images only for visible items initially
        if (leaderboard.length > 0) {
          const itemsToFetch = leaderboard.slice(0, 20);
          itemsToFetch.forEach((student: LeaderboardItem) => {
            if (student.student_id) {
              fetchStudentImage(student.student_id);
            }
          });
        }
      } catch (error) {
        console.error("Error fetching leaderboard:", error);
        setLeaderBoardData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDecodeToken(token);
    fetchLeaderBoard();
  }, [token, fetchDecodeToken]);

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const renderMedal = (index: number) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return null;
  };

  // Memoized render function to prevent unnecessary re-renders
  const renderListItem = useCallback(({ item, index }: { item: LeaderboardItem; index: number }) => {
    if (!item || !item.student_id) {
      return (
        <View style={styles.listItemContainer}>
          <View style={styles.listItem}>
            <Text style={styles.errorText}>Loading...</Text>
          </View>
        </View>
      );
    }

    const isCurrentUser = item.student_id === currentUserId;
    // Check both state and cache for images
    const imageUri = studentImages[item.student_id] || imageCache.current[item.student_id];
    const isLoadingImage = loadingImages[item.student_id];
    const medal = renderMedal(index);

    return (
      <View style={[styles.listItemContainer, isCurrentUser && styles.currentUserContainer]}>
        <View style={styles.listItem}>
          <View style={styles.rankContainer}>
            {medal && <Text style={styles.medal}>{medal}</Text>}
            <Text
              style={[
                styles.rankText,
                index < 3 && styles.topThreeRankText,
                isCurrentUser && styles.currentUserRankText,
              ]}
            >
              {index + 1}.
            </Text>
          </View>

          <View style={styles.imageContainer}>
            {isLoadingImage ? (
              <View style={styles.loadingImage}>
                <ActivityIndicator size="small" color="#3A86FF" />
              </View>
            ) : imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={styles.studentImage}
                onError={() => {
                  console.warn(`Failed to load image for student ${item.student_id}`);
                  // Mark as failed in cache
                  imageCache.current[item.student_id] = "";
                  setStudentImages((prev) => ({
                    ...prev,
                    [item.student_id]: "",
                  }));
                }}
              />
            ) : (
              <View style={styles.placeholderImage}>
                <Text style={styles.placeholderText}>
                  {`${item.first_name?.[0] ?? ""}${item.last_name?.[0] ?? ""}`}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.userInfo}>
            <Text
              style={[styles.name, isCurrentUser && styles.currentUserName]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {`${item?.first_name ?? ""} ${item?.last_name ?? ""}${isCurrentUser ? " (You)" : ""}`}
            </Text>

            {!!item?.class && (
              <Text
                style={[styles.standard, isCurrentUser && styles.currentUserStandard]}
                numberOfLines={1}
              >
                {String(item.class)}
              </Text>
            )}
          </View>

          <View
            style={[styles.pointsContainer, isCurrentUser && styles.currentUserPointsContainer]}
          >
            <Star />
            <Text style={[styles.points, isCurrentUser && styles.currentUserPoints]}>
              {item.total_points || 0}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
      </View>
    );
  }, [studentImages, loadingImages, currentUserId]);

  const handleEndReached = () => {
    // Optional: Implement pagination if needed
  };

  // Optimized viewable items handler
  const handleViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      viewableItems.forEach(({ item }: { item: LeaderboardItem }) => {
        if (
          item?.student_id &&
          !studentImages[item.student_id] &&
          !imageCache.current[item.student_id] &&
          !loadingImages[item.student_id]
        ) {
          fetchStudentImage(item.student_id);
        }
      });
    }
  }).current;

  const viewabilityConfig = useRef({
    viewAreaCoveragePercentThreshold: 50,
    minimumViewTime: 100,
  }).current;

  const handleDragHandlePress = () => {
    if (isAnimating.current) return;
    
    const targetHeight = isExpanded.current ? minHeight : maxHeight;
    isExpanded.current = !isExpanded.current;
    isAnimating.current = true;
    
    Animated.spring(flatListHeight, {
      toValue: targetHeight,
      useNativeDriver: false,
      damping: 20,
      stiffness: 90,
    }).start(() => {
      isAnimating.current = false;
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LearningPartHeader
        style={{ marginTop: moderateScale(8), paddingHorizontal: moderateScale(16) }}
        title={"LeaderBoard"}
        onPressBack={handleBackPress}
        notification={true}
        onPressNotification={onPressNotification}
      />

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size={"small"} color="#3A86FF" />
        </View>
      ) : (
        <>
          <LinearGradient
            colors={["#FFFFFF", "#F5F2FF"]}
            style={styles.gradientContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <View style={styles.podiumContainer}>
              <Podium leaderBoard={leaderboardData} studentImages={studentImages} />
            </View>
          </LinearGradient>

          <Animated.View style={[styles.listWrapper, { height: flatListHeight }]}>
            {/* Clickable drag handle with pan responder */}
            <View style={styles.dragHandleContainer} {...panResponder.panHandlers}>
              <TouchableOpacity
                onPress={handleDragHandlePress}
                activeOpacity={0.7}
                style={styles.dragHandleTouchable}
              >
                <View style={styles.dragHandle} />
              </TouchableOpacity>
            </View>

            <FlatList
              ref={flatListRef}
              data={leaderboardData}
              keyExtractor={(item) => `leaderboard-${item.student_id}-${item.total_points}`}
              renderItem={renderListItem}
              contentContainerStyle={styles.listContent}
              style={styles.fullWidthFlatList}
              scrollEventThrottle={16}
              onScroll={handleScroll}
              onScrollBeginDrag={handleScrollBeginDrag}
              onScrollEndDrag={handleScrollEndDrag}
              onMomentumScrollEnd={handleMomentumScrollEnd}
              onEndReached={handleEndReached}
              onEndReachedThreshold={0.1}
              onViewableItemsChanged={handleViewableItemsChanged}
              viewabilityConfig={viewabilityConfig}
              bounces={true}
              showsVerticalScrollIndicator={true}
              initialNumToRender={15}
              maxToRenderPerBatch={10}
              windowSize={10}
              removeClippedSubviews={false}
              decelerationRate="normal"
              // Performance optimizations
              updateCellsBatchingPeriod={100}
              removeClippedSubviews={false}
            />
          </Animated.View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F2FF",
  },
  podiumContainer: {
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(16),
  },
  listWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFF",
    borderTopLeftRadius: moderateScale(24),
    borderTopRightRadius: moderateScale(24),
    borderColor: "#E9EBED",
    borderWidth: 1,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  dragHandleContainer: {
    backgroundColor: "#FFF",
  },
  dragHandleTouchable: {
    paddingVertical: moderateScale(12),
    alignItems: "center",
  },
  dragHandle: {
    width: moderateScale(40),
    height: moderateScale(5),
    backgroundColor: "#D1D5DB",
    borderRadius: moderateScale(5),
  },
  fullWidthFlatList: {
    width: "100%",
    backgroundColor: "#FFF",
  },
  listContent: {
    flexGrow: 1,
    paddingBottom: moderateScale(100),
  },
  listItemContainer: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    backgroundColor: "#FFF",
  },
  currentUserContainer: {
    backgroundColor: "#F0F7FF",
    borderRadius: moderateScale(8),
    marginHorizontal: moderateScale(8),
    marginVertical: moderateScale(4),
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  rankContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: moderateScale(40),
  },
  medal: {
    fontSize: moderateScale(18),
    marginRight: moderateScale(4),
  },
  rankText: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  topThreeRankText: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#3A86FF",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  currentUserRankText: {
    color: "#3A86FF",
  },
  imageContainer: {
    marginRight: moderateScale(12),
  },
  studentImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "#F0F0F0",
  },
  loadingImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderImage: {
    width: moderateScale(40),
    height: moderateScale(40),
    borderRadius: moderateScale(20),
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#888",
    fontWeight: "bold",
    fontSize: moderateScale(16),
  },
  userInfo: {
    flex: 1,
    marginRight: moderateScale(8),
  },
  name: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(14),
    color: "#303C58",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  currentUserName: {
    color: "#3A86FF",
  },
  standard: {
    color: "#828A9A",
    marginTop: moderateScale(4),
    fontFamily: fontFamily.semiBold,
    fontSize: moderateScale(12),
    fontWeight: "500",
    lineHeight: moderateScale(16),
    letterSpacing: moderateScale(0.024),
  },
  currentUserStandard: {
    color: "#3A86FF",
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
    minWidth: moderateScale(60),
    justifyContent: "flex-end",
  },
  currentUserPointsContainer: {
    backgroundColor: "#E6F2FF",
    borderRadius: moderateScale(16),
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
  },
  points: {
    color: "#3A86FF",
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  currentUserPoints: {
    color: "#3A86FF",
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: "#E9EBED",
    marginTop: moderateScale(12),
  },
  gradientContainer: {
    paddingBottom: moderateScale(16),
  },
  errorText: {
    color: "#999",
    fontSize: moderateScale(12),
    textAlign: "center",
    flex: 1,
  },
});

export default LeaderBoard;