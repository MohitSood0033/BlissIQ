import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  TouchableOpacity,
  ScrollView,
  DrawerLayoutAndroid,
  Animated,
  Easing,
  Platform,
  PanResponder,
  Dimensions,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@redux/store";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale, verticalScale } from "@utils/scaling";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import Modal from "react-native-modal";
import fontFamily from "@constants/fontFamily";
import BouncingLoader from "@components/atoms/BouncingLoader";
import BigHomeCard from "@components/molecules/BigHomeCard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import apiConfig from "@utils/apiConfig";
import imagePath from "@constants/imagePath";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const AllCourses = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const drawerRef = React.useRef(null);

  const { width, height } = Dimensions.get("window");
  const drawerWidth = width * 0.85;

  // Separate animated values for iOS
  const slideAnim = React.useRef(new Animated.Value(drawerWidth)).current;

  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [courseCategories, setCourseCategories] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    fetchClasses();
    fetchCourseCategories();
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [selectedClassId, selectedSubject]);

  // Pan responder for iOS only
  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          const newValue = Math.max(0, drawerWidth + gestureState.dx);
          slideAnim.setValue(newValue);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < -50 || gestureState.vx < -0.5) {
          closeDrawer();
        } else {
          openDrawer();
        }
      },
    }),
  ).current;

  const fetchCourseCategories = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-org-course-categories`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      if (Array.isArray(data)) {
        setCourseCategories(data);
      } else {
        setCourseCategories([]);
      }
    } catch (error) {
      console.error("Error fetching course categories:", error);
      setCourseCategories([]);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${BASE_URL}/classes`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      if (data.success && data.data.length > 0) {
        setClassesList(data.data);
      }
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  };
  console.log("newOne", selectedClassId);

  const fetchCourses = useCallback(async () => {
    try {
      setLoading(true);

      let url = `${BASE_URL}/student-store-courses`;
      const params = new URLSearchParams();

      if (selectedSubject) {
        params.append("categoryId", selectedSubject?.id.toString());
      }

      if (selectedClassId !== null) {
        params.append("classId", selectedClassId.toString());
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      setCourses(data?.data || []);
    } catch (error) {
      console.error("Error fetching courses:", error);
    } finally {
      setLoading(false);
    }
  }, [selectedSubject, selectedClassId, token]);

  const categoryImages = {
    english: imagePath.icEnglish,
    hindi: imagePath.icHindi,
    mathematics: imagePath.icmaths,
    science: imagePath.icscience,
    other: imagePath.icscience,
  };

  const transformedCourses = Array.isArray(courseCategories)
    ? courseCategories.map((item, index) => {
        const categoryKey = item?.categoryName?.toLowerCase();
        return {
          id: item.categoryId,
          course_name: item.categoryName,
          imageUrl: categoryImages[categoryKey] || imagePath.icDefault,
          total_courses: item.totalEnrolled,
        };
      })
    : [];

  const handleSearchPress = () => {
    if (!courses) return;
    navigation.navigate("Search", { allCourses: courses });
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course));
    navigation.navigate("LearningPart", { course });
  };

  const handleSelectClass = (cls) => {
    setSelectedClass(cls);
    setSelectedClassId(cls.id);
  };

  const handleSelectAllClasses = () => {
    setSelectedClass(null);
    setSelectedClassId(null);
  };

  const handleSelectSubject = (subject) => {
    setSelectedSubject(subject);
  };

  const handleClearAllFilters = () => {
    setSelectedClass(null);
    setSelectedClassId(null);
    setSelectedSubject(null);
  };

  // Platform-specific drawer functions
  const openDrawer = () => {
    if (Platform.OS === "android") {
      drawerRef.current?.openDrawer();
    } else {
      setIsDrawerOpen(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  };

  const closeDrawer = () => {
    if (Platform.OS === "android") {
      drawerRef.current?.closeDrawer();
    } else {
      Animated.timing(slideAnim, {
        toValue: drawerWidth,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start(() => {
        setIsDrawerOpen(false);
      });
    }
  };

  const applyFilters = () => {
    closeDrawer();
    fetchCourses();
  };

  const handleAndroidDrawerOpen = () => {
    setIsDrawerOpen(true);
  };

  const handleAndroidDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  const hasActiveFilters = selectedClassId !== null || selectedSubject !== null;

  // Filter Drawer Content - with platform-specific close handler
  const renderFilterDrawer = () => (
    <View style={[styles.drawerContainer, { width: drawerWidth, paddingTop: insets.top }]}>
      <View style={styles.drawerHeader}>
        <Text style={styles.drawerTitle}>Filter Courses</Text>
        <TouchableOpacity onPress={closeDrawer} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.drawerContent} showsVerticalScrollIndicator={false}>
        {/* Class Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Class</Text>
          <View style={styles.filterOptionsContainer}>
            <TouchableOpacity onPress={handleSelectAllClasses} activeOpacity={0.7}>
              <View
                style={[styles.filterBox, selectedClassId === null && styles.selectedFilterBox]}
              >
                <Text
                  style={[
                    styles.filterBoxText,
                    selectedClassId === null && styles.selectedFilterBoxText,
                  ]}
                >
                  All
                </Text>
              </View>
            </TouchableOpacity>

            {classesList.map((cls, index) => {
              const isSelected = selectedClassId === cls.id;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelectClass(cls)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.filterBox, isSelected && styles.selectedFilterBox]}>
                    <Text
                      style={[styles.filterBoxText, isSelected && styles.selectedFilterBoxText]}
                    >
                      {cls.class_name}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Subject Filter */}
        <View style={styles.filterSection}>
          <Text style={styles.filterLabel}>Subject</Text>
          <View style={styles.filterOptionsContainer}>
            <TouchableOpacity onPress={() => setSelectedSubject(null)} activeOpacity={0.7}>
              <View
                style={[styles.namefilterBox, selectedSubject === null && styles.selectedFilterBox]}
              >
                <Text
                  style={[
                    styles.filterBoxText,
                    selectedSubject === null && styles.selectedFilterBoxText,
                  ]}
                >
                  All
                </Text>
              </View>
            </TouchableOpacity>

            {transformedCourses?.map((subject, index) => {
              const isSelected = selectedSubject?.id === subject.id;
              return (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleSelectSubject(subject)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.namefilterBox, isSelected && styles.selectedFilterBox]}>
                    <Text
                      style={[styles.filterBoxText, isSelected && styles.selectedFilterBoxText]}
                      numberOfLines={1}
                    >
                      {subject.course_name}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={styles.drawerFooter}>
        <TouchableOpacity onPress={handleClearAllFilters} style={styles.clearButton}>
          <Text style={styles.clearButtonText}>Clear All</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={applyFilters} style={styles.applyButton}>
          <Text style={styles.applyButtonText}>Apply Filters</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // Android implementation
  if (Platform.OS === "android") {
    return (
      <DrawerLayoutAndroid
        ref={drawerRef}
        drawerWidth={drawerWidth}
        drawerPosition="right"
        renderNavigationView={renderFilterDrawer}
        drawerBackgroundColor="transparent"
        onDrawerOpen={handleAndroidDrawerOpen}
        onDrawerClose={handleAndroidDrawerClose}
      >
        <View style={[styles.container, { paddingTop: insets.top }]}>
          <View style={styles.headerContainer}>
            <LearningPartHeader
              search={true}
              title={"All Courses"}
              onPressBack={handleBackPress}
              onPressSearch={handleSearchPress}
              filter={true}
              onPressFilter={openDrawer}
            />
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {hasActiveFilters && (
              <View style={styles.activeFiltersContainer}>
                <Text style={styles.activeFiltersTitle}>Active Filters:</Text>
                <View style={styles.activeFiltersRow}>
                  {selectedClass && (
                    <View style={styles.filterChip}>
                      <Text style={styles.filterChipText}>Class: {selectedClass.class_name}</Text>
                    </View>
                  )}
                  {selectedSubject && (
                    <View style={styles.filterChip}>
                      <Text style={styles.filterChipText}>
                        Subject: {selectedSubject.course_name}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity onPress={openDrawer} style={styles.editFiltersButton}>
                    <Text style={styles.editFiltersText}>Edit Filters</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {loading ? (
              <View style={styles.loaderContainer}>
                <BouncingLoader />
              </View>
            ) : courses.length > 0 ? (
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>
                  {selectedSubject ? selectedSubject.course_name : "All"} Courses
                  {selectedClass ? ` - Class ${selectedClass.class_name}` : ""}
                </Text>
                <BigHomeCard
                  courses={courses}
                  isHorizontal={false}
                  onPress={(course) => handleNavigateToCourse(course)}
                />
              </View>
            ) : (
              <Text style={styles.noFavorites}>
                {selectedClassId || selectedSubject
                  ? "No courses available for the selected filters!"
                  : "No courses available!"}
              </Text>
            )}
          </ScrollView>
        </View>
      </DrawerLayoutAndroid>
    );
  }

  // iOS implementation
  return (
    <>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.headerContainer}>
          <LearningPartHeader
            search={true}
            title={"All Courses"}
            onPressBack={handleBackPress}
            onPressSearch={handleSearchPress}
            filter={true}
            onPressFilter={openDrawer}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {hasActiveFilters && (
            <View style={styles.activeFiltersContainer}>
              <Text style={styles.activeFiltersTitle}>Active Filters:</Text>
              <View style={styles.activeFiltersRow}>
                {selectedClass && (
                  <View style={styles.filterChip}>
                    <Text style={styles.filterChipText}>Class: {selectedClass.class_name}</Text>
                  </View>
                )}
                {selectedSubject && (
                  <View style={styles.filterChip}>
                    <Text style={styles.filterChipText}>
                      Subject: {selectedSubject.course_name}
                    </Text>
                  </View>
                )}
                <TouchableOpacity onPress={openDrawer} style={styles.editFiltersButton}>
                  <Text style={styles.editFiltersText}>Edit Filters</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {loading ? (
            <View style={styles.loaderContainer}>
              <BouncingLoader />
            </View>
          ) : courses.length > 0 ? (
            <View style={styles.sectionContainer}>
              <Text style={styles.sectionTitle}>
                {selectedSubject ? selectedSubject.course_name : "All"} Courses
                {selectedClass ? ` - Class ${selectedClass.class_name}` : ""}
              </Text>
              <BigHomeCard
                courses={courses}
                isHorizontal={false}
                onPress={(course) => handleNavigateToCourse(course)}
              />
            </View>
          ) : (
            <Text style={styles.noFavorites}>
              {selectedClassId || selectedSubject
                ? "No courses available for the selected filters!"
                : "No courses available!"}
            </Text>
          )}
        </ScrollView>
      </View>

      <Modal
        isVisible={isDrawerOpen}
        style={styles.modal}
        onBackdropPress={closeDrawer}
        backdropOpacity={0.5}
        animationIn="slideInRight"
        animationOut="slideOutRight"
        animationInTiming={300}
        animationOutTiming={300}
        backdropTransitionInTiming={300}
        backdropTransitionOutTiming={300}
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        statusBarTranslucent={true}
      >
        <Animated.View
          style={[
            styles.iosDrawerContainer,
            {
              transform: [{ translateX: slideAnim }],
              width: drawerWidth,
            },
          ]}
          {...panResponder.panHandlers}
        >
          {renderFilterDrawer()}
        </Animated.View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: moderateScale(16),
  },
  modal: {
    margin: 0,
    justifyContent: "flex-end",
  },
  headerContainer: {
    paddingBottom: verticalScale(8),
    backgroundColor: "#FFF",
    zIndex: 10,
  },
  scrollContent: {
    paddingBottom: verticalScale(20),
  },
  activeFiltersContainer: {
    backgroundColor: "#F8F9FA",
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(16),
  },
  activeFiltersTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: moderateScale(16),
    color: "#2C3E50",
    marginBottom: verticalScale(8),
  },
  activeFiltersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: moderateScale(8),
  },
  filterChip: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(16),
  },
  filterChipText: {
    fontSize: moderateScale(12),
    color: "#1976D2",
    fontFamily: fontFamily.medium,
  },
  editFiltersButton: {
    backgroundColor: "#3A86FF",
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(16),
  },
  editFiltersText: {
    fontSize: moderateScale(12),
    color: "#FFFFFF",
    fontFamily: fontFamily.medium,
  },
  sectionContainer: {
    marginBottom: verticalScale(20),
  },
  sectionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(18),
    color: "#303C58",
    marginBottom: verticalScale(8),
    marginTop: verticalScale(16),
  },
  noFavorites: {
    textAlign: "center",
    fontSize: moderateScale(16),
    color: "#828A9A",
    marginTop: verticalScale(20),
    fontFamily: fontFamily.regular,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    minHeight: verticalScale(200),
  },
  drawerContainer: {
    backgroundColor: "white",
    flex: 1,
  },
  iosDrawerContainer: {
    backgroundColor: "white",
    flex: 1,
    alignSelf: "flex-end",
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    overflow: "hidden",
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: moderateScale(20),
    borderBottomWidth: 1,
    borderBottomColor: "#E2E6EA",
    backgroundColor: "#FFF",
  },
  drawerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(20),
    color: "#303C58",
  },
  closeButton: {
    padding: moderateScale(4),
  },
  closeButtonText: {
    fontSize: moderateScale(24),
    color: "#6C757D",
  },
  drawerContent: {
    flex: 1,
    padding: moderateScale(20),
  },
  filterSection: {
    marginBottom: verticalScale(24),
  },
  filterLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: moderateScale(16),
    color: "#2C3E50",
    marginBottom: verticalScale(16),
  },
  filterOptionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: moderateScale(12),
  },
  filterBox: {
    minWidth: moderateScale(60),
    height: moderateScale(40),
    backgroundColor: "#F8F9FA",
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    paddingHorizontal: moderateScale(12),
  },
  namefilterBox: {
    minWidth: moderateScale(80),
    height: moderateScale(40),
    backgroundColor: "#F8F9FA",
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E6EA",
    paddingHorizontal: moderateScale(12),
  },
  selectedFilterBox: {
    backgroundColor: "#E9F2FF",
    borderColor: "#3A86FF",
  },
  filterBoxText: {
    fontSize: moderateScale(14),
    color: "#6C757D",
    fontFamily: fontFamily.medium,
    textAlign: "center",
  },
  selectedFilterBoxText: {
    color: "#3A86FF",
  },
  drawerFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: moderateScale(20),
    borderTopWidth: 1,
    borderTopColor: "#E2E6EA",
    gap: moderateScale(12),
    backgroundColor: "#FFF",
  },
  clearButton: {
    flex: 1,
    backgroundColor: "#F8F9FA",
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonText: {
    color: "#6C757D",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
  },
  applyButton: {
    flex: 1,
    backgroundColor: "#3A86FF",
    padding: moderateScale(16),
    borderRadius: moderateScale(12),
    alignItems: "center",
    justifyContent: "center",
  },
  applyButtonText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
  },
});

export default AllCourses;
