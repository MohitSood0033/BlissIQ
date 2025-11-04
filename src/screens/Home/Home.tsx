import { ButtonContainer } from "@components/atoms";
import ContinueLearning from "@components/molecules/ContinueLearningCard";
import HeaderHome from "@components/molecules/HeaderHome";
import LessonCard from "@components/molecules/LessonCard";
import ModalSheet, { ModalSheetRef } from "@components/molecules/ModalSheet";
import fontFamily from "@constants/fontFamily";
import { useCustomQuery } from "@hooks/useMutationQuery";
import { HomeData } from "@models/HomeData";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import { moderateScale, scale, width } from "@utils/scaling";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import axios from "axios";
import { RootState } from "@redux/store";
import { blissIq } from "src/services/configureAxios";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import BouncingLoader from "@components/atoms/BouncingLoader";
import { jwtDecode } from "jwt-decode";
import ScrollToTop from "@assets/Svg/ScrollToTop";
import SubjectCard from "@components/molecules/SubjectCard";
import imagePath from "@constants/imagePath";
import BigHomeCard from "@components/molecules/BigHomeCard";
import apiConfig from "@utils/apiConfig";
import CoinsChart from "@components/molecules/CoinsChart";
import WeeklyAttendance from "@components/molecules/WeeklyAttendance";
import CongratsModal from "@components/molecules/CongratsModal";

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);

const languageCourses = [
  {
    id: 1,
    course_name: "English",
    imageUrl: imagePath.icEnglish, // your uploaded image
    total_courses: 7,
  },
  {
    id: 2,
    course_name: "Hindi",
    imageUrl: imagePath.icHindi,
    total_courses: 4,
  },
  {
    id: 3,
    course_name: "mathematics",
    imageUrl: imagePath.icHindi,
    total_courses: 4,
  },
];

const categoryImages = {
  english: imagePath.icEnglish,
  hindi: imagePath.icHindi,
  mathematics: imagePath.icmaths,
  science: imagePath.icscience,
  other: imagePath.icscience,
};

