import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  BackHandler,
  RefreshControl,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@redux/store";
import LessonCard from "@components/molecules/LessonCard";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale, verticalScale } from "@utils/scaling";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import { useFocusEffect } from "@react-navigation/native";
import { blissIq } from "src/services/configureAxios";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ContinueLearningCourses = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const fetchContinueLearningCourses = useCallback(async () => {
    if (!token) {
      console.warn("No token found, API request skipped.");
      setError("Authentication required");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await blissIq.get(`/api/get-student-continue-learning-courses`, {
        headers: { authorization: `Bearer ${token}` },
      });

      console.log("Continue learning courses response:", response.data);
      setCourses(response.data || []);
    } catch (err) {
      console.error("Error fetching continue learning courses:", err);
      setError(err.message || "Failed to load continue learning courses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      fetchContinueLearningCourses();
    }, [fetchContinueLearningCourses]),
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchContinueLearningCourses();
  }, [fetchContinueLearningCourses]);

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

  const handleSearchPress = () => {
    if (!courses || courses.length === 0) {
      console.warn("No courses available for search");
      return;
    }
    navigation.navigate("Search", {
      allCourses: courses,
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <LearningPartHeader
          search={true}
          title={"Continue Learning"}
          onPressBack={handleBackPress}
          onPressSearch={handleSearchPress}
        />
      </View>

      {/* Content Area */}
      <View style={styles.contentContainer}>
        {loading && !refreshing ? (
          <ActivityIndicator size="large" color="#4CAF50" style={styles.loader} />
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : courses && courses.length > 0 ? (
          <LessonCard
            continueLearning={true}
            courses={courses}
            isHorizontal={false}
            onPress={handleNavigateToCourse}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={["#4CAF50"]}
                tintColor="#4CAF50"
              />
            }
          />
        ) : (
          <View style={styles.centerContainer}>
            <Text style={styles.noCoursesText}>No courses in progress yet!</Text>
            <Text style={styles.subText}>Start a course to see it here</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  headerContainer: {
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(8),
    backgroundColor: "#FFF",
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(16),
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    textAlign: "center",
    color: "red",
    fontSize: moderateScale(16),
    marginTop: verticalScale(20),
    fontFamily: "medium",
  },
  noCoursesText: {
    textAlign: "center",
    fontSize: moderateScale(16),
    color: "#828A9A",
    marginTop: verticalScale(20),
    fontFamily: "medium",
  },
  subText: {
    textAlign: "center",
    fontSize: moderateScale(14),
    color: "#A0A4AE",
    marginTop: verticalScale(8),
    fontFamily: "regular",
  },
});

export default ContinueLearningCourses;
