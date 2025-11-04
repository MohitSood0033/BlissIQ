import SmartTextRenderer from "@components/atoms/SmartTextRendrer";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import Sound from "react-native-sound";
import TTSSpeaker from "./TTSSpeaker";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import axios from "axios";
import apiConfig from "@utils/apiConfig";
import RenderHtml from "react-native-render-html";
import LanguageToggle from "@components/atoms/LanguageToggle";
import ListenButton from "@components/atoms/ListenButton";

// Set category for iOS
Sound.setCategory("Playback");

// Load sounds correctly
let correctSound: Sound, wrongSound: Sound;

try {
  correctSound = new Sound(require("../../assets/Sound/correct.mp3"), (error) => {
    if (error) {
      console.log("Failed to load correct.mp3", error);
    }
  });

  wrongSound = new Sound(require("../../assets/Sound/wrong.mp3"), (error) => {
    if (error) {
      console.log("Failed to load wrong.mp3", error);
    }
  });
} catch (e) {
  console.error("Error initializing sound:", e);
}

const MatchTheFollowingText = ({
  questions,
  answers,
  onAllCorrect,
  allData,
  questionId,
  courseId,
}) => {
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [matches, setMatches] = useState([]);
  const [shuffledAnswers, setShuffledAnswers] = useState([]);
  const [showWrong, setShowWrong] = useState(false);
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [completed, setCompleted] = useState(false);
  const ttsSpeakerRef = useRef(null);
  const [language, setLanguage] = useState("en");
  const [detectedLanguage, setDetectedLanguage] = useState("en");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
      };
    }, []),
  );

  useEffect(() => {
    const initializeContent = async () => {
      if (allData?.heading) {
        const detectedLang = await detectLanguage(allData.heading);
        setLanguage(detectedLang);
      }
    };
    initializeContent();
  }, [allData?.heading, userData]);

  const detectLanguage = async (textContent: string) => {
    console.log("Input text:", textContent, "Token:", token);

    try {
      if (!userData) {
        console.warn("No token found, skipping API call.");
        return "en";
      }

      const plainText = textContent.replace(/<[^>]*>/g, "").trim();
      if (!plainText) {
        console.warn("No text provided for detection, defaulting to 'en'");
        return "en";
      }

      const response = await fetch("https://blisiq.com/api/get-text-language", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${userData}`,
        },
        body: JSON.stringify({
          text: plainText.substring(0, 1000),
        }),
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log("Detected language:", data);

      if (data.languageCode) {
        setDetectedLanguage(data.languageCode);
        return data.languageCode;
      }
    } catch (error) {
      console.error("Error detecting language:", error);
    }

    return "en";
  };

  useEffect(() => {
    const shuffled = [...answers].sort(() => Math.random() - 0.5);
    setShuffledAnswers(shuffled);

    // Fetch answer when component mounts
    fetchAnswer();
  }, [answers]);

  useEffect(() => {
    if (matches.length === answers.length || completed) {
      onAllCorrect?.();
      submitQuizCompletion();
    }
  }, [matches, completed]);

  const submitQuizCompletion = async () => {
    try {
      const payload = {
        quizId: questionId,
        courseId: courseId,
        quizType: "MatchText",
        answer: "completed",
      };

      console.log("Submitting quiz completion:", payload);

      await axios.post(`${BASE_URL}/quiz-completed`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      console.error("Failed to submit quiz completion:", error);
    }
  };

  const fetchAnswer = async () => {
    try {
      setLoadingAnswer(true);
      const response = await fetch(`${BASE_URL}/get-answer?key=${questionId}`, {
        method: "GET",
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await response.json();
      const answer = result?.answer;
      console.log("Fetched answer:", answer);

      if (answer) {
        const cleanedAnswer = answer.replace(/^"|"$/g, "").trim().toLowerCase();

        if (cleanedAnswer === "completed") {
          const allCorrectMatches = questions.map((question, index) => ({
            question: question.id,
            answer: answers[index]?.id,
            order: index + 1,
            correct: true,
          }));
          setMatches(allCorrectMatches);
          setCompleted(true);
        } else {
          const question = questions.find((q) => q.text.trim().toLowerCase() === cleanedAnswer);
          const answerItem = answers.find((a) => a.text.trim().toLowerCase() === cleanedAnswer);

          if (question && answerItem) {
            setMatches((prevMatches) => [
              ...prevMatches,
              {
                question: question.id,
                answer: answerItem.id,
                order: prevMatches.length + 1,
                correct: true,
              },
            ]);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch answer:", err);
    } finally {
      setLoadingAnswer(false);
    }
  };

  const correctMatches = questions.map((q, index) => ({
    question: q.id,
    answer: answers[index]?.id,
  }));

  const playSound = (isCorrect) => {
    if (isCorrect) {
      correctSound.stop(() => correctSound.play());
    } else {
      wrongSound.stop(() => wrongSound.play());
    }
  };

  const handleSelect = (type, id) => {
    if (completed) return;

    if (type === "question") {
      setSelectedQuestion(id);
    } else {
      setSelectedAnswer(id);
    }

    if (selectedQuestion !== null && type === "answer") {
      const isCorrect = selectedQuestion === id;
      if (isCorrect) {
        playSound(true);
        setMatches((prevMatches) => [
          ...prevMatches,
          { question: selectedQuestion, answer: id, order: prevMatches.length + 1, correct: true },
        ]);
        setSelectedQuestion(null);
        setSelectedAnswer(null);
      } else {
        playSound(false);
        flashWrongSelection();
      }
    } else if (selectedAnswer !== null && type === "question") {
      const isCorrect = id === selectedAnswer;
      if (isCorrect) {
        playSound(true);
        setMatches((prevMatches) => [
          ...prevMatches,
          { question: id, answer: selectedAnswer, order: prevMatches.length + 1, correct: true },
        ]);
        setSelectedQuestion(null);
        setSelectedAnswer(null);
      } else {
        playSound(false);
        flashWrongSelection();
      }
    }
  };

  const getMatch = (type, id) => matches.find((match) => match[type] === id);
  const isMatched = (type, id) => !!getMatch(type, id);

  const flashWrongSelection = () => {
    setShowWrong(true);
    setTimeout(() => {
      setShowWrong(false);
      setSelectedQuestion(null);
      setSelectedAnswer(null);
    }, 300);
  };

  const stripHtml = (html) => {
    return html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .replace(/&nbsp;/g, " ")
      .trim();
  };

  const cleanHtml = (html: string): string => {
    return html
      .replace(/color:\s*windowtext;/gi, "color: #000000;")
      .replace(/color:\s*windowtext/gi, "color: #000000");
  };

  const handleSpeakerPress = () => {
    if (isSpeaking) {
      ttsSpeakerRef.current?.stop();
      setIsSpeaking(false);
    } else {
      const cleanText = stripHtml(allData?.heading || "");
      ttsSpeakerRef.current?.speak(cleanText);
      setIsSpeaking(true);
    }
  };

  // Base font style with Poppins font family
  const baseFontStyle = {
    fontFamily: fontFamily.regular,
    includeFontPadding: false,
    textAlignVertical: "center",
  };

  // Tags styles with Poppins font family
  const tagsStyles = {
    p: {
      ...baseFontStyle,
      fontSize: moderateScale(16),
      lineHeight: moderateScale(22),
      color: "#333",
      marginBottom: moderateScale(2),
    },
    strong: {
      ...baseFontStyle,
      fontFamily: fontFamily.bold,
      fontWeight: "normal",
    },
    span: {
      ...baseFontStyle,
      fontSize: moderateScale(14),
    },
    em: {
      ...baseFontStyle,
      fontStyle: "italic",
    },
    u: {
      ...baseFontStyle,
      textDecorationLine: "underline",
    },
    s: {
      ...baseFontStyle,
      textDecorationLine: "line-through",
    },
    ul: {
      marginLeft: moderateScale(12),
      marginBottom: moderateScale(8),
    },
    ol: {
      marginLeft: moderateScale(12),
      marginBottom: moderateScale(8),
    },
    li: {
      ...baseFontStyle,
      marginBottom: moderateScale(6),
      fontSize: moderateScale(14),
      lineHeight: moderateScale(20),
    },
    h1: {
      ...baseFontStyle,
      fontSize: moderateScale(22),
      fontFamily: fontFamily.bold,
      marginBottom: moderateScale(8),
      marginTop: moderateScale(8),
      lineHeight: moderateScale(28),
    },
    h2: {
      ...baseFontStyle,
      fontSize: moderateScale(18),
      fontFamily: fontFamily.bold,
      marginBottom: moderateScale(6),
      marginTop: moderateScale(6),
      lineHeight: moderateScale(24),
    },
    h3: {
      ...baseFontStyle,
      fontSize: moderateScale(16),
      fontFamily: fontFamily.bold,
      marginBottom: moderateScale(6),
      marginTop: moderateScale(6),
      lineHeight: moderateScale(22),
    },
    blockquote: {
      ...baseFontStyle,
      paddingLeft: moderateScale(8),
      borderLeftWidth: moderateScale(2),
      borderLeftColor: "#ccc",
      marginBottom: moderateScale(8),
      marginTop: moderateScale(8),
      fontStyle: "italic",
      color: "#555",
      lineHeight: moderateScale(22),
    },
  };

  const classesStyles = {
    "ql-size-small": {
      ...baseFontStyle,
      fontSize: moderateScale(14),
      lineHeight: moderateScale(18),
      paddingVertical: moderateScale(2),
    },
    "ql-size-normal": {
      ...baseFontStyle,
      fontSize: moderateScale(16),
      lineHeight: moderateScale(20),
      fontFamily: fontFamily.regular,
    },
    "ql-size-large": {
      ...baseFontStyle,
      fontSize: moderateScale(18),
      lineHeight: moderateScale(24),
      fontFamily: fontFamily.bold,
    },
    "ql-size-huge": {
      ...baseFontStyle,
      fontSize: moderateScale(22),
      lineHeight: moderateScale(28),
    },
    "ql-align-center": {
      textAlign: "center",
      lineHeight: undefined,
    },
    "ql-align-right": {
      textAlign: "right",
      lineHeight: undefined,
    },
  };

  if (loadingAnswer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4FAAFD" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Language Toggle and Listen Button */}
      <Text
        style={{
          fontFamily: fontFamily.bold,
          fontSize: 18,
          color: "#3B86FE",
          marginVertical: 8,
          alignSelf: "flex-start",
        }}
      >
        Match the Following
      </Text>
      <View style={styles.languageContainer}>
        <LanguageToggle
          selected={language}
          onSelect={setLanguage}
          detectedLanguage={detectedLanguage}
        />
        <ListenButton isSpeaking={isSpeaking} onPress={handleSpeakerPress} />
      </View>

      {/* Heading with TTS */}
      {allData?.heading && (
        <TTSSpeaker
          ref={ttsSpeakerRef}
          text={stripHtml(allData?.heading)}
          language={language}
          token={token}
          autoSpeak={false}
          speakOnPress={false}
          onStartSpeaking={() => setIsSpeaking(true)}
          onStopSpeaking={() => setIsSpeaking(false)}
          style={{ width: "100%" }}
        >
          <View style={styles.headingContainer}>
            <RenderHtml
              contentWidth={300}
              source={{ html: cleanHtml(allData.heading || "") }}
              tagsStyles={tagsStyles}
              classesStyles={classesStyles}
              enableExperimentalPercentWidth={true}
              baseStyle={{
                fontFamily: fontFamily.regular,
                fontSize: moderateScale(14),
                lineHeight: moderateScale(22),
                color: "#333",
                marginBottom: moderateScale(16),
              }}
              systemFonts={[fontFamily.regular, fontFamily.bold]}
            />
          </View>
        </TTSSpeaker>
      )}

      {/* Match Container */}
      <View style={styles.matchContainer}>
        {/* Questions Column */}
        <View style={styles.column}>
          {questions.map((question) => {
            const match = getMatch("question", question.id);
            const isCorrect = correctMatches.some(
              (correct) => correct.question === question.id && correct.answer === match?.answer,
            );
            const isWrong = match && !isCorrect;
            const isCompleted = completed && correctMatches.some((c) => c.question === question.id);

            return (
              <TouchableOpacity
                key={question.id}
                style={[
                  styles.item,
                  selectedQuestion === question.id && styles.selectedBox,
                  (match || isCompleted) &&
                    (isCorrect || isCompleted ? styles.correctBox : styles.wrongBox),
                  showWrong && selectedQuestion === question.id && styles.wrongBox,
                ]}
                onPress={() => !isCompleted && handleSelect("question", question.id)}
                disabled={isMatched("question", question.id) || isCompleted}
              >
                <Text
                  style={[
                    styles.text,
                    (match || isCompleted) &&
                      (isCorrect || isCompleted ? styles.correctText : styles.wrongText),
                    showWrong && selectedQuestion === question.id && styles.wrongText,
                  ]}
                >
                  {question.text}
                </Text>
                {(match || isCompleted) && (
                  <View
                    style={[
                      styles.badge,
                      isCorrect || isCompleted ? styles.correctBadge : styles.wrongBadge,
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {match?.order ||
                        correctMatches.findIndex((c) => c.question === question.id) + 1}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Answers Column */}
        <View style={styles.column}>
          {shuffledAnswers.map((answer) => {
            const match = getMatch("answer", answer.id);
            const isCorrect = correctMatches.some(
              (correct) => correct.answer === answer.id && correct.question === match?.question,
            );
            const isWrong = match && !isCorrect;
            const isCompleted = completed && correctMatches.some((c) => c.answer === answer.id);

            return (
              <TouchableOpacity
                key={answer.id}
                style={[
                  styles.item,
                  selectedAnswer === answer.id && styles.selectedBox,
                  (match || isCompleted) &&
                    (isCorrect || isCompleted ? styles.correctBox : styles.wrongBox),
                  showWrong && selectedAnswer === answer.id && styles.wrongBox,
                ]}
                onPress={() => !isCompleted && handleSelect("answer", answer.id)}
                disabled={isMatched("answer", answer.id) || isCompleted}
              >
                <Text
                  style={[
                    styles.text,
                    (match || isCompleted) &&
                      (isCorrect || isCompleted ? styles.correctText : styles.wrongText),
                    showWrong && selectedAnswer === answer.id && styles.wrongText,
                  ]}
                >
                  {answer.text}
                </Text>
                {(match || isCompleted) && (
                  <View
                    style={[
                      styles.badge,
                      isCorrect || isCompleted ? styles.correctBadge : styles.wrongBadge,
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {match?.order || correctMatches.findIndex((c) => c.answer === answer.id) + 1}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#FFF",
    bottom: moderateScale(10),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  languageContainer: {
    alignSelf: "flex-end",
    flexDirection: "row",
    gap: 4,
    marginVertical: 16,
  },
  headingContainer: {
    width: "100%",
    marginBottom: moderateScale(16),
  },
  matchContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 40,
    alignSelf: "center",
  },
  column: {
    flex: 1,
    alignItems: "center",
  },
  item: {
    display: "flex",
    marginVertical: 8,
    width: 152,
    minHeight: 64,
    height: "auto",
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    borderBottomWidth: 4,
  },
  selectedBox: {
    display: "flex",
    width: 152,
    minHeight: 64,
    maxHeight: "auto",
    paddingVertical: 14,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#4FAAFD",
    backgroundColor: "#F2F7FF",
    borderBottomWidth: 4,
  },
  correctBox: {
    borderColor: "#78D632",
    backgroundColor: "#D7F5C2",
    shadowColor: "#78D632",
  },
  wrongBox: {
    borderColor: "#EA5953",
    backgroundColor: "#FFF5F5",
    shadowColor: "#EA5953",
  },
  text: {
    fontSize: 16,
    fontWeight: "400",
    fontFamily: fontFamily.regular,
    color: "#303C58",
  },
  correctText: {
    color: "#2E7D32",
  },
  wrongText: {
    color: "#D32F2F",
  },
  badge: {
    position: "absolute",
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "white",
  },
  correctBadge: {
    backgroundColor: "#78D632",
  },
  wrongBadge: {
    backgroundColor: "#EA5953",
  },
  badgeText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
  },
});

export default MatchTheFollowingText;
