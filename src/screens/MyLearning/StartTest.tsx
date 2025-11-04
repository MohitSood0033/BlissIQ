import fontFamily from "@constants/fontFamily";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { RootState } from "@redux/store";
import { moderateScale, verticalScale, scale } from "@utils/scaling";
import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  Platform,
  SafeAreaView,
  Dimensions,
  ScrollView,
} from "react-native";
import { useSelector } from "react-redux";
import { blissIq } from "src/services/configureAxios";
import Lottie from "lottie-react-native";
import rocket from "../../assets/Animation/Lottie/Rocket.json";
import apiConfig from "@utils/apiConfig";
import Cross from "@assets/Svg/Cross";

const { width, height } = Dimensions.get("window");
const isSmallScreen = height < 600;

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);

type StartTestProps = {
  testId: number;
  mcqData: any;
};

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const StartTest: React.FC<StartTestProps> = ({ testId, mcqData }) => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { userData } = useSelector((state: RootState) => state.auth);
  const [testData, setTestData] = useState(null);
  const selectedCourse = useSelector((state: RootState) => state.course.selectedCourse);
  const [loading, setLoading] = useState(true);

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const handleContinueToNextSubtopic = async () => {
    try {
      // Get curriculum data
      const response = await axios.get(`${BASE_URL}/get-student-sidebar-hierarchy`, {
        params: { courseId: selectedCourse?.master_course_id, store: "store" },
        headers: { Authorization: `Bearer ${userData}` },
      });
      const curriculumData = response.data;

      // Find current test position in curriculum
      let nextSubtopic = null;

      // Search through all topics and subtopics
      for (const topic of curriculumData.topics || []) {
        const subtopicIndex = topic.content?.findIndex((subtopic) => subtopic.id === testId);

        if (subtopicIndex !== -1) {
          // Check if there's a next subtopic in current topic
          if (subtopicIndex < topic.content.length - 1) {
            nextSubtopic = topic.content[subtopicIndex + 1];
            break;
          }
          // Otherwise find next topic with content
          else {
            const topicIndex = curriculumData.topics.indexOf(topic);
            if (topicIndex < curriculumData.topics.length - 1) {
              const nextTopic = curriculumData.topics[topicIndex + 1];
              if (nextTopic.content?.length > 0) {
                nextSubtopic = nextTopic.content[0];
                break;
              }
            }
          }
        }
      }

      if (nextSubtopic) {
        // Navigate to StartCourse with the next subtopic
        navigation.replace("StartCourse", {
          curriculumData,
          subTopicId: nextSubtopic.id,
          masterCourseId: selectedCourse?.id,
          studentId: userData?.id,
        });
      } else {
        // No more subtopics - mark course as completed
        await axios.post(
          `${BASE_URL}/mark-course-completed`,
          {
            courseId: selectedCourse?.id,
            studentId: userData?.id,
          },
          {
            headers: {
              Authorization: `Bearer ${userData}`,
              "Content-Type": "application/json",
            },
          },
        );

        // Then go back to LearningPart
        navigation.navigate("LearningPart", { course: selectedCourse });
      }
    } catch (error) {
      console.error("Navigation error:", error);
      navigation.navigate("LearningPart", { course: selectedCourse });
    }
  };
  console.log("logss", mcqData);

  const onPressButton = () => {
    console.log("testData", testData, mcqData);

    navigation.navigate("TestPage", {
      testData,
      mcqData,
    });
  };

  useEffect(() => {
    const fetchTestData = async () => {
      try {
        const token = userData;
        const response = await axios.get(`${BASE_URL}/get-test-data?testId=${testId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setTestData(response?.data);
      } catch (err) {
        console.log("Error fetching test data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTestData();
  }, [testId, userData]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0063FF" />
        </View>
      </SafeAreaView>
    );
  }

  const onPressBackButton = () => {
    navigation.goBack();
    return true;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onPressBackButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Cross />
          </TouchableOpacity>

          <View style={styles.animationContainer}>
            <Lottie source={rocket} autoPlay loop style={styles.animation} />
          </View>

          <Text style={styles.title}>Ready For Quiz</Text>

          <View style={styles.descriptionContainer}>
            <Text style={styles.descriptionText}>
              Test your knowledge with this quiz! Stay focused, do your best, and see how much
              you've learned. Good luck!
            </Text>
          </View>

          {mcqData?.passOrFail === "pass" ? (
            <View style={styles.passedContainer}>
              <Text style={styles.congratsText}>Congratulations!</Text>
              <Text style={styles.passedText}>You already Passed</Text>
              <TouchableOpacity
                style={[styles.continueButton, styles.bottomButton]}
                onPress={handleContinueToNextSubtopic}
              >
                <Text style={styles.nextText}>Continue to Next Lesson</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.testContainer}>
              <View style={styles.detailsContainer}>
                <Text style={styles.detailText}>{mcqData?.numberOfQuestions} Questions</Text>
                <View style={styles.separator} />
                <View style={styles.durationBox}>
                  <Text style={styles.detailText}>{mcqData?.duration} minutes</Text>
                </View>
              </View>

              {mcqData?.attemptNo !== undefined && (
                <Text style={styles.attemptText}>
                  This is your {mcqData?.attemptNo + 1} attempt
                </Text>
              )}

              <TouchableOpacity
                style={[styles.startButton, styles.bottomButton]}
                onPress={onPressButton}
              >
                <Text style={styles.nextText}>
                  {mcqData?.attemptNo > 0 ? "Try Again" : "Start"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#FFF",
    flex: 1,
    padding: moderateScale(16),
    alignItems: "center",
    justifyContent: "center",
    minHeight: height - (StatusBar.currentHeight || 0),
  },
  backButton: {
    position: "absolute",
    top: Platform.OS === "ios" ? verticalScale(20) : verticalScale(20),
    left: moderateScale(16),
    zIndex: 1,
  },
  animationContainer: {
    marginTop: isSmallScreen ? verticalScale(20) : verticalScale(48),
    marginBottom: isSmallScreen ? verticalScale(16) : verticalScale(32),
    alignItems: "center",
    justifyContent: "center",
  },
  animation: {
    width: moderateScale(width * 0.5),
    height: moderateScale(width * 0.5),
    maxWidth: moderateScale(200),
    maxHeight: moderateScale(200),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: moderateScale(isSmallScreen ? 20 : 24),
    color: "#0063FF",
    fontFamily: fontFamily.bold,
    textAlign: "center",
    marginBottom: verticalScale(16),
    marginTop: verticalScale(8),
  },
  descriptionContainer: {
    padding: moderateScale(16),
    marginVertical: verticalScale(16),
  },
  descriptionText: {
    fontSize: moderateScale(isSmallScreen ? 12 : 14),
    lineHeight: moderateScale(isSmallScreen ? 18 : 20),
    color: "#596379",
    textAlign: "center",
    fontFamily: fontFamily.medium,
  },
  detailsContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: verticalScale(isSmallScreen ? 16 : 28),
    flexWrap: "wrap",
    justifyContent: "center",
  },
  detailText: {
    fontSize: moderateScale(isSmallScreen ? 14 : 16),
    color: "#0063FF",
    fontWeight: "500",
    textAlign: "center",
  },
  separator: {
    width: moderateScale(1),
    height: moderateScale(16),
    backgroundColor: "#999",
    marginHorizontal: moderateScale(8),
  },
  durationBox: {
    paddingVertical: moderateScale(4),
    paddingHorizontal: moderateScale(8),
    borderRadius: moderateScale(4),
  },
  attemptText: {
    fontSize: moderateScale(isSmallScreen ? 14 : 16),
    color: "#0063FF",
    fontWeight: "500",
    marginBottom: verticalScale(16),
    textAlign: "center",
  },
  startButton: {
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderRadius: moderateScale(16),
    backgroundColor: "#3A86FF",
    alignItems: "center",
    justifyContent: "center",
    width: moderateScale(184),
    borderWidth: 1,
    borderBottomWidth: moderateScale(4),
    borderColor: "#0063FF",
  },
  bottomButton: {
    // marginTop: 'auto',
    marginBottom: verticalScale(40),
  },
  continueButton: {
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderRadius: moderateScale(16),
    backgroundColor: "#3A86FF",
    borderWidth: 1,
    borderBottomWidth: moderateScale(4),
    borderColor: "#0063FF",
    alignItems: "center",
    justifyContent: "center",
    width: "90%",
    maxWidth: moderateScale(300),
  },
  nextText: {
    color: "#FFFFFF",
    fontSize: moderateScale(isSmallScreen ? 14 : 16),
    fontFamily: fontFamily.semiBold,
  },
  congratsText: {
    fontSize: moderateScale(isSmallScreen ? 20 : 24),
    color: "#303C58",
    marginBottom: verticalScale(8),
    textAlign: "center",
    fontFamily: fontFamily.bold,
  },
  passedText: {
    fontSize: moderateScale(isSmallScreen ? 20 : 24),
    color: "#303C58",
    marginBottom: verticalScale(32),
    textAlign: "center",
    fontFamily: fontFamily.bold,
  },
  passedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  testContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
});

export default StartTest;