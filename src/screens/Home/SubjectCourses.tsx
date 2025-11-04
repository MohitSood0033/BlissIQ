import React, { useEffect, useState, useCallback } from "react";
import { View, Text, StyleSheet, BackHandler, Pressable, ScrollView } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import { useDispatch } from "react-redux";
import { setSelectedCourse } from "@redux/reducers/courseSlice";
import Modal from "react-native-modal";
import DownArrowIcon from "@assets/Svg/DownArrowIcon";
import fontFamily from "@constants/fontFamily";
import BouncingLoader from "@components/atoms/BouncingLoader";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import BigHomeCard from "@components/molecules/BigHomeCard";
import { useRoute } from "@react-navigation/native";
import CheckBlue from "@assets/Svg/CheckBlue";
import apiConfig from "@utils/apiConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface RouteParams {
  subjectName?: string;
  selectedClass?: string;
}
const classIdMap = {
  "Class - Nursery": 1,
  "Class - LKG": 2,
  "Class - UKG": 3,
  "Class - I": 4,
  "Class - II": 5,
  "Class - III": 6,
  "Class - IV": 7,
  "Class - V": 8,
  "All Classes": null,
};

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const SubjectCourses = ({ navigation }) => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const route = useRoute();
  const routeParams = route.params as RouteParams;
  const insets = useSafeAreaInsets();

  const [favCourses, setFavCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [classesList, setClassesList] = useState<any[]>([]);
  const [subjectName, setSubjectName] = useState<string | null>(routeParams?.subjectName || null);
  console.log("sasa", subjectName?.course_name);

  const dispatch = useDispatch();

  // Memoize fetchFavorites to prevent infinite re-renders
  const fetchFavorites = useCallback(async () => {
    try {
      setLoading(true);

      let url = `${BASE_URL}/student-store-courses`;
      const params = new URLSearchParams();

      if (subjectName) {
        params.append("categoryId", subjectName?.id);
      }

      if (selectedClassId !== null && selectedClass !== "All Classes") {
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
      setFavCourses(data?.data || []);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      // Consider showing an error message to the user
    } finally {
      setLoading(false);
    }
  }, [subjectName?.id, selectedClassId, selectedClass, token]);

  // Initialize from route params - run only once
  useEffect(() => {
    if (routeParams?.selectedClass) {
      if (typeof routeParams.selectedClass === "number") {
        setSelectedClassId(routeParams.selectedClass);
        // Find the corresponding class name from the classIdMap
        const classEntry = Object.entries(classIdMap).find(
          ([key, value]) => value === routeParams.selectedClass,
        );
        if (classEntry) {
          setSelectedClass(classEntry[0]); // Set the class name string
        }
      } else if (routeParams.selectedClass === "All Classes") {
        setSelectedClass("All Classes");
        setSelectedClassId(null);
      }
    }

    if (routeParams?.subjectName) {
      setSubjectName(routeParams.subjectName);
    }
  }, []); // Empty dependency array - runs only once

  // Handle class selection changes
  useEffect(() => {
    if (selectedClass) {
      const classKey = selectedClass as keyof typeof classIdMap;
      const classId = classIdMap[classKey] || null;
      setSelectedClassId(classId);
    }
  }, [selectedClass]);

  // Fetch data when filters change - with proper dependencies
  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]); // Now fetchFavorites is stable due to useCallback

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const handleNavigateToCourse = useCallback(
    (course) => {
      dispatch(setSelectedCourse(course));
      navigation.navigate("LearningPart", { course });
    },
    [dispatch, navigation],
  );

  const toggleModal = () => setModalVisible(!isModalVisible);

  const handleSelectClass = useCallback((cls) => {
    const classString = `Class - ${cls.class_name}`;
    setSelectedClass(classString);
    setModalVisible(false);
  }, []);

  const handleSearchPress = useCallback(() => {
    if (!favCourses || favCourses.length === 0) {
      console.warn("No courses available for search");
      return;
    }
    navigation.navigate("Search", {
      allCourses: favCourses,
    });
  }, [favCourses, navigation]);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.contentWrapper}>
        <LearningPartHeader
          title={subjectName?.course_name ? subjectName?.course_name : "All Courses"}
          onPressBack={handleBackPress}
          search={true}
          onPressSearch={handleSearchPress}
          style={{ marginBottom: moderateScale(10) }}
        />

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {loading ? (
            <View style={styles.loaderContainer}>
              <BouncingLoader />
            </View>
          ) : favCourses?.length > 0 ? (
            <View style={styles.coursesContainer}>
              <BigHomeCard
                courses={favCourses}
                isHorizontal={false}
                onPress={handleNavigateToCourse}
              />
            </View>
          ) : (
            <Text style={styles.noFavorites}>
              No courses available {subjectName ? `for ${subjectName}` : ""}{" "}
              {selectedClass ? `in ${selectedClass}` : ""}!
            </Text>
          )}
        </ScrollView>

        {/* Class selection modal */}
        <Modal isVisible={isModalVisible} style={styles.modal}>
          <View style={styles.modalContent}>
            {/* "All Classes" option */}
            <Pressable
              style={[
                styles.classOptionContainer,
                selectedClass === "All Classes" && styles.selectedOptionContainer,
              ]}
              onPress={() => {
                setSelectedClass("All Classes");
                setModalVisible(false);
              }}
            >
              <Text
                style={[
                  styles.classOptionText,
                  selectedClass === "All Classes" && styles.selectedOptionText,
                ]}
              >
                All Classes
              </Text>
              {selectedClass === "All Classes" && <CheckBlue />}
            </Pressable>

            {/* Individual class options */}
            {classesList.map((cls) => (
              <Pressable
                key={cls.id}
                style={[
                  styles.classOptionContainer,
                  selectedClass === `Class - ${cls.class_name}` && styles.selectedOptionContainer,
                ]}
                onPress={() => handleSelectClass(cls)}
              >
                <Text
                  style={[
                    styles.classOptionText,
                    selectedClass === `Class - ${cls.class_name}` && styles.selectedOptionText,
                  ]}
                >
                  Class - {cls.class_name}
                </Text>
                {selectedClass === `Class - ${cls.class_name}` && <CheckBlue />}
              </Pressable>
            ))}
          </View>
        </Modal>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  contentWrapper: {
    flex: 1,
    paddingHorizontal: moderateScale(16),
  },
  scrollContent: {
    flexGrow: 1,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  coursesContainer: {
    marginTop: moderateScale(10),
  },
  noFavorites: {
    textAlign: "center",
    fontSize: moderateScale(16),
    color: "#828A9A",
    marginTop: moderateScale(20),
    fontFamily: fontFamily.regular,
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: moderateScale(14),
    borderWidth: 1,
    borderColor: "#E2E6EA",
    borderRadius: moderateScale(16),
    backgroundColor: "#fff",
    marginBottom: moderateScale(12),
  },
  selectedText: {
    fontSize: moderateScale(16),
    color: "#2C3E50",
    fontFamily: fontFamily.semiBold,
  },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(18),
    color: "#303C58",
    marginBottom: moderateScale(12),
  },
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },
  modalContent: {
    backgroundColor: "#fff",
    padding: moderateScale(16),
    borderTopLeftRadius: moderateScale(16),
    borderTopRightRadius: moderateScale(16),
  },
  classOptionContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(10),
    borderRadius: moderateScale(10),
  },
  selectedOptionContainer: {
    backgroundColor: "#E9F2FF",
  },
  classOptionText: {
    fontSize: moderateScale(16),
    color: "#2C3E50",
    fontFamily: fontFamily.semiBold,
  },
  selectedOptionText: {
    color: "#007AFF",
    fontWeight: "600",
  },
});

export default SubjectCourses;
