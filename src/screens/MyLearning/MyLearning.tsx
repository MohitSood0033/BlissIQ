import NoData from "@assets/Svg/NoData";
import BouncingLoader from "@components/atoms/BouncingLoader";
import FilterButton from "@components/atoms/FilterButton";
import { SearchBar } from "@components/molecules";

import ModalSheet, { ModalSheetRef } from "@components/molecules/ModalSheet";
import MyLearningCard from "@components/molecules/MyLearningCard";
import MyLearningHeader from "@components/molecules/MyLearningHeader";
import fontFamily from "@constants/fontFamily";
import { useCustomQuery } from "@hooks/useMutationQuery";
import { HomeData } from "@models/HomeData";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useFocusEffect, useNavigation, useRoute } from "@react-navigation/native";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import { RootState } from "@redux/store";
import { moderateScale } from "@utils/scaling";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDispatch, useSelector } from "react-redux";
import { blissIq } from "src/services/configureAxios";

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);
const FILTERS = ["My Courses", "In progress", "Not Started", "Completed"];

const MyLearning = ({}): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const modalSheetRef = useRef<ModalSheetRef>(null);

  const { data: posts, isLoading, isError } = useCustomQuery<HomeData>("/products", "?limit=150");
  const { userData } = useSelector((state: RootState) => state.auth);
  const insets = useSafeAreaInsets();
  const memoizedPosts = useMemo(() => posts, [posts]);
  const [corsesData, setCoursesData] = useState([]);
  const [storeCoursesData, setStoreCoursesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const route = useRoute();
  const { initialFilter } = route.params || {};

  // Set default to "My Courses" and only change if initialFilter is provided
  const [selectedFilter, setSelectedFilter] = useState("My Courses");

  useEffect(() => {
    // Set the filter based on route params when component mounts
    if (initialFilter) {
      setSelectedFilter(initialFilter);
    } else {
      setSelectedFilter("My Courses");
    }
  }, [initialFilter]);

  useFocusEffect(
    React.useCallback(() => {
      // Reset to "My Courses" when screen comes into focus, unless initialFilter is provided
      if (!initialFilter) {
        setSelectedFilter("My Courses");
      }
    }, [initialFilter]),
  );

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const token = userData;

      try {
        // Fetch student courses (enrolled courses with progress)
        const res = await blissIq.get(`/api/get-student-courses`, {
          headers: { authorization: `Bearer ${token}` },
        });
        setCoursesData(res.data);
      } catch (err) {
        console.log("error fetching student courses", err);
      } finally {
        setLoading(false);
      }

      try {
        // Fetch store courses (all available courses)
        const res = await blissIq.get(`/api/student-store-courses`, {
          headers: { authorization: `Bearer ${token}` },
        });
        setStoreCoursesData(res.data?.data || []);
      } catch (err) {
        console.log("error fetching store courses", err);
      }
    };

    fetchData();
  }, [userData]);

  const filteredCourses = useMemo(() => {
    switch (selectedFilter) {
      case "My Courses":
        // Show all enrolled courses with progress bars
        return corsesData.map((course) => ({
          ...course,
          showProgress: true,
        }));

      case "In progress":
        return corsesData.filter(
          (course) =>
            course?.course_completion_percentage > 0 && course?.course_completion_percentage < 100,
        );

      case "Completed":
        return corsesData.filter((course) => {
          return course?.course_completion_percentage === 100;
        });

      case "Not Started":
        return corsesData.filter((course) => course?.course_completion_percentage === 0);

      default:
        return corsesData;
    }
  }, [corsesData, storeCoursesData, selectedFilter]);

  const handleNavigateToCourse = (course) => {
    dispatch(setSelectedCourse(course));
    navigation.navigate("LearningPart", { course });
  };

  const handleSearchPress = () => {
    navigation.navigate("Search", {
      allCourses: storeCoursesData,
    });
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View
        style={{
          backgroundColor: "#FFF",
          flex: 1,
          padding: moderateScale(16),
        }}
      >
        <MyLearningHeader
          title="Library"
          search={true}
          notification={true}
          onPressNotification={() => navigation.navigate("Notification")}
          handleSearchPress={handleSearchPress}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingVertical: 0,
            paddingHorizontal: 0,
            marginVertical: 0,
          }}
          style={{
            marginVertical: 12,
            paddingVertical: 0,
            maxHeight: 50,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            {FILTERS.map((filter) => (
              <FilterButton
                key={filter}
                label={filter}
                isActive={selectedFilter === filter}
                onPress={() => setSelectedFilter(filter)}
              />
            ))}
          </View>
        </ScrollView>

        {loading ? (
          <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <BouncingLoader />
          </View>
        ) : filteredCourses.length === 0 ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingBottom: moderateScale(100),
            }}
          >
            <NoData />
            <Text
              style={{
                fontSize: moderateScale(20),
                fontFamily: fontFamily.bold,
                color: "#303C58",
                textAlign: "center",
              }}
            >
              No courses found
            </Text>
          </View>
        ) : (
          <MyLearningCard
            courses={filteredCourses}
            onPress={(course) => handleNavigateToCourse(course)}
            showProgressBar={true}
          />
        )}
        <ModalSheet ref={modalSheetRef} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
});

export default MyLearning;