const Home = (): React.JSX.Element => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const modalSheetRef = useRef<ModalSheetRef>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [homeCourses, setHomeCourses] = useState([]);
  const [coursesData, setCoursesData] = useState([]);
  const [docodedData, setDecodedData] = useState();
  const [coins, setCoins] = useState();
  const [courseCategories, setCourseCategories] = useState([]);
  const [userClass, setUserClass] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [seeAll, setSeeAll] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { data: posts, isLoading, isError } = useCustomQuery<HomeData>("/products", "?limit=150");
  const API_URL = `${apiConfig.BASE_URL}/api/student-store-courses`;
  const token = userData; // Get token from Redux
  const dispatch = useDispatch();
  const [showAllContinueLearning, setShowAllContinueLearning] = useState(false);
  const [showAllNewlyAdded, setShowAllNewlyAdded] = useState(false);
  const [continueLearningCourses, setContinueLearningCourses] = useState([]);
  const [continueLearningLoading, setContinueLearningLoading] = useState(false);
  const [continueLearningError, setContinueLearningError] = useState(null);
  const [pointsData, setPointsData] = useState("");
  const [userType, setUserType] = useState<string>("");
  const [showModal, setShowModal] = useState(false);
  useEffect(() => {
    if (!token) {
      console.warn("No token found, decoding skipped.");
      return;
    }

    try {
      const decodedToken = jwtDecode(token);
      console.log("Decoded Token:", decodedToken);
      setDecodedData(decodedToken);
    } catch (error) {
      console.error("Invalid Token", error);
    }
  }, [token]);

  console.log("token", docodedData);

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        if (!token) {
          console.warn("No token found, API request skipped.");
          return;
        }

        setLoading(true);
        setError(null); // Reset error state

        try {
          // 1. Fetch userType first to decide about classId
          const [classResponse, userTypeResponse] = await Promise.all([
            blissIq
              .get(`/api/get-learner-profile`, {
                headers: { authorization: `Bearer ${token}` },
              })
              .catch((err) => {
                console.error("Error fetching learner profile:", err);
                return { data: null };
              }),
            blissIq
              .get(`/api/get-user-type`, {
                headers: { authorization: `Bearer ${token}` },
              })
              .catch((err) => {
                console.error("Error fetching user type:", err);
                return { data: { userType: "" } };
              }),
          ]);

          console.log("classres", classResponse?.data);
          console.log("userType Response:", userTypeResponse?.data);

          const selectedClassId = classResponse?.data?.className ?? null;
          const userType = userTypeResponse?.data?.userType || "";

          // Set userType state
          if (userType) {
            setUserType(userType);
            console.log("User Type set to:", userType);
          }

          // 2. Build the URL conditionally based on userType
          let url = `${apiConfig.BASE_URL}/api/student-store-courses`;
          const params = new URLSearchParams();

          // Only add classId if user is STUDENT
          if (userType === "STUDENT" && selectedClassId) {
            params.append("classId", selectedClassId.toString());
            console.log("✅ Sending classId for STUDENT:", selectedClassId);
          } else if (userType === "PROFESSIONAL") {
            console.log("🚫 Not sending classId for PROFESSIONAL user");
          } else {
            console.log("⚠️ No classId sent - UserType:", userType, "ClassId:", selectedClassId);
          }

          if (params.toString()) {
            url += `?${params.toString()}`;
          }

          console.log("Final API URL:", url);

          // 3. Call remaining APIs in parallel with error handling
          const [
            homeCoursesResponse,
            studentCoursesResponse,
            coinsResponse,
            categoriesResponse,
            weeklyPoints,
          ] = await Promise.all([
            axios
              .get(url, {
                headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
              })
              .catch((err) => {
                console.error("Error fetching home courses:", err);
                return { data: [] };
              }),
            blissIq
              .get(`/api/get-student-courses`, {
                headers: { authorization: `Bearer ${token}` },
              })
              .catch((err) => {
                console.error("Error fetching student courses:", err);
                return { data: [] };
              }),
            blissIq
              .get(`/api/get-total-coins`, {
                headers: { authorization: `Bearer ${token}` },
              })
              .catch((err) => {
                console.error("Error fetching coins:", err);
                return { data: { total_coins: 0 } };
              }),
            blissIq
              .get(`/api/get-org-course-categories`, {
                headers: { authorization: `Bearer ${token}` },
              })
              .catch((err) => {
                console.error("Error fetching categories:", err);
                return { data: [] };
              }),
            // blissIq
            //   .get(`/api/get-previous-week-progress`, {
            //     headers: { authorization: `Bearer ${token}` },
            //   })
            //   .catch((err) => {
            //     console.error("Error fetching weekly points:", err);
            //     return { data: null };
            //   }),
          ]);

          // Set states with fallback values
          setHomeCourses(homeCoursesResponse?.data || []);
          setCoursesData(studentCoursesResponse?.data || []);
          setCoins(coinsResponse?.data?.total_coins || 0);
          setCourseCategories(categoriesResponse?.data || []);
          setUserClass(classResponse?.data || null);
          // setPointsData(weeklyPoints?.data || null);
        } catch (err) {
          console.error("Error fetching data:", err);
          setError(err.message || "Something went wrong");
        } finally {
          setLoading(false);
        }
      };

      fetchData();
    }, [token]),
  );

  console.log("classesOFYou", userClass?.className);

  useFocusEffect(
    useCallback(() => {
      const fetchContinueLearningCourses = async () => {
        if (!token) {
          console.warn("No token found, API request skipped.");
          return;
        }

        setContinueLearningLoading(true);
        setContinueLearningError(null);

        try {
          const response = await blissIq.get(`/api/get-student-continue-learning-courses`, {
            headers: { authorization: `Bearer ${token}` },
          });

          setContinueLearningCourses(response.data);
        } catch (err) {
          console.error("Error fetching continue learning courses:", err);
          setContinueLearningError(err.message || "Failed to load continue learning courses");
        } finally {
          setContinueLearningLoading(false);
        }
      };

      fetchContinueLearningCourses();

      // Optional cleanup (if needed)
      return () => {};
    }, [token]),
  );
  const coursesToShow = showAll ? homeCourses?.data : homeCourses?.data?.slice(0, 6);

  const handleToggleSheet = useCallback(() => {
    if (modalSheetRef.current) {
      modalSheetRef.current.toggleSheet();
    }
  }, []);

  const filteredCourses = coursesData?.filter(
    (courses) => courses.course_completion_percentage > 0,
  );

  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course)); // Store course in Redux
    navigation.navigate("LearningPart", { course }); // Also send via route.params
  };

  const handleSearchPress = () => {
    if (!homeCourses?.data) {
      console.warn("No courses available for search");
      return;
    }

    navigation.navigate("Search", {
      allCourses: homeCourses.data,
    });
  };

  const capitalize = (str?: string) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : "";

  const onPressResumeLearning = () => {
    if (!filteredCourses || filteredCourses.length === 0) {
      console.warn("No courses available");
      return;
    }

    const firstCourse = filteredCourses[0]; // Get the first course
    dispatch(setSelectedCourse(firstCourse));
    navigation.navigate("LearningPart", { course: firstCourse }); // Pass first course
  };
  const handleSubjectPress = (subject) => {
    // Filter courses based on the selected subject and class
    // const filteredCourses = favCourses.filter(
    //   (course) => course.subject.toLowerCase() === subject.course_name.toLowerCase(),
    // );
    console.log("dud", subject);

    navigation.navigate("SubjectCourses", {
      subjectName: subject,
    });
  };

  console.log("qwq", courseCategories);
  const transformedCourses = Array.isArray(courseCategories)
    ? courseCategories.map((item, index) => {
        const categoryKey = item?.categoryName?.toLowerCase();
        return {
          id: item?.categoryId,
          course_name: categoryKey?.charAt(0).toUpperCase() + categoryKey?.slice(1),
          imageUrl: categoryImages[categoryKey] || imagePath.icEnglish,
          total_courses: item.totalEnrolled ?? 0,
        };
      })
    : [];
  const handleFavPress = () => {
    navigation.navigate("FavoritesScreen");
    // setShowModal(true);
  };
  return (
    <View
      style={{
        backgroundColor: "#FFF",
        flex: 1,
        padding: scale(16),
        paddingBottom: 0,
        marginBottom: 30,
      }}
    >
      {/* <View style={{ marginHorizontal: 10 }}> */}
      <HeaderHome
        style={{ marginBottom: scale(10) }}
        subtitle="Welcome back!"
        title="Sachin Patel"
        // onPress={onPress}
        coins={coins}
        onPressTranslator={handleToggleSheet}
        onPressCoins={() => navigation.navigate("LeaderBoard")}
        onPressNotification={() => navigation.navigate("Notification")}
        onPressSearch={handleSearchPress}
        onPressFav={handleFavPress}
      />
      <ScrollView
        ref={scrollRef}
        onScroll={(event) => {
          const offsetY = event.nativeEvent.contentOffset.y;
          setShowScrollTop(offsetY > 50);
        }}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        <Text
          style={{
            fontSize: moderateScale(16),
            color: "#596379",
            fontFamily: fontFamily.bold,
            marginTop: 24,
          }}
        >
          Hello
        </Text>
        <Text
          style={{
            marginTop: 4,
            fontSize: 24,
            color: "#303C58",
            marginBottom: 24,
            fontFamily: fontFamily.bold,
            fontWeight: "bolder",
            lineHeight: 32,
          }}
        >
          {capitalize(docodedData?.first_name)} {capitalize(docodedData?.last_name)}
        </Text>
        {/* <WeeklyAttendance data={pointsData?.data} /> */}
        <ContinueLearning
          onPressResumeLearning={onPressResumeLearning}
          onPressSearchCourse={handleSearchPress}
        />

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <BouncingLoader />
          </View>
        ) : (
          <>
            {continueLearningCourses?.length > 0 && (
              <>
                <View
                  style={{
                    marginTop: moderateScale(24),
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Text
                    style={{
                      fontSize: moderateScale(18),
                      lineHeight: 26,
                      color: "#303C58",
                      fontFamily: fontFamily.bold,
                    }}
                  >
                    Continue Learning
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate("Library", { initialFilter: "In progress" })}
                  >
                    <Text
                      style={{
                        alignSelf: "center",
                        color: "#3A86FF",
                        fontSize: moderateScale(14),
                        fontFamily: fontFamily.medium,
                        fontWeight: "500",
                        lineHeight: 20,
                      }}
                    >
                      {showAllContinueLearning ? "Show Less" : "See All"}
                    </Text>
                  </TouchableOpacity>
                </View>
                <LessonCard
                  continueLearning={true}
                  courses={continueLearningCourses.slice(0, 3)}
                  bottomData
                  isHorizontal={true}
                  onPress={(course) => handleNavigateToCourse(course)}
                  favourite={true}
                />
              </>
            )}

            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: continueLearningCourses?.length > 1 ? -18 : 18,
              }}
            >
              <Text
                style={{
                  fontSize: moderateScale(18),
                  lineHeight: 22.5,
                  color: "#303C58",
                  fontFamily: fontFamily.bold,
                }}
              >
                All Subjects
              </Text>
              {/* <TouchableOpacity onPress={() => navigation.navigate("AllCourses")}>
               <Text
                 style={{
                   alignSelf: "center",
                   color: "#3A86FF",
                   fontSize: moderateScale(14),
                   fontFamily: fontFamily.medium,
                 }}
               >
                 {showAllNewlyAdded ? "Show Less" : "See All"}
               </Text>
             </TouchableOpacity> */}
            </View>
            <SubjectCard
              courses={transformedCourses}
              onPress={(item) => handleSubjectPress(item)}
            />
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: 16,
              }}
            >
              <Text
                style={{
                  fontSize: moderateScale(18),
                  fontWeight: "600",
                  lineHeight: 22.5,
                  color: "#303C58",
                  fontFamily: fontFamily.bold,
                }}
              >
                Courses for you
              </Text>
              {/* <TouchableOpacity onPress={() => navigation.navigate("AllCourses")}>
               <Text
                 style={{
                   alignSelf: "center",
                   color: "#3A86FF",
                   fontSize: moderateScale(14),
                   fontFamily: fontFamily.medium,
                 }}
               >
                 {showAll ? "Explore Less" : "Explore All"}
               </Text>
             </TouchableOpacity> */}
            </View>
            <BigHomeCard
              courses={coursesToShow}
              onPress={(course) => handleNavigateToCourse(course)}
            />

            <ModalSheet ref={modalSheetRef} />
            <ButtonContainer
              label="Explore all courses"
              style={{
                // paddingVertical: 16,
                paddingHorizontal: moderateScale(8),
                gap: 10,
                backgroundColor: "#3A86FF",
                borderWidth: 1,
                borderBottomWidth: 4,
                borderColor: "#0063FF",
                bottom: moderateScale(30),
                borderRadius: 16,
              }}
              textStyle={{ fontFamily: fontFamily.medium, color: "#FFF" }}
              onPress={() => navigation.navigate("AllCourses")}
            />
          </>
        )}
      </ScrollView>

      {showScrollTop && (
        <TouchableOpacity
          onPress={() => {
            scrollRef.current?.scrollTo({ y: 0, animated: true });
          }}
          style={styles.backToTopButton}
        >
          <ScrollToTop />
        </TouchableOpacity>
      )}
      <CongratsModal visible={showModal} onClose={() => setShowModal(false)} />
    </View>
    // </View>
  );
};
export default Home;
const styles = StyleSheet.create({
  backToTopButton: {
    position: "absolute",
    bottom: moderateScale(120),
    right: moderateScale(24),
    backgroundColor: "#FFF", // Use pure white for contrast
    width: moderateScale(48),
    height: moderateScale(48),
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000", // Stronger shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10, // For Android
    zIndex: 999, // Ensure it's on top
    // borderWidth: 1,
  },
});
