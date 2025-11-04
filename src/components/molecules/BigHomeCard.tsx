import HeartBookmark from "@assets/Svg/HeartBookmark";
import fontFamily from "@constants/fontFamily";
import { RootState } from "@redux/store";
import { moderateScale } from "@utils/scaling";
import React, { useCallback, useEffect, useState } from "react";
import DashedLine from "react-native-dashed-line";
import Star from "@assets/Svg/Star";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  Alert,
  Pressable,
} from "react-native";
import ProgressBar from "react-native-progress/Bar";
import { useSelector } from "react-redux";
import imagePath from "@constants/imagePath";
import apiConfig from "@utils/apiConfig";

interface BigHomeCardProps {
  courses: any;
  isHorizontal?: boolean;
  bottomData: boolean;
  column?: boolean;
  continueLearning?: boolean;
  onPress?: (course: any) => void;
  favourite?: boolean;
}

interface CourseWithImage extends any {
  imageUrl?: string;
}

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const BigHomeCard = ({
  courses,
  isHorizontal,
  onPress,
  bottomData,
  column,
  continueLearning,
  favourite,
}: BigHomeCardProps) => {
  const [coursesWithImages, setCoursesWithImages] = useState<CourseWithImage[]>([]);
  const { userData } = useSelector((state: RootState) => state.auth);
  const [favCourses, setFavCourses] = useState<{ [key: number]: boolean }>({});
  const token = userData;
  const screenWidth = Dimensions.get("window").width;

  // Cache for images to prevent refetching
  const imageCache = React.useRef<Record<number, string>>({});
  const wishlistCache = React.useRef<Record<number, boolean>>({});
  const fetchCourseData = useCallback(
    async (course: any) => {
      try {
        const courseId = continueLearning ? course.master_course_id : course.id;

        // Return cached data if available
        if (imageCache.current[courseId] && wishlistCache.current[courseId] !== undefined) {
          return {
            ...course,
            imageUrl: imageCache.current[courseId],
            is_wish_list: wishlistCache.current[courseId],
          };
        }

        const imageResponse = await fetch(`${BASE_URL}/retrieve-cover-image`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ courseId }),
        });
        const imageData = await imageResponse.json();

        const isWishList = Boolean(course.is_wish_list);

        // Update cache
        imageCache.current[courseId] = imageData?.dataUrl || "";
        wishlistCache.current[courseId] = isWishList;

        return {
          ...course,
          imageUrl: imageData?.dataUrl || "",
          is_wish_list: isWishList,
        };
      } catch (error) {
        console.error("Error fetching course data:", error);
        return { ...course, imageUrl: "", is_wish_list: false };
      }
    },
    [continueLearning, token],
  );

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const updatedCourses = await Promise.all(courses.map((course) => fetchCourseData(course)));
        setCoursesWithImages(updatedCourses);
      } catch (error) {
        console.error("Error loading courses:", error);
      }
    };

    loadCourses();
  }, [courses, fetchCourseData]);

  const onPressFav = async (courseId: number) => {
    try {
      const response = await fetch(`${BASE_URL}/student-favourite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId }),
      });

      const data = await response.json();
      console.log("fav", data);

      if (data.message && data.message.includes("already enrolled")) {
        // Show alert if already enrolled
        Alert.alert("Info", data.message);
        return; // Don't update the heart color
      }

      // Update the favorite status if successful
      if (data.is_wish_list !== undefined) {
        setFavCourses((prev) => ({
          ...prev,
          [courseId]: data.is_wish_list,
        }));

        setCoursesWithImages((prevCourses) =>
          prevCourses.map((course) =>
            course.id === courseId ? { ...course, is_wish_list: data.is_wish_list } : course,
          ),
        );
      }
    } catch (error) {
      console.error("Error:", error);
      Alert.alert("Error", "Failed to update favorites");
    }
  };

  const getCardWidth = () => {
    if (isHorizontal) return moderateScale(199);
    return Dimensions.get("window").width - moderateScale(38); // Full width minus padding
  };

  console.log("wwwww", coursesWithImages);

  return (
    <View style={styles.container}>
      <FlatList
        data={coursesWithImages}
        horizontal={isHorizontal}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => `${item?.id}_${item.is_wish_list}`} // Include wishlist status in key
        initialNumToRender={6} // Adjust based on your needs
        maxToRenderPerBatch={6} // Adjust based on your needs
        windowSize={10} // Adjust based on your needs
        removeClippedSubviews={true}
        contentContainerStyle={[
          !isHorizontal && styles.gridContainer,
          { paddingBottom: moderateScale(20) },
        ]}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => onPress && onPress(item)}
            style={[
              styles.card,
              { width: getCardWidth() }, // Apply dynamic width here
            ]}
            activeOpacity={0.8}
          >
            <View style={styles.imageContainer}>
              <Image source={item?.imageUrl && { uri: item?.imageUrl }} style={styles.image} />

              {/* <View style={styles.freeBadge}>
                <Text style={styles.freeBadgeText}>FREE</Text>
              </View> */}

              {!favourite && (
                <TouchableOpacity
                  style={styles.heartIcon}
                  onPress={() => onPressFav(item?.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <HeartBookmark
                    color={item.is_wish_list ? "#3A86FF" : "none"}
                    stroke={item.is_wish_list ? "#3A86FF" : "#fff"}
                    width={20}
                    height={20}
                  />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.info}>
              <Text style={styles.byText}>By {item?.creator_name || "Unknown Author"}</Text>

              <Text style={styles.courseTitle} numberOfLines={2} ellipsizeMode="tail">
                {item?.course_name}
              </Text>

              <DashedLine
                dashLength={15}
                dashThickness={2}
                dashGap={2}
                dashColor="#E9EBED"
                dashStyle={{ borderRadius: 5 }}
                style={{ width: "100%" }}
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginHorizontal: 16,
                marginBottom: 24,

                width: "90%",
              }}
            >
              {/* Left content */}
              <View>
                <Image
                  source={imagePath.icGroup1}
                  style={{
                    height: 28,
                    width: 90,
                    resizeMode: "contain",
                  }}
                />
              </View>

              {/* Right content */}
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Star style={{ height: 20, width: 20, marginRight: 6 }} />
                <Text style={styles.pointsText}>{item?.total_points}</Text>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // marginVertical: moderateScale(32),
    paddingBottom: moderateScale(16), // Added bottom padding
  },
  gridContainer: {
    paddingHorizontal: moderateScale(4),
    justifyContent: "space-between",
    paddingBottom: moderateScale(16), // Added bottom padding for grid layout
  },
  card: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: moderateScale(12),
    alignSelf: "stretch",
    borderRadius: moderateScale(16),
    borderWidth: 2,
    borderColor: "#E9EBED",
    backgroundColor: "#FFFFFF",
    marginVertical: 8,
    shadowColor: "rgba(114, 126, 130, 0.06)",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2, // required for Android
    marginRight: moderateScale(16),
  },

  gridCard: {
    marginRight: moderateScale(8),
    marginBottom: moderateScale(16), // Consistent bottom margin for grid items
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 1.6, // maintain proper aspect ratio
    borderRadius: moderateScale(16),
    overflow: "hidden",
    padding: 8,
  },
  image: {
    width: "100%",
    aspectRatio: 1.6, // 👈 Match Figma or make taller
    backgroundColor: "#F5F7FA",
    borderRadius: moderateScale(16),
  },
  info: {
    padding: moderateScale(12),
    // paddingBottom: moderateScale(16), // Added bottom padding inside card
    width: "100%",
  },
  courseTitle: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    lineHeight: moderateScale(20),
    marginBottom: moderateScale(4),
    fontFamily: fontFamily.bold,
    color: "#1F2937",
    minHeight: moderateScale(40),
  },
  lessonInfo: {
    marginBottom: moderateScale(8),
  },
  lessons: {
    fontSize: moderateScale(12),
    color: "#6B7280",
    fontWeight: "500",
    fontFamily: fontFamily.medium,
  },
  progressSection: {
    marginTop: moderateScale(8),
  },
  progressTextContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: moderateScale(6),
  },
  completedText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    fontFamily: fontFamily.regular,
    color: "#1F2937",
  },
  totalText: {
    fontSize: moderateScale(12),
    fontWeight: "400",
    fontFamily: fontFamily.regular,
    color: "#6B7280",
  },
  percentageText: {
    fontSize: moderateScale(12),
    fontWeight: "600",
    color: "#3A86FF",
  },
  progressContainer: {
    marginBottom: moderateScale(4), // Increased bottom margin
  },
  pointsText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
    textAlign: "center",
    lineHeight: 20,
    top: 1,
    marginLeft: 6,
  },
  heartIcon: {
    position: "absolute",
    top: moderateScale(10),
    right: moderateScale(10),
    backgroundColor: "rgba(0, 0, 0, 0.25)",
    borderRadius: moderateScale(20),
    padding: moderateScale(6),
    alignItems: "center",
    justifyContent: "center",
  },
  // freeBadge: {
  //   position: "absolute",
  //   top: moderateScale(10),
  //   left: moderateScale(10),
  //   backgroundColor: "#4CAF50",
  //   borderRadius: moderateScale(4),
  //   paddingHorizontal: moderateScale(8),
  //   paddingVertical: moderateScale(4),
  //   justifyContent: "center",
  //   alignItems: "center",
  //   shadowColor: "#000",
  //   shadowOffset: { width: 0, height: 2 },
  //   shadowOpacity: 0.1,
  //   shadowRadius: 4,
  //   elevation: 2,
  // },
  freeBadgeText: {
    color: "#FFFFFF",
    fontSize: moderateScale(10),
    fontWeight: "bold",
    fontFamily: fontFamily.bold,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  byText: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    fontFamily: fontFamily.medium,
    color: "#6B7280",
    marginBottom: moderateScale(4),
  },

  dashedLine: {
    borderBottomWidth: 1,
    borderColor: "#D1D5DB",
    borderStyle: "dashed",
    width: "100%",
    marginVertical: moderateScale(8),
  },
});

export default BigHomeCard;
