import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, BackHandler } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LessonCard from "@components/molecules/LessonCard";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import { useDispatch } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const NewlyAddedCourses = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const [favCourses, setFavCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-student-courses`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const coursesData = await response.json();
      const newlyAddedCorses = coursesData?.filter(
        (courses) => courses.course_completion_percentage === 0,
      );

      setFavCourses(newlyAddedCorses);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp(); // Exits app on Android if no previous screen
    }
    return true; // Prevent default behavior
  };
  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course)); // Store course in Redux

    navigation.navigate("LearningPart", { course }); // Also send via route.params
  };
  return (
    <View style={styles.container}>
      <LearningPartHeader
        search={true}
        notification={true}
        title={"Newly Added"}
        onPressBack={handleBackPress}
      />
      {loading ? (
        <ActivityIndicator size="large" color="#4CAF50" />
      ) : favCourses.length > 0 ? (
        <LessonCard
          courses={favCourses}
          isHorizontal={false} // Display in grid format
          onPress={(course) => handleNavigateToCourse(course)}
        />
      ) : (
        <Text style={styles.noFavorites}>No courses yet!</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
    marginTop: moderateScale(30),
  },

  noFavorites: {
    textAlign: "center",
    fontSize: 16,
    color: "#828A9A",
  },
});

export default NewlyAddedCourses;
