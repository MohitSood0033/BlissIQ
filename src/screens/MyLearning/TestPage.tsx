import QuizScreen from "@components/molecules/QuizQuestion";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { moderateScale, verticalScale } from "@utils/scaling";
import React, { useEffect, useState } from "react";
import {
  BackHandler,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  StatusBar,
  Platform,
  SafeAreaView,
} from "react-native";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import fontFamily from "@constants/fontFamily";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@redux/store";
import AnimatedProgressBar from "@components/atoms/AnimatedProgressBar";
import ResultModal from "@components/atoms/ResultModal";
import QuestionNavigatorModal from "@components/atoms/QuestionNavigatorModal";
import NewAnimatedProgressBarTest from "@components/atoms/NewAnimatedProgressBarTest";
import apiConfig from "@utils/apiConfig";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const TestPage = ({ route }) => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { testData, selectedTestId, sharedCourseId, studentId, attemptNo, mcqData } =
    route.params || {};

  // Add initial loading state and check for null testData
  const [isLoading, setIsLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState([]);
  const [timeLeft, setTimeLeft] = useState(30);
  const [studentAnswers, setStudentAnswers] = useState([]);
  const [testStartTime] = useState(new Date().toISOString());
  const { userData } = useSelector((state: RootState) => state.auth);
  const selectedCourse = useSelector((state: RootState) => state.course.selectedCourse);
  const [showModal, setShowModal] = useState(false);
  const [squareModalVisible, setSquareModalVisible] = useState(false);
  const [userPassed, setUserPassed] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [docodedData, setDecodedData] = useState();
  const [questionStatus, setQuestionStatus] = useState([]);

  // Initialize state with proper null checks
  useEffect(() => {
    if (testData && Array.isArray(testData)) {
      setStudentAnswers(testData.map((q) => ({ id: q?.id || 0, selectedOption: null })));
      setQuestionStatus(testData.map(() => ({ answered: false, marked: false })));
      setIsLoading(false);
    } else {
      Alert.alert("Error", "No test data available");
      navigation.goBack();
    }
  }, [testData]);

  useEffect(() => {
    const unsubscribe = navigation.addListener("blur", () => {
      setShowModal(false);
    });
    return unsubscribe;
  }, [navigation]);

  // Update your navigate function
  const handleNavigation = () => {
    setShowModal(false);
    navigation.navigate("LearningPart", { course: selectedCourse });
  };

  const token = userData;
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

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  // Load saved answer when question changes
  useEffect(() => {
    if (!testData || !testData[currentQuestionIndex]) return;

    const currentAnswer = studentAnswers[currentQuestionIndex]?.selectedOption;
    if (currentAnswer !== null && currentAnswer !== undefined) {
      if (typeof currentAnswer === "object" && currentAnswer.id) {
        const optionIndex = testData[currentQuestionIndex].options.findIndex(
          (opt) => opt && opt.id === currentAnswer.id,
        );
        setSelectedOption(optionIndex);
      } else if (Array.isArray(currentAnswer)) {
        setSelectedOption(currentAnswer);
      }
    } else {
      setSelectedOption(null);
    }
  }, [currentQuestionIndex]);

  const dispatch = useDispatch();

  const onClickPrevious = () => {
    if (selectedOption !== null) {
      saveCurrentAnswer();
    }

    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
      setTimeLeft(30);
    }
  };

  const saveCurrentAnswer = () => {
    if (selectedOption === null || !testData || !testData[currentQuestionIndex]) return;

    const currentQuestion = testData[currentQuestionIndex];
    let selectedAnswer = null;

    if (currentQuestion.answer_type === "multiple") {
      selectedAnswer = selectedOption; // array of selected options
    } else {
      // For single select
      if (selectedOption !== null && currentQuestion.options) {
        selectedAnswer = {
          ...currentQuestion.options[selectedOption],
          id: selectedOption + 1,
        };
      }
    }

    const updatedAnswers = [...studentAnswers];
    updatedAnswers[currentQuestionIndex] = {
      id: currentQuestion.id,
      selectedOption: selectedAnswer,
    };
    setStudentAnswers(updatedAnswers);

    const updatedStatus = [...questionStatus];
    updatedStatus[currentQuestionIndex] = {
      ...updatedStatus[currentQuestionIndex],
      answered: selectedAnswer !== null,
    };
    setQuestionStatus(updatedStatus);
  };

  const handleNextQuestion = async () => {
    // Save current answer first
    saveCurrentAnswer();

    if (currentQuestionIndex < testData.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setTimeLeft(30);
    } else {
      // Create a temporary copy of studentAnswers that includes the current answer
      const currentQuestion = testData[currentQuestionIndex];
      let selectedAnswer = null;

      if (currentQuestion.answer_type === "multiple") {
        selectedAnswer = selectedOption; // array of selected options
      } else {
        // For single select
        if (selectedOption !== null && currentQuestion.options) {
          selectedAnswer = {
            ...currentQuestion.options[selectedOption],
            id: selectedOption + 1,
          };
        }
      }

      const updatedAnswers = [...studentAnswers];
      updatedAnswers[currentQuestionIndex] = {
        id: currentQuestion.id,
        selectedOption: selectedAnswer,
      };

      // Use the updated answers for submission
      await handleSubmitAnswers(updatedAnswers);
    }
  };

  const handleSubmitAnswers = async (answers) => {
    // Add this check at the beginning
    if (!testData || testData.length === 0) {
      Alert.alert("Error", "No test data available");
      return;
    }

    const testFinishTime = new Date().toISOString();
    const attemptNumber = mcqData?.attemptNo !== undefined ? mcqData.attemptNo + 1 : 1;

    // Create formatted answers here
    const formattedAnswers = testData.map((question) => {
      // Add null check for question
      if (!question) {
        return {
          id: 0,
          test_id: 0,
          text: "",
          time: 0,
          answer_type: "single",
          attempted: false,
          answers: [],
          correct_answer: [],
          image_data: { image: "", width: "", height: "" },
          image_key: "",
          master_course_id: 0,
          topic_id: 0,
          sequence: 0,
          options: [],
        };
      }

      const selectedAnswer = answers.find((ans) => ans && ans.id === question.id);

      let formattedOptions = [];

      if (question.answer_type === "multiple") {
        formattedOptions = ((selectedAnswer?.selectedOption || []) as number[]).map((optionId) => ({
          value: optionId,
          checked: true,
        }));
      } else {
        if (selectedAnswer?.selectedOption?.id !== undefined) {
          formattedOptions = [
            {
              value: selectedAnswer.selectedOption.id,
              checked: true,
            },
          ];
        }
      }

      return {
        id: question.id || 0,
        test_id: question.test_id || 0,
        text: question.text || "",
        time: question.time || 0,
        answer_type: question.answer_type || "single",
        attempted: formattedOptions.length > 0,
        answers: formattedOptions,
        correct_answer: question.correct_answer || [],
        image_data: question.image_data || { image: "", width: "", height: "" },
        image_key: question.image_key || "",
        master_course_id: question.master_course_id || 0,
        topic_id: question.topic_id || 0,
        sequence: question.sequence || 0,
        options: (question.options || []).map((option) => ({
          id: option?.id || 0,
          text: option?.text || "",
          image: option?.image || null,
          imageKey: option?.imageKey || "",
        })),
      };
    });

    const payload = {
      testId: formattedAnswers[0]?.test_id || 0,
      courseId: selectedCourse?.master_course_id || selectedCourse?.id || 0,
      studentAnswers: formattedAnswers,
      finishTime: testFinishTime,
      startTime: testStartTime,
      attemptNumber: attemptNumber,
    };

    try {
      const response = await axios.post(`${BASE_URL}/submit-student-answers`, payload, {
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // Process the response data
      const { correctAnswerCount, totalQuestions, result } = response.data;

      // Set all state updates in one batch
      setUserPassed(result === "pass");
      setCorrectAnswers(correctAnswerCount);
      setTotalQuestions(totalQuestions);
      setShowModal(true); // This should make the modal appear

      return {
        passed: result === "pass",
        correctAnswers: correctAnswerCount,
        totalQuestions,
      };
    } catch (error) {
      console.error("Submission error:", error.response?.data || error.message);
      Alert.alert("❌ Error", "Failed to submit answers. Please try again.");
      throw error;
    }
  };

  const handleNavigationAfterTest = async () => {
    try {
      // Get curriculum data (you may need to pass this as a prop or fetch it)
      const curriculumResponse = await axios.get(`${BASE_URL}/get-student-sidebar-hierarchy`, {
        params: { courseId: selectedCourse?.id, store: "store" },
        headers: { Authorization: `Bearer ${token}` },
      });
      const curriculumData = curriculumResponse.data;

      // Find current test position in curriculum
      const currentTopic = curriculumData.topics.find((topic) =>
        topic.content.some((subtopic) => subtopic.id === testData[0]?.test_id),
      );

      if (!currentTopic) {
        navigation.navigate("LearningPart", { course: selectedCourse });
        return;
      }

      const currentSubtopicIndex = currentTopic.content.findIndex(
        (subtopic) => subtopic.id === testData[0]?.test_id,
      );

      // Check if there's a next subtopic
      if (currentSubtopicIndex < currentTopic.content.length - 1) {
        const nextSubtopic = currentTopic.content[currentSubtopicIndex + 1];
        navigation.navigate("StartCourse", {
          curriculumData,
          subTopicId: nextSubtopic.id,
          masterCourseId: selectedCourse?.id,
          studentId: docodedData?.id,
        });
      }
      // Check if there's a next topic
      else {
        const currentTopicIndex = curriculumData.topics.indexOf(currentTopic);
        if (currentTopicIndex < curriculumData.topics.length - 1) {
          const nextTopic = curriculumData.topics[currentTopicIndex + 1];
          if (nextTopic.content.length > 0) {
            navigation.navigate("StartCourse", {
              curriculumData,
              subTopicId: nextTopic.content[0].id,
              masterCourseId: selectedCourse?.id,
              studentId: docodedData?.id,
            });
          } else {
            navigation.navigate("LearningPart", { course: selectedCourse });
          }
        } else {
          // Last topic - go back to learning part
          navigation.navigate("LearningPart", { course: selectedCourse });
        }
      }
    } catch (error) {
      console.error("Navigation error:", error);
      navigation.navigate("LearningPart", { course: selectedCourse });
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

  const navigate = () => {
    navigation.navigate("LearningPart", { course: selectedCourse });
  };

  const onPressMenu = () => {
    setSquareModalVisible(true);
  };

  const handleQuestionSelect = (index) => {
    saveCurrentAnswer();
    setCurrentQuestionIndex(index);
    setSquareModalVisible(false);
    setTimeLeft(30);
  };

  const handleSubmitFromModal = () => {
    saveCurrentAnswer(); // Save current answer
    handleSubmitAnswers(studentAnswers); // Submit all answers
    setSquareModalVisible(false); // Close the modal
  };

  // Show loading state while initializing
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text>Loading test data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <NewAnimatedProgressBarTest
          onPress={handleBackPress}
          currentPage={currentQuestionIndex + 1}
          totalPages={testData?.length || 0}
          duration={mcqData?.duration}
          fourSquare={true}
          onPressMenu={onPressMenu}
          style={styles.header}
        />

        {testData && testData[currentQuestionIndex] ? (
          <QuizScreen
            questionData={testData[currentQuestionIndex]}
            questionIndex={currentQuestionIndex}
            selectedOption={selectedOption}
            onSelectOption={setSelectedOption}
            timeLeft={timeLeft}
            style={styles.quizScreen}
          />
        ) : (
          <View style={styles.errorContainer}>
            <Text>Error loading question</Text>
          </View>
        )}

        <View style={styles.ButtonContainer}>
          <TouchableOpacity
            style={[styles.previousButton, currentQuestionIndex === 0 && styles.disabledButton]}
            onPress={onClickPrevious}
            disabled={currentQuestionIndex === 0}
          >
            <Text style={[styles.previousText, currentQuestionIndex === 0 && styles.disabledText]}>
              Previous
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.nextButton} onPress={handleNextQuestion}>
            <Text style={styles.nextText}>
              {currentQuestionIndex === testData.length - 1 ? "Submit" : "Next"}
            </Text>
          </TouchableOpacity>
        </View>

        <ResultModal
          visible={showModal}
          isPassed={userPassed}
          correctAnswers={correctAnswers}
          totalQuestions={totalQuestions}
          onPressNext={handleNavigationAfterTest}
        />

        <QuestionNavigatorModal
          visible={squareModalVisible}
          onClose={() => setSquareModalVisible(false)}
          questions={questionStatus}
          onSelectQuestion={handleQuestionSelect}
          currentQuestionIndex={currentQuestionIndex}
          onSubmit={handleSubmitFromModal}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
    paddingTop: Platform.OS === "android" ? 10 : 0,
  },
  container: {
    flex: 1,
    paddingVertical: moderateScale(16),
    backgroundColor: "#FFF",
  },
  header: {
    paddingTop: Platform.OS === "ios" ? verticalScale(10) : 0,
  },
  quizScreen: {
    flex: 1,
    marginTop: verticalScale(10),
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#9CA3AF",
  },
  ButtonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    position: "absolute",
    bottom: moderateScale(20),
    left: 0,
    right: 0,
  },
  previousButton: {
    flex: 1,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderRadius: moderateScale(16),
    borderWidth: 1,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    borderBottomWidth: moderateScale(4),
    alignItems: "center",
    justifyContent: "center",
    marginRight: moderateScale(10),
    maxWidth: "48%",
  },
  previousText: {
    color: "#23262F",
    fontSize: moderateScale(16),
    fontFamily: fontFamily.medium,
  },
  nextButton: {
    flex: 1,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    borderRadius: moderateScale(16),
    backgroundColor: "#3A86FF",
    borderWidth: 1,
    borderBottomWidth: moderateScale(4),
    borderColor: "#0063FF",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: moderateScale(10),
    maxWidth: "48%",
  },
  nextText: {
    color: "#FFFFFF",
    fontSize: moderateScale(16),
    fontWeight: "500",
    fontFamily: fontFamily.regular,
  },
  disabledText: {
    color: "#B0B3B8",
  },
});

export default TestPage;