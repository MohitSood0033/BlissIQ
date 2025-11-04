import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, BackHandler, Platform } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import LessonCard from "@components/molecules/LessonCard";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale, verticalScale } from "@utils/scaling";
import { useDispatch } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import NoData from "@assets/Svg/NoData";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;
import { useSafeAreaInsets } from "react-native-safe-area-context";

const FavoritesScreen = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const [favCourses, setFavCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await fetch(`${BASE_URL}/student-store-courses`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();
      const filteredCourses = data?.data?.filter((course) => course.is_wish_list === true) || [];
      setFavCourses(filteredCourses);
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
      BackHandler.exitApp();
    }
    return true;
  };

  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course));
    navigation.navigate("LearningPart", { course });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <LearningPartHeader
          notification={true}
          title={"Favorites"}
          onPressBack={handleBackPress}
          onPressNotification={() => navigation.navigate("Notification")}
          style={{ marginBottom: verticalScale(8) }}
        />
      </View>

      {/* Scrollable Content */}
      <View style={styles.contentContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#4CAF50" style={styles.loader} />
        ) : favCourses.length > 0 ? (
          <LessonCard
            courses={favCourses}
            isHorizontal={false}
            onPress={(course) => handleNavigateToCourse(course)}
          />
        ) : (
          <View style={styles.emptyState}>
            <NoData />
            <Text style={styles.noFavorites}>No favorite courses yet!</Text>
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
    backgroundColor: '#FFF',
    zIndex: 10,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
    paddingBottom: verticalScale(16),
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: verticalScale(100),
  },
  noFavorites: {
    textAlign: "center",
    fontSize: moderateScale(16),
    color: "#828A9A",
    marginTop: verticalScale(16),
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  }
});

export default FavoritesScreen;