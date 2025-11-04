import React, { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, ScrollView, StyleSheet, Text, View, Alert, Dimensions } from "react-native";
import { NavigationProp, useFocusEffect, useNavigation } from "@react-navigation/native";
import BouncingLoader from "@components/atoms/BouncingLoader";
import { StartTest } from "..";
import axios from "axios";
import QuizComponent from "@components/molecules/QuizComponent";
import MatchSoundToImage from "@components/atoms/MatchTheFollowing";
import MatchTheFollowingText from "@components/molecules/MatchTheFollowingText";
import SentenceRearranger from "@components/molecules/SentenceRearranger";
import PreviewFillBlank from "@components/molecules/FillInTheBlank";
import ImageRecognition from "@components/molecules/ImageRecognation";
import DragAndDropLabeling from "@components/molecules/DragAndDropLabeling";
import NavigationButtons from "@components/atoms/NavigationCourseButton";
import SubmitAnswerModal from "@components/atoms/SubmitAnswerModal";
import SuccessLessonModal from "@components/atoms/SuccessLessonModal";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import SpeakRightChallengeComponent from "@components/molecules/SpeakRightChallengeComponent";
import ImageComponent from "@components/atoms/ImageComponent";
import ScrollableQuillEditor from "@components/molecules/ScrollableQuillEditor";
import VideoComponent from "@components/molecules/VideoComponent";
import FileViewer from "@components/molecules/FileViewer";
import { GestureDetector, Gesture, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import RetakeModal from "@components/atoms/RetakeModal";
import PreviewAudioQuestion from "@components/atoms/PreviewAudioQuestion";
import fontFamily from "@constants/fontFamily";
import UnitHeader from "@components/atoms/UnitHeader";
import { jwtDecode } from "jwt-decode";
import PointsAnimation from "@components/atoms/PointsAnimation";
import apiConfig from "@utils/apiConfig";
import { moderateScale } from "@utils/scaling";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const StartCourseScreen = ({
  route,
  setCurrentTopicIndex,
  setCurrentPage,
  currentTopicIndex,
  currentPage,
}) => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const { curriculumData, subTopicId, continueCourse, masterCourseId, studentId } =
    route.params || {};
  const [contentData, setContentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedContent, setSelectedContent] = useState(null);
  const [testInfo, setTestInfo] = useState(null);
  const [contentPage, setContentPage] = useState(1);
  const [modalVisible, setModalVisible] = useState(false);
  const [wrongModalVisible, setWrongModalVisible] = useState(false);
  const [successModalData, setSuccessModalData] = useState({});
  const [wrongModalData, setWrongModalData] = useState({});
  const [parentScrollEnabled, setParentScrollEnabled] = useState(true);
  const [isNavigatingForward, setIsNavigatingForward] = useState(true);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const selectedCourse = useSelector((state: RootState) => state.course.selectedCourse);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(undefined);
  const { userData } = useSelector((state: RootState) => state.auth);
  const [isCheckingAnswer, setIsCheckingAnswer] = useState("");
  const [currentAnswerStatus, setCurrentAnswerStatus] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState();
  const [showPointsAnimation, setShowPointsAnimation] = useState(false);
  const [pointsToShow, setPointsToShow] = useState(0);
  const [coins, setCoins] = useState();
  const [isOptionSelected, setIsOptionSelected] = useState(false);
  const quizRef = useRef(null);
  const imageRecognitionRef = useRef();
  const fillBlankRef = useRef();
  const rearrangerRef = useRef();
  const speakRightRef = useRef();
  const [isNavigationLoading, setIsNavigationLoading] = useState(false);
  const [activeTTSId, setActiveTTSId] = useState(null);
  const ttsRefs = useRef({});
  useEffect(() => {
    resetAllStates();
  }, [masterCourseId, subTopicId]);

  const resetAllStates = useCallback(() => {
    setModalVisible(false);
    setWrongModalVisible(false);
    setSuccessModalVisible(false);
    setIsAnswerCorrect(undefined);
    setHasAnswered(false);
    setCurrentAnswerStatus(null);
    setShowPointsAnimation(false);
    setPointsToShow(0);
    setIsOptionSelected(false);

    scale.value = 1;
    translateX.value = 0;
    translateY.value = 0;
    startX.value = 0;
    startY.value = 0;

    quizRef.current?.resetOptions?.();
    imageRecognitionRef.current?.resetOptions?.();
    fillBlankRef.current?.resetOptions?.();
    rearrangerRef.current?.resetOptions?.();
    speakRightRef.current?.reset?.();
  }, []);

  const editorRef = useRef();

  useEffect(() => {
    if (activeTTSId !== null) {
      // Stop all other TTS instances
      Object.keys(ttsRefs.current).forEach((id) => {
        if (id !== activeTTSId && ttsRefs.current[id]) {
          ttsRefs.current[id].stopTTS();
        }
      });
    }
  }, [activeTTSId]);

  useEffect(() => {
    setIsAnswerCorrect(undefined);
    fetchCoins();
  }, [contentPage]);

  const POINTS_TO_DEDUCT = 1;

  const handleStartTTS = (id) => {
    setActiveTTSId(id);
  };

  const handleStopTTS = () => {
    setActiveTTSId(null);
  };

  const fetchTestInfo = useCallback(async (testId: any) => {
    const token = userData;

    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/get-test-info?testId=${testId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      setTestInfo(response.data);
    } catch (error) {
      console.error("Error fetching test info:", error);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const currentSlide = contentData?.[contentPage - 1];

    if (currentSlide?.isFinished) {
      // Finished slide → ensure no modal shows
      setModalVisible(false);
      setWrongModalVisible(false);
      setIsAnswerCorrect(true);
      setHasAnswered(true);
    } else {
      // Fresh unfinished slide → reset to default
      setModalVisible(false);
      setWrongModalVisible(false);
      setIsAnswerCorrect(false);
      setHasAnswered(false);
    }
  }, [contentPage, contentData]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", () => {
      if (wrongModalVisible) {
        handleRetake();
        return true;
      }
      if (modalVisible) {
        setModalVisible(false);
        return true;
      }

      if (isQuizType) {
        handleRetake();
        return true;
      }

      return false;
    });

    return () => backHandler.remove();
  }, [wrongModalVisible, modalVisible, isQuizType]);

  useEffect(() => {
    if (selectedContent?.id) {
      resetAllStates();
    }
    const currentSlide = contentData?.[contentPage - 1];
    if (currentSlide?.isFinished) {
      setModalVisible(false);
      setWrongModalVisible(false);
      setIsAnswerCorrect(true);
      setHasAnswered(true);
    }
  }, [selectedContent?.id, contentPage, resetAllStates, contentData]);

  const fetchContentData = useCallback(
    async (subTopicId: any, continueSlideData = null, isRecursiveCall = false) => {
      if (!subTopicId) {
        return 1;
      }

      const token = userData;
      try {
        // Only set loading for the initial call, not recursive ones
        if (!isRecursiveCall) {
          setLoading(true);
        }

        const response = await fetch(`${BASE_URL}/get-sub-topic-data?subTopicId=${subTopicId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const data = await response.json();
        const filteredData = data.filter((slide) => {
          return !slide.content?.some((item) => item.type === "CategorySelector");
        });

        if (continueSlideData) {
          const continueSlideIndex = filteredData.findIndex(
            (slide) => slide.id === continueSlideData?.slide_id,
          );

          if (continueSlideIndex !== -1) {
            setContentData(filteredData);
            return continueSlideIndex + 1;
          }
        }

        if (route.params?.subTopicId && !route.params?.continueCourse) {
          setContentData(filteredData);
          return 1;
        }

        let finishedSlides = [];
        if (!continueSlideData) {
          const finishedResponse = await fetch(
            `${BASE_URL}/get-finished-slides?subTopicId=${subTopicId}`,
            {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            },
          );

          if (finishedResponse.ok) {
            finishedSlides = await finishedResponse.json();
          }

          if (!Array.isArray(finishedSlides)) {
            console.warn("⚠️ Unexpected finishedSlides format:", finishedSlides);
            finishedSlides = [];
          }
        }

        const mergedData = continueSlideData
          ? filteredData
          : data.map((slide) => ({
              ...slide,
              isFinished: finishedSlides.includes(slide.id),
            }));

        if (continueSlideData) {
          setContentData(mergedData);
          return 1;
        }

        const firstUnfinishedIndex = mergedData.findIndex((slide) => !slide.isFinished);

        if (firstUnfinishedIndex === -1) {
          console.log("📌 All slides finished, finding next subtopic for:", subTopicId);

          // Find the current topic and subtopic
          const currentTopic = curriculumData.topics.find((topic) =>
            topic.content.some((subtopic) => subtopic.id === subTopicId),
          );

          if (!currentTopic) {
            console.log("📌 No topic found for subtopic:", subTopicId);
            return 1;
          }

          const currentSubtopicIndex = currentTopic.content.findIndex(
            (subtopic) => subtopic.id === subTopicId,
          );

          // Check for next subtopic in same topic
          if (currentSubtopicIndex + 1 < currentTopic.content.length) {
            const nextSubtopic = currentTopic.content[currentSubtopicIndex + 1];
            console.log("📌 Found next subtopic in same topic:", nextSubtopic.name);

            // Instead of recursive call, return the next subtopic info
            return {
              shouldNavigate: true,
              nextSubtopic: nextSubtopic,
              isSameTopic: true,
            };
          } else {
            // Move to next topic
            const currentTopicIndex = curriculumData.topics.findIndex(
              (topic) => topic.id === currentTopic.id,
            );
            if (currentTopicIndex + 1 < curriculumData.topics.length) {
              const nextTopic = curriculumData.topics[currentTopicIndex + 1];
              if (nextTopic?.content?.length > 0) {
                const nextSubtopic = nextTopic.content[0];
                console.log("📌 Found next topic's first subtopic:", nextSubtopic.name);

                return {
                  shouldNavigate: true,
                  nextSubtopic: nextSubtopic,
                  isSameTopic: false,
                  nextTopicIndex: currentTopicIndex + 1,
                };
              }
            }
          }

          console.log("📌 No more subtopics available");
          setContentData(mergedData);
          return mergedData.length;
        }

        console.log("📌 Setting content data for subtopic ID:", subTopicId);
        setContentData(mergedData);
        return firstUnfinishedIndex + 1;
      } catch (error) {
        console.error("Error in fetchContentData:", error);
        return 1;
      } finally {
        if (!isRecursiveCall) {
          setLoading(false);
        }
      }
    },
    [curriculumData, route.params?.subTopicId, route.params?.continueCourse, userData],
  );

  useEffect(() => {
    const fetchInitialData = async () => {
      if (!curriculumData?.topics) return;

      let selected = null;
      let continueSlideData = null;

      if (route.params?.continueCourse && selectedCourse) {
        try {
          const response = await axios.post(
            `${BASE_URL}/continue-learning`,
            {
              studentId: studentId,
              courseId: masterCourseId,
            },
            {
              headers: {
                Authorization: `Bearer ${userData}`,
                "Content-Type": "application/json",
              },
            },
          );

          if (response.data?.data?.slide) {
            continueSlideData = response.data.data;
            const topic = curriculumData.topics.find(
              (t) => t.id === continueSlideData.slide.topic_id,
            );
            if (topic) {
              const subtopic = topic.content.find(
                (s) => s.id === continueSlideData.slide.sub_topic_id,
              );
              if (subtopic) {
                selected = subtopic;
                console.log("📌 Continue learning subtopic:", subtopic.name);
              }
            }
          }
        } catch (error) {
          console.error("Continue learning error:", error);
        }
      }

      if (!route.params?.continueCourse) {
        if (subTopicId) {
          selected = curriculumData.topics
            .flatMap((topic) => topic.content)
            .find((subtopic) => subtopic.id === subTopicId);
          console.log("📌 Subtopic from params:", selected?.name);
        } else {
          // Use a local variable instead of the state to avoid dependency issues
          const initialTopicIndex = 0;
          if (curriculumData.topics[initialTopicIndex]) {
            selected = curriculumData.topics[initialTopicIndex].content[0];
            console.log("📌 Subtopic from initial topic index:", selected?.name);
          }
        }
      }

      if (!selected && curriculumData.topics[0]?.content[0]) {
        selected = curriculumData.topics[0].content[0];
        console.log("📌 Default subtopic:", selected?.name);
      }

      if (selected) {
        console.log("📌 Final selected subtopic:", selected.name, "ID:", selected.id);

        // Use functional update to ensure we get the latest state
        setSelectedContent(selected);

        if (selected.type === "test") {
          fetchTestInfo(selected.id);
        } else {
          const startPageResult = await fetchContentData(selected.id, continueSlideData);

          // Handle navigation signal
          if (
            startPageResult &&
            typeof startPageResult === "object" &&
            startPageResult.shouldNavigate
          ) {
            console.log(
              "📌 Initial navigation signal received, moving to:",
              startPageResult.nextSubtopic.name,
            );

            if (startPageResult.nextTopicIndex !== undefined) {
              // Use functional update for topic index
              setCurrentTopicIndex((prev) => startPageResult.nextTopicIndex);
            }

            // Batch the state updates to prevent multiple re-renders
            setSelectedContent(startPageResult.nextSubtopic);

            // Fetch content for the final subtopic
            const finalStartPage = await fetchContentData(
              startPageResult.nextSubtopic.id,
              null,
              true,
            );
            setContentPage(typeof finalStartPage === "number" ? finalStartPage : 1);
          } else {
            setContentPage(typeof startPageResult === "number" ? startPageResult : 1);
          }
        }
      }
    };

    fetchInitialData();
  }, [
    // Remove currentTopicIndex from dependencies to prevent circular updates
    curriculumData,
    route.params?.subTopicId,
    route.params?.continueCourse,
    selectedCourse,
    userData,
    studentId,
    masterCourseId,
  ]);

  const fetchCoins = async () => {
    var courseId = masterCourseId;

    try {
      const response = await axios.get(`${BASE_URL}/get-coins-by-course-id/${courseId}`, {
        headers: {
          Authorization: `Bearer ${userData}`,
          "Content-Type": "application/json",
        },
      });

      setCoins(response.data[0]?.total_coins || 0);
    } catch (error) {
      console.error("Error fetching coins:", error);
    }
  };

  const handleCorrectAnswer = () => {
    if (isCurrentSlideFinished) {
      setIsAnswerCorrect(true);
      setHasAnswered(true);
      return;
    }
    if (hasAnswered === false) {
      // setModalVisible(true);
    }

    setIsAnswerCorrect(true);
  };

  const deductMarks = async () => {
    try {
      const currentSlide = contentData[contentPage - 1];
      if (!currentSlide) return;

      const pointsToDeduct = 1;

      setCoins((prevCoins) => {
        const newCoins = Math.max(0, (prevCoins || 0) - pointsToDeduct);
        return newCoins;
      });

      const payload = {
        courseId: masterCourseId.toString(),
        slideId: currentSlide.id,
        totalMarks: pointsToDeduct,
      };

      const response = await axios.post(`${BASE_URL}/minus-points`, payload, {
        headers: {
          Authorization: `Bearer ${userData}`,
          "Content-Type": "application/json",
        },
      });

      if (response?.data?.updatedCoins !== undefined) {
        setCoins(response?.data?.updatedCoins);
      }
    } catch (error) {
      console.error("Error deducting marks:", error);
      setCoins((prevCoins) => (prevCoins || 0) + 1);
    }
  };

  const handleCheckAnswer = async () => {
    setIsCheckingAnswer(true);

    try {
      const result = await checkAnswerCorrectness();
      setIsAnswerCorrect(result.isCorrect);

      if (result.isCorrect) {
        setModalVisible(true);
        setSuccessModalData({ accuracy: result.accuracy });

        setPointsToShow(contentData[contentPage - 1]?.slide_credits || 0);
        setTimeout(() => setShowPointsAnimation(false), 1000);
      } else {
        setPointsToShow(-POINTS_TO_DEDUCT);
        setShowPointsAnimation(true);

        await deductMarks();

        setTimeout(() => {
          setShowPointsAnimation(false);
        }, 1000);

        setWrongModalVisible(true);
        setWrongModalData({ accuracy: result.accuracy });
      }
    } catch (error) {
      console.error("Error checking answer:", error);
    } finally {
      setIsCheckingAnswer(false);
    }
  };

  const handleRetake = async () => {
    quizRef.current?.resetOptions?.();
    imageRecognitionRef.current?.resetOptions?.();
    fillBlankRef.current?.resetOptions?.();
    rearrangerRef.current?.resetOptions?.();
    speakRightRef.current?.reset?.();
    setIsOptionSelected(false);

    setWrongModalVisible(false);
    setIsAnswerCorrect(undefined);
    setHasAnswered(false);
    setCurrentAnswerStatus(null);
  };

  const handleBackPress = () => {
    resetAllStates();

    navigation.goBack();
  };

  useFocusEffect(
    useCallback(() => {
      resetAllStates();

      return () => {
        resetAllStates();

        if (route.params?.onGoBack) {
          route.params.onGoBack();
        }
      };
    }, [route.params?.onGoBack, resetAllStates]),
  );

  const handleNextSubtopic = async () => {
    try {
      resetAllStates();

      const currentCurriculum = curriculumData;
      const currentSubtopic = selectedContent;

      if (!currentCurriculum?.topics || !currentSubtopic) {
        return;
      }

      console.log("🔄 handleNextSubtopic called for:", currentSubtopic.name);

      const currentTopic = currentCurriculum.topics.find((topic) =>
        topic.content.some((subtopic) => subtopic.id === currentSubtopic.id),
      );

      if (!currentTopic) {
        return;
      }

      const currentSubtopicIndex = currentTopic.content.findIndex(
        (subtopic) => subtopic.id === currentSubtopic?.id,
      );

      let nextSubtopic = null;
      let nextTopicIndex = currentTopicIndex;

      // Find next subtopic within current topic
      if (currentSubtopicIndex + 1 < currentTopic.content.length) {
        nextSubtopic = currentTopic.content[currentSubtopicIndex + 1];
        console.log("📌 Next subtopic in same topic:", nextSubtopic?.name);
      } else {
        // Move to next topic
        const currentTopicIndexInCurriculum = currentCurriculum.topics.findIndex(
          (topic) => topic.id === currentTopic.id,
        );

        if (currentTopicIndexInCurriculum + 1 < currentCurriculum.topics.length) {
          const nextTopic = currentCurriculum.topics[currentTopicIndexInCurriculum + 1];
          if (nextTopic?.content?.length > 0) {
            nextSubtopic = nextTopic.content[0];
            nextTopicIndex = currentTopicIndexInCurriculum + 1;
            console.log("📌 Next topic's first subtopic:", nextSubtopic?.name);
          }
        }
      }

      if (nextSubtopic) {
        console.log("📌 Setting new subtopic:", nextSubtopic.name);
        console.log("📌 Setting new topic index:", nextTopicIndex);

        // Update both state variables
        setCurrentTopicIndex(nextTopicIndex);
        setSelectedContent(nextSubtopic);

        if (nextSubtopic.type === "test") {
          await fetchTestInfo(nextSubtopic.id);
        } else {
          const startPageResult = await fetchContentData(nextSubtopic.id);

          // Handle the signal if returned
          if (
            startPageResult &&
            typeof startPageResult === "object" &&
            startPageResult.nextSubtopic
          ) {
            console.log(
              "📌 Recursive navigation detected, handling next subtopic:",
              startPageResult.nextSubtopic.name,
            );
            setSelectedContent(startPageResult.nextSubtopic);
            setContentPage(startPageResult.startPage || 1);
          } else {
            setContentPage(typeof startPageResult === "number" ? startPageResult : 1);
          }
        }
      } else {
        console.log("📌 No more subtopics, showing success modal");
        setSuccessModalVisible(true);
      }
    } catch (error) {
      console.error("Error in next subtopic navigation:", error);
    }
  };
  const onClickNextTopic = async () => {
    resetAllStates();

    try {
      const currentTime = new Date().toISOString();
      const currentContentData = contentData;
      const currentContentPage = contentPage;

      await submitSlideProgress({
        slideId: currentContentData[currentContentPage - 1]?.id,
        startTime: currentTime,
        finishTime: currentTime,
        courseId: masterCourseId,
        marks: currentContentData[currentContentPage - 1]?.slide_credits,
        totalMarks: currentContentData[currentContentPage - 1]?.slide_credits,
      });

      try {
        await axios.post(
          `${BASE_URL}/mark-sub-topic-finished`,
          {
            courseId: masterCourseId,
            subTopicId: selectedContent?.id,
            finishTime: new Date().toISOString().slice(0, 19).replace("T", " "),
          },
          {
            headers: {
              Authorization: `Bearer ${userData}`,
              "Content-Type": "application/json",
            },
          },
        );
      } catch (error) {
        console.error("Error marking subtopic as completed:", error);
      }

      await handleNextSubtopic();
    } catch (error) {
      console.error("Error in onClickNextTopic:", error);
    }
  };

  const handleNextPage = async (newPage) => {
    setIsNavigationLoading(true); // Start loading
    if (newPage < contentPage) {
      setContentPage(newPage);
      setIsNavigationLoading(false);
      return;
    }
    // For FillBlank specifically
    const isForwardNavigation = newPage > contentPage;
    setIsNavigatingForward(isForwardNavigation);
    const targetSlide = contentData?.[newPage - 1];

    // 👇 Reset modal if the target slide is already finished
    if (targetSlide?.isFinished) {
      setModalVisible(false);
      setWrongModalVisible(false);
      setIsAnswerCorrect(true); // mark as already answered
      setHasAnswered(true);
    }

    if (newPage < contentPage) {
      setContentPage(newPage);
      setIsNavigationLoading(false);
      return;
    }

    if (currentItem?.type === "FillBlank" && !fillBlankRef.current?.hasSelectedAnswer?.()) {
      Alert.alert("Please select an answer first");
      setIsNavigationLoading(false);
      return;
    }

    if (isQuizType && !isAnswerCorrect) {
      Alert.alert("Please answer correctly before proceeding");
      setIsNavigationLoading(false);
      return;
    }

    quizRef.current?.resetOptions();
    imageRecognitionRef.current?.resetOptions();
    fillBlankRef.current?.resetOptions();
    rearrangerRef.current?.resetOptions();
    speakRightRef.current?.reset();
    setIsOptionSelected(false);
    setIsAnswerCorrect(undefined);

    try {
      const currentTime = new Date().toISOString();
      setModalVisible(false);

      const points = contentData[contentPage - 1]?.slide_credits || 0;
      if (isForwardNavigation) {
        const response = await submitSlideProgress({
          slideId: contentData[contentPage - 1]?.id,
          startTime: currentTime,
          finishTime: currentTime,
          courseId: masterCourseId,
          marks: points,
          totalMarks: points,
        });

        if (response && response.message !== "Slide already marked as completed") {
          setPointsToShow(points);
          setShowPointsAnimation(true);
          setCoins((prevCoins) => (prevCoins || 0) + points);
          await new Promise((resolve) => setTimeout(resolve, 1000));
          setShowPointsAnimation(false);
        }
      }

      if (newPage > contentData.length) {
        try {
          await axios.post(
            `${BASE_URL}/mark-sub-topic-finished`,
            {
              courseId: masterCourseId,
              subTopicId: selectedContent?.id,
              finishTime: new Date().toISOString().slice(0, 19).replace("T", " "),
            },
            {
              headers: {
                Authorization: `Bearer ${userData}`,
                "Content-Type": "application/json",
              },
            },
          );
        } catch (error) {
          console.error("Error marking subtopic as completed:", error);
        }
        await handleNextSubtopic();
      } else {
        setContentPage(newPage);
        setIsAnswerCorrect(false);
      }
    } catch (error) {
      console.error("Error submitting progress:", error);
      if (newPage > contentData.length) {
        handleNextSubtopic();
      } else {
        setContentPage(newPage);
        setIsAnswerCorrect(false);
      }
    } finally {
      setIsNavigationLoading(false);
    }
  };

  const submitSlideProgress = async (payload) => {
    const token = userData;

    try {
      const response = await fetch(`${BASE_URL}/finish-slide`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { message: errorData.message || "Unknown error" };
      }

      const data = await response.json();
      return data || {};
    } catch (error) {
      console.error("Network error submitting progress:", error);
      return { message: "Network error" };
    }
  };
  // Add this useEffect to debug the current states
  useEffect(() => {
    console.log("🔍 DEBUG - Current states:", {
      currentTopicIndex,
      selectedContentName: selectedContent?.name,
      selectedContentId: selectedContent?.id,
      contentPage,
      contentDataLength: contentData?.length,
    });
  }, [currentTopicIndex, selectedContent, contentPage, contentData]);

  const isNextButtonEnabled =
    contentData?.[contentPage - 1]?.content?.some((item) =>
      ["Text", "Video", "Image", "CategorySelector", "audioQuestion", "File"].includes(item.type),
    ) ||
    (isQuizType && isAnswerCorrect === true);
  const scale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const [isZooming, setIsZooming] = useState(false);
  const { width, height } = Dimensions.get("window");

  const pinchGesture = Gesture.Pinch()
    .onStart((e) => {
      runOnJS(setIsZooming)(true);
      focalX.value = e.focalX;
      focalY.value = e.focalY;
    })
    .onUpdate((e) => {
      scale.value = e.scale;
      focalX.value = e.focalX;
      focalY.value = e.focalY;
    })
    .onEnd(() => {
      if (scale.value < 1) {
        scale.value = withTiming(1);
        translateX.value = withTiming(0);
        translateY.value = withTiming(0);
      }
      runOnJS(setIsZooming)(false);
    });

  const panGesture = Gesture.Pan()
    .minDistance(5)
    .onBegin(() => {
      if (scale.value > 1) {
        startX.value = translateX.value;
        startY.value = translateY.value;
      }
    })
    .onUpdate((e) => {
      if (scale.value > 1) {
        const newTranslateX = startX.value + e.translationX;
        const newTranslateY = startY.value + e.translationY;

        const maxTranslateX = (width * (scale.value - 1)) / 2;
        const maxTranslateY = (height * (scale.value - 1)) / 2;

        translateX.value = Math.max(Math.min(newTranslateX, maxTranslateX), -maxTranslateX);
        translateY.value = Math.max(Math.min(newTranslateY, maxTranslateY), -maxTranslateY);
      }
    })
    .onEnd(() => {
      if (scale.value > 1) {
        const maxTranslateX = (width * (scale.value - 1)) / 2;
        const maxTranslateY = (height * (scale.value - 1)) / 2;

        if (Math.abs(translateX.value) > maxTranslateX) {
          translateX.value = withTiming(Math.sign(translateX.value) * maxTranslateX * 0.9);
        }
        if (Math.abs(translateY.value) > maxTranslateY) {
          translateY.value = withTiming(Math.sign(translateY.value) * maxTranslateY * 0.9);
        }
      }
    })
    .enabled(scale.value > 1);

  const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => {
    const validScale = Math.max(1, isNaN(scale.value) ? 1 : Math.min(scale.value, 5));

    const maxTranslateX = (width * (validScale - 1)) / 2;
    const maxTranslateY = (height * (validScale - 1)) / 2;

    const validTranslateX = Math.max(
      Math.min(isNaN(translateX.value) ? 0 : translateX.value, maxTranslateX),
      -maxTranslateX,
    );

    const validTranslateY = Math.max(
      Math.min(isNaN(translateY.value) ? 0 : translateY.value, maxTranslateY),
      -maxTranslateY,
    );

    return {
      transform: [
        { translateX: validTranslateX },
        { translateY: validTranslateY },
        { scale: validScale },
      ],
    };
  });

  const handleModalButton = () => {
    setSuccessModalVisible(false);
    setTimeout(() => {
      handleBackPress();
    }, 100);
  };

  const QUIZ_TYPES = [
    "Quiz",
    "ImageRecognition",
    "FillBlank",
    "Rearrange",
    "MatchColumn",
    "MatchText",
    "SpeakRightChallange",
  ];

  const isQuizType =
    contentData?.[contentPage - 1]?.content?.some((item) => QUIZ_TYPES.includes(item?.type)) ||
    false;

  const isCurrentSlideFinished = contentData?.[contentPage - 1]?.isFinished || false;

  const checkAnswerCorrectness = async () => {
    const currentPageItems = contentData[contentPage - 1]?.content || [];
    const questionItem = currentPageItems.find((item) =>
      [
        "Quiz",
        "ImageRecognition",
        "FillBlank",
        "Rearrange",
        "SpeakRightChallange",
        "MatchColumn",
        "MatchText",
      ].includes(item.type),
    );

    if (!questionItem) {
      return { isCorrect: false };
    }

    let result = { isCorrect: false };

    try {
      let validationResult;
      let userAnswer;

      switch (questionItem.type) {
        case "Quiz":
          if (!quizRef.current) return { isCorrect: false };
          validationResult = quizRef.current.validateAnswer();
          break;

        case "ImageRecognition":
          if (!imageRecognitionRef.current) return { isCorrect: false };
          const isCorrect = imageRecognitionRef.current.validateAnswer();
          userAnswer = imageRecognitionRef.current.getSelectedAnswer();
          setIsAnswerCorrect(isCorrect);
          validationResult = isCorrect;
          break;

        case "FillBlank":
          if (!fillBlankRef.current) return { isCorrect: false };
          validationResult = fillBlankRef.current.validateAnswer();
          break;

        case "Rearrange":
          if (!rearrangerRef.current) return { isCorrect: false };
          validationResult = rearrangerRef.current.validateAnswer();
          userAnswer = rearrangerRef.current.getSelectedAnswer().filter(Boolean).join(" ");
          break;

        case "SpeakRightChallange":
          if (!speakRightRef.current) return { isCorrect: false };
          const speakRightResult = speakRightRef.current.validateAnswer();
          validationResult = speakRightResult.isCorrect;
          result.accuracy = speakRightResult.accuracy;
          break;

        case "MatchColumn":
          if (!matchSoundRef.current) return { isCorrect: false };
          validationResult = matchSoundRef.current.validateAnswer();
          userAnswer = "completed";
          break;

        case "MatchColumn":
          if (questionItem.type === "MatchText") {
            validationResult = matchTextRef.current?.validateAnswer();
            userAnswer = "completed";
          }
          break;

        default:
          validationResult = false;
      }

      if (questionItem.type === "Quiz" && quizRef.current) {
        const userAnswers = quizRef.current.getSelectedOptions().map(String);
        const correctAnswers =
          questionItem.data?.correctAnswer?.map((ans) => String(ans.value)) || [];

        result.isCorrect =
          questionItem.data?.type === "single"
            ? correctAnswers.includes(userAnswers[0])
            : userAnswers.length === correctAnswers.length &&
              userAnswers.every((id) => correctAnswers.includes(id)) &&
              correctAnswers.every((id) => userAnswers.includes(id));
      } else {
        result.isCorrect = validationResult;
      }

      if (result.isCorrect) {
        const courseId = Number(
          questionItem.data?.courseId ||
            selectedCourse?.master_course_id ||
            selectedCourse?.id ||
            masterCourseId,
        );

        const payload = {
          quizId: questionItem.id,
          courseId: courseId,
          quizType: questionItem.type,
        };

        switch (questionItem.type) {
          case "Quiz":
            payload.answer =
              questionItem.data?.type === "single"
                ? [quizRef.current?.getSelectedOptions()?.[0]]
                : quizRef.current?.getSelectedOptions();
            break;

          case "ImageRecognition":
            payload.answer = userAnswer;
            break;

          case "FillBlank":
            const selectedIndex = fillBlankRef.current?.getSelectedAnswer();
            if (selectedIndex !== null && selectedIndex !== undefined) {
              payload.answer = questionItem.data?.options[selectedIndex];
            }
            break;

          case "Rearrange":
            payload.answer = userAnswer;
            break;

          case "SpeakRightChallange":
            payload.answer = "completed";
            break;

          case "MatchText":
            payload.answer = "completed";
            break;
        }

        if (payload.quizId && payload.courseId && payload.quizType) {
          try {
            const response = await axios.post(`${BASE_URL}/quiz-completed`, payload, {
              headers: {
                Authorization: `Bearer ${userData}`,
                "Content-Type": "application/json",
              },
            });
          } catch (error) {
            console.error("❌ API submission error:", error.response?.data || error.message);
          }
        } else {
          console.warn("Not submitting - missing required fields");
        }
      }

      return result;
    } catch (error) {
      console.error("Validation error:", error);
      return { isCorrect: false };
    }
  };
  console.log("testKadata", testInfo);

  const currentItem = contentData?.[contentPage - 1]?.content?.find((item) =>
    [
      "Quiz",
      "FillBlank",
      "Rearrange",
      "ImageRecognition",
      "SpeakRightChallange",
      "SpeechRecognizer",
    ].includes(item?.type),
  );
  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        {loading ? (
          <BouncingLoader />
        ) : selectedContent?.type === "test" ? (
          <StartTest testId={selectedContent?.id} mcqData={testInfo} />
        ) : contentData?.length > 0 && contentData[contentPage - 1]?.content ? (
          <>
            <GestureDetector gesture={composedGesture}>
              <Animated.View style={[animatedStyle, { flex: 1 }]}>
                <UnitHeader
                  coins={coins}
                  onClose={handleBackPress}
                  current={contentPage}
                  total={contentData.length}
                  unit={selectedContent?.name}
                />
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  scrollEnabled={!isZooming && parentScrollEnabled}
                  style={{ marginBottom: moderateScale(10), paddingHorizontal: moderateScale(16) }}
                >
                  {contentData[contentPage - 1]?.content?.map(
                    (item: {
                      type: any;
                      data:
                        | string
                        | number
                        | boolean
                        | React.ReactElement<any, string | React.JSXElementConstructor<any>>
                        | Iterable<React.ReactNode>
                        | null
                        | undefined;
                      id: React.Key | null | undefined;
                    }) => {
                      switch (item.type) {
                        case "Quiz":
                          return (
                            <QuizComponent
                              ref={(el) => {
                                quizRef.current = el; // Keep your existing ref
                                ttsRefs.current[item.id] = el; // Add to TTS refs collection
                              }}
                              id={item?.id}
                              data={item?.data}
                              onCorrectAnswer={handleCorrectAnswer}
                              isAnswerCorrect={isAnswerCorrect}
                              onSetHasAnswered={setHasAnswered}
                              onSelect={() => setIsOptionSelected(true)}
                              isActive={activeTTSId === item.id}
                              shouldStop={activeTTSId !== null && activeTTSId !== item.id}
                              onStartSpeaking={() => handleStartTTS(item.id)}
                              onStopSpeaking={handleStopTTS}
                            />
                          );
                        case "Heading1":
                          return (
                            <Text key={item.id} style={styles.heading1}>
                              {item.data?.replace(/\s{2,}/g, " ")}
                            </Text>
                          );
                        case "Heading2":
                          return (
                            <Text key={item.id} style={styles.heading2}>
                              {item.data}
                            </Text>
                          );
                        case "Heading3":
                          return (
                            <Text key={item.id} style={styles.heading3}>
                              {item.data}
                            </Text>
                          );
                        case "File":
                          return <FileViewer key={item?.id} data={item?.data} />;
                        case "SpeechRecognizer":
                          return (
                            <SpeakRightChallengeComponent
                              ref={speakRightRef}
                              key={item.id}
                              text={item?.data?.text}
                              data={item?.data}
                              onAllCorrect={handleCorrectAnswer}
                              isAnswerCorrect={isAnswerCorrect}
                              onAnswerCorrect={handleCorrectAnswer}
                            />
                          );

                        case "MatchText":
                          return (
                            <MatchTheFollowingText
                              onAllCorrect={handleCorrectAnswer}
                              key={item.id}
                              allData={item?.data}
                              questionId={item.id}
                              questions={item?.data?.questions}
                              answers={item?.data?.answers}
                              questionId={item.id}
                              courseId={
                                selectedCourse?.master_course_id
                                  ? selectedCourse?.master_course_id
                                  : selectedCourse?.id
                              }
                            />
                          );
                        case "Video":
                          return (
                            <VideoComponent
                              data={item?.data}
                              videoId={item?.data?.ytData?.videoId}
                              videoKey={item?.data?.videoKey}
                            />
                          );

                        case "SpeakRightChallange":
                          return (
                            <SpeakRightChallengeComponent
                              ref={speakRightRef}
                              key={item?.id}
                              text={item?.data?.text}
                              data={item?.data}
                              onAllCorrect={handleCorrectAnswer}
                              isAnswerCorrect={isAnswerCorrect}
                              onAnswerCorrect={(isCorrect, accuracy) => {
                                setIsAnswerCorrect(isCorrect);
                                if (isCorrect) {
                                  setSuccessModalData({ accuracy });
                                  handleCorrectAnswer();
                                }
                              }}
                              onSetHasAnswered={(answered) => {
                                setHasAnswered(answered);
                                if (answered) {
                                  setIsAnswerCorrect(undefined);
                                }
                              }}
                              setIsAnswerCorrect={setIsAnswerCorrect}
                              newID={item?.id}
                              onInteraction={() => setIsOptionSelected(true)}
                            />
                          );

                        case "ImageRecognition":
                          return (
                            <ImageRecognition
                              ref={imageRecognitionRef}
                              onAnswerCorrect={handleCorrectAnswer}
                              id={item.id}
                              data={item.data}
                              isAnswerCorrect={isAnswerCorrect}
                              onSetHasAnswered={setHasAnswered}
                              onSelect={() => setIsOptionSelected(true)}
                            />
                          );

                        case "FillBlank":
                          return (
                            <PreviewFillBlank
                              ref={(el) => {
                                fillBlankRef.current = el; // Keep your existing ref
                                ttsRefs.current[item.id] = el; // Add to TTS refs collection
                              }}
                              question={item.data.question}
                              options={item.data.options}
                              correctAnswer={item.data.correctAnswer}
                              questionId={item.id}
                              data={item.data}
                              isAnswerCorrect={isAnswerCorrect}
                              onAnswerCorrect={handleCorrectAnswer}
                              onSelect={() => setIsOptionSelected(true)}
                              isActive={activeTTSId === item.id}
                              shouldStop={activeTTSId !== null && activeTTSId !== item.id}
                              onStartSpeaking={() => handleStartTTS(item.id)}
                              onStopSpeaking={handleStopTTS}
                            />
                          );

                        case "Image":
                          return <ImageComponent data={item?.data} id={item?.id} key={item.id} />;

                        case "Rearrange":
                          return (
                            <SentenceRearranger
                              ref={rearrangerRef}
                              text={item.data.text}
                              parts={item.data.parts}
                              heading={item.data.heading}
                              reArrangePart={item.data.reArrangePart}
                              isAnswerCorrect={isAnswerCorrect}
                              onComplete={handleCorrectAnswer}
                              newID={item?.id}
                              questionId={item.id}
                              onSelect={() => setIsOptionSelected(true)}
                            />
                          );
                        case "CategorySelector":
                          return (
                            <DragAndDropLabeling
                              setParentScrollEnabled={setParentScrollEnabled}
                              key={item.id}
                              data={item.data}
                              onAllCorrect={handleCorrectAnswer}
                            />
                          );

                        case "audioQuestion":
                          return (
                            <PreviewAudioQuestion
                              key={item.id}
                              data={item.data}
                              id={item?.id}
                              onInteraction={() => setIsOptionSelected(true)}
                            />
                          );

                        case "MatchColumn":
                          return (
                            <MatchSoundToImage
                              key={item.id}
                              onAllCorrect={handleCorrectAnswer}
                              allData={item?.data}
                              courseId={
                                selectedCourse?.master_course_id
                                  ? selectedCourse?.master_course_id
                                  : selectedCourse?.id
                              }
                              questionId={item.id}
                              data={{
                                sounds: item.data.questions.map((q: { id: any; text: string }) => ({
                                  id: q.id,
                                  sound: `${q.text.toLowerCase()}.mp3`,
                                  label: q.text,
                                })),
                                images: item.data.answers.map(
                                  (
                                    a: { id: any; image: any; imageKey: string },
                                    index: string | number,
                                  ) => ({
                                    id: a.id,
                                    image: a.image,
                                    imageKey: a.imageKey,
                                    label: item.data.questions[index]?.text || "",
                                  }),
                                ),
                              }}
                            />
                          );

                        default:
                          return (
                            <ScrollableQuillEditor
                              ref={(el) => (ttsRefs.current[item.id] = el)}
                              key={item.id}
                              content={item.data}
                              newId={item.id}
                              readOnly={false}
                              isActive={activeTTSId === item.id}
                              shouldStop={activeTTSId !== null && activeTTSId !== item.id}
                              onStartSpeaking={() => handleStartTTS(item.id)}
                              onStopSpeaking={handleStopTTS}
                            />
                          );
                      }
                    },
                  )}
                </ScrollView>
              </Animated.View>
            </GestureDetector>
          </>
        ) : (
          <></>
        )}
      </View>
      {selectedContent?.type !== "test" && !isCurrentSlideFinished && (
        <NavigationButtons
          currentPage={contentPage}
          totalPages={contentData?.length || 1}
          onPageChange={(newPage) => {
            const isForward = newPage > contentPage;
            setIsNavigatingForward(isForward);
            handleNextPage(newPage);
          }}
          onNextSubtopic={onClickNextTopic}
          isNextDisabled={
            (currentItem?.type === "FillBlank" && !fillBlankRef.current?.hasSelectedAnswer?.()) ||
            (isQuizType && !isAnswerCorrect) ||
            (!isNextButtonEnabled && !isAnswerCorrect)
          }
          isInteractive={isQuizType}
          onCheckAnswer={handleCheckAnswer}
          isAnswerCorrect={isAnswerCorrect}
          hasAnswered={hasAnswered}
          showNavigation={!wrongModalVisible && !modalVisible}
          isCheckAnswerDisabled={!isOptionSelected}
          isLoading={isNavigationLoading}
        />
      )}

      <SuccessLessonModal visible={successModalVisible} onPressNext={() => handleModalButton()} />

      <SubmitAnswerModal
        visible={modalVisible && !isCurrentSlideFinished}
        onClose={() => {
          setModalVisible(false);
          handleNextPage(contentPage + 1);
        }}
        accuracy={successModalData?.accuracy}
      />

      <RetakeModal
        visible={wrongModalVisible && !isCurrentSlideFinished}
        onClose={() => {
          setWrongModalVisible(false);
          setIsAnswerCorrect(undefined);
          setHasAnswered(false);
        }}
        retake={handleRetake}
        accuracy={wrongModalData?.accuracy}
        pointsLost={contentData?.[contentPage - 1]?.slide_credits || 0}
      />
      {showPointsAnimation && <PointsAnimation points={pointsToShow} />}
    </View>
  );
};

const StartCourse = ({ route }) => {
  const { curriculumData, subTopicId, continueCourse, masterCourseId, studentId } =
    route.params || {};
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StartCourseScreen
        route={{
          params: { curriculumData, subTopicId, continueCourse, masterCourseId, studentId },
        }}
        setCurrentTopicIndex={setCurrentTopicIndex}
        setCurrentPage={setCurrentPage}
        currentTopicIndex={currentTopicIndex}
        currentPage={currentPage}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  wrapper: { flex: 1, paddingVertical: 8, backgroundColor: "#FFF" },
  sidebar: { flex: 1, backgroundColor: "#f0f0f0", padding: 16 },
  sidebarTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  sidebarItem: { padding: 10, borderBottomWidth: 1, borderBottomColor: "#ddd" },
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  header: {
    fontSize: moderateScale(22),
    fontWeight: "bold",
    marginBottom: moderateScale(10),
  },
  topicContainer: {
    marginBottom: 10,
  },
  topicTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  subtopicContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 5,
    paddingLeft: 10,
  },
  subtopicText: {
    fontSize: 12,
    marginLeft: 8,
  },
  heading1: {
    fontSize: 20,
    alignSelf: "center",
    color: "#303C58",
    fontFamily: fontFamily.bold,
  },
  heading2: {
    fontSize: 18,
    fontFamily: fontFamily.semiBold,
    marginVertical: 10,
    alignSelf: "center",
    color: "#303C58",
  },
  heading3: {
    fontSize: 16,
    fontWeight: "700",
    margin: 16,
    fontFamily: fontFamily.regular,
    color: "#303C58",
  },
});

export default StartCourse;
