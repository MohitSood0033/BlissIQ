import React, { useState, useEffect } from "react";
import { View, Text, TextInput, StyleSheet, ActivityIndicator, BackHandler } from "react-native";
import { useNavigation, useRoute, NavigationProp } from "@react-navigation/native";
import { HomeStackParamList } from "@navigations/MainStack";
import LessonCard from "@components/molecules/LessonCard";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import axios from "axios";
import apiConfig from "@utils/apiConfig";
import { RootState } from "@redux/store";
import { useDispatch, useSelector } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";

interface Course {
  id: string | number;
  course_name?: string;
  course_desc?: string;
}

const API_URL = `${apiConfig.BASE_URL}`;

const Search = () => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const token = userData;
  const dispatch = useDispatch();

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  // debounce search input
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timerId);
  }, [searchQuery]);

  // Fetch search results from API only
  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!token) return;

      setIsLoading(true);
      try {
        const response = await axios.get(`${API_URL}/api/student-store-courses`, {
          params: {
            search: debouncedQuery || undefined,
            page: 1,
            limit: 20,
          },
          headers: { Authorization: `Bearer ${token}` },
        });

        const courses = response.data?.data || [];
        setFilteredCourses(courses);
        setError(null);
      } catch (err) {
        console.error("API search error:", err);
        setFilteredCourses([]);
        setError("Failed to fetch courses");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSearchResults();
  }, [debouncedQuery, token]);

  if (error) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Fixed Header */}
      <View style={styles.headerContainer}>
        <LearningPartHeader title={"Search Courses"} onPressBack={handleBackPress} />
      </View>

      {/* Search Input */}
      <TextInput
        style={styles.searchInput}
        placeholder="Search courses..."
        value={searchQuery}
        onChangeText={setSearchQuery}
        autoFocus={true}
        placeholderTextColor={"#828A9A"}
      />

      {/* Content Area */}
      <View style={styles.contentContainer}>
        {isLoading ? (
          <ActivityIndicator size="large" color="#3A86FF" style={styles.loader} />
        ) : (
          <View style={styles.listContent}>
            {filteredCourses.length === 0 && debouncedQuery ? (
              <Text style={styles.noResultsText}>No courses found</Text>
            ) : (
              <LessonCard
                courses={filteredCourses}
                isHorizontal={false}
                column={true}
                onPress={(course) => {
                  dispatch(setSelectedCourse(course));
                  navigation.navigate("LearningPart", { course });
                }}
              />
            )}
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
    paddingHorizontal: moderateScale(16),
  },
  headerContainer: {
    paddingBottom: verticalScale(8),
    backgroundColor: "#FFF",
  },
  contentContainer: {
    flex: 1,
    paddingBottom: verticalScale(16),
  },
  searchInput: {
    height: moderateScale(48),
    borderWidth: 1,
    borderColor: "#E9EBED",
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(16),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(16),
    fontFamily: fontFamily.medium,
    color: "#303C58",
  },
  listContent: {
    flex: 1,
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    textAlign: "center",
    marginTop: verticalScale(20),
    fontFamily: fontFamily.medium,
  },
  noResultsText: {
    textAlign: "center",
    marginTop: verticalScale(20),
    color: "#596379",
    fontFamily: fontFamily.medium,
  },
});

export default Search;
