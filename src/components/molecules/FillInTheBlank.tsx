import { moderateScale } from "@utils/scaling";
import React, { useState, useEffect, useImperativeHandle, forwardRef, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  Image,
} from "react-native";
import Sound from "react-native-sound";
import Tts from "react-native-tts";
import TTSSpeaker from "./TTSSpeaker";
import LanguageToggle from "@components/atoms/LanguageToggle";
import ListenButton from "@components/atoms/ListenButton";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import apiConfig from "@utils/apiConfig";
import fontFamily from "@constants/fontFamily";
import RenderHtml from "react-native-render-html";

let correctSound, wrongSound;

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

const PreviewFillBlank = forwardRef(
  (
    {
      question,
      options,
      correctAnswer,
      questionId,
      onAnswerCorrect,
      data,
      isAnswerCorrect,
      onSelect,
      isActive,
      shouldStop,
      onStartSpeaking,
      onStopSpeaking,
    },
    ref,
  ) => {
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [soundInitialized, setSoundInitialized] = useState(false);
    const [isValidated, setIsValidated] = useState(false);
    const currentSoundRef = useRef(null);
    const [language, setLanguage] = useState("en");
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isAudioReady, setIsAudioReady] = useState(false);
    const [loadingAnswer, setLoadingAnswer] = useState(false);
    const [hasAnswered, setHasAnswered] = useState(false);
    const ttsSpeakerRef = useRef(null);
    const { userData } = useSelector((state: RootState) => state.auth);
    const BASE_URL = `${apiConfig.BASE_URL}/api`;
    const token = userData;
    const [imageUrl, setImageUrl] = useState(null);
    const [loadingImage, setLoadingImage] = useState(false);
    const [prevQuestionId, setPrevQuestionId] = useState(questionId);
    const [detectedLanguage, setDetectedLanguage] = useState("en");
    const [availableLanguages, setAvailableLanguages] = useState(["en", "hi"]); // Default languages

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

    // Initialize sound and TTS
    useEffect(() => {
      Sound.setCategory("Playback");
      const correctSound = new Sound(require("../../assets/Sound/correct.mp3"), (error) => {
        if (error) console.log("Failed to load correct.mp3", error);
        else setSoundInitialized(true);
      });
      const wrongSound = new Sound(require("../../assets/Sound/wrong.mp3"), (error) => {
        if (error) console.log("Failed to load wrong.mp3", error);
        else setSoundInitialized(true);
      });

      Tts.addEventListener("tts-start", () => setIsSpeaking(true));
      Tts.addEventListener("tts-finish", () => setIsSpeaking(false));
      Tts.addEventListener("tts-cancel", () => setIsSpeaking(false));

      return () => {
        correctSound?.release();
        wrongSound?.release();
        Tts.stop();
      };
    }, []);

    useEffect(() => {
      if (shouldStop && isSpeaking) {
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
      }
    }, [shouldStop, isSpeaking]);

    // Reset when question changes
    useEffect(() => {
      if (questionId !== prevQuestionId) {
        resetComponent();
        setPrevQuestionId(questionId);
      }
      fetchAnswer(); // Fetch answer when question changes
      fetchMainImage(); // Fetch image when question changes
    }, [questionId]);

    const resetComponent = () => {
      setSelectedIndex(null);
      setIsValidated(false);
      setIsAudioReady(false);
      setHasAnswered(false);
      if (ttsSpeakerRef.current) {
        ttsSpeakerRef.current.stop();
      }
      setIsSpeaking(false);
    };

    // Detect language for the main question
    useEffect(() => {
      const initializeContent = async () => {
        if (question) {
          const detectedLang = await detectLanguage(question);
          setLanguage(detectedLang);
          setDetectedLanguage(detectedLang);

          // Ensure both English and Hindi are always available
          const languages = ["en", "hi"];
          if (detectedLang && !languages.includes(detectedLang)) {
            languages.push(detectedLang);
          }
          setAvailableLanguages(languages);
        }
      };
      initializeContent();
    }, [question, userData]);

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
          return data.languageCode;
        }
      } catch (error) {
        console.error("Error detecting language:", error);
      }

      return "en";
    };

    // Handle language change
    const handleLanguageChange = (newLanguage: string) => {
      console.log("Language changed to:", newLanguage);
      setLanguage(newLanguage);

      // If the new language is not in available languages, add it
      if (!availableLanguages.includes(newLanguage)) {
        setAvailableLanguages((prev) => [...prev, newLanguage]);
      }
    };

    useEffect(() => {
      if (isAnswerCorrect === undefined) {
        resetComponent();
      }
    }, [questionId, isAnswerCorrect]);

    const fetchMainImage = async () => {
      if (data?.image || data?.imageKey) {
        try {
          setLoadingImage(true);
          const imageIdToFetch = data?.imageKey || questionId;

          const response = await fetch(`${BASE_URL}/get-image?imageId=${imageIdToFetch}`, {
            method: "GET",
            headers: {
              authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          if (response.ok) {
            const result = await response.json();
            if (result?.dataUrl) {
              setImageUrl(result.dataUrl);
              return;
            }
          }

          if (data.image) {
            setImageUrl(data.image);
          }
        } catch (error) {
          console.error("Error fetching main image:", error);
          if (data.image) {
            setImageUrl(data.image);
          }
        } finally {
          setLoadingImage(false);
        }
      } else {
        setLoadingImage(false);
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

        if (answer !== null && answer !== undefined) {
          let parsedAnswer = answer;

          if (typeof answer === "string") {
            parsedAnswer = answer.replace(/^\[|"|'|\]$/g, "");
          } else if (Array.isArray(answer)) {
            parsedAnswer = answer[0];
          }

          const matchedIndex = options.findIndex(
            (option) => option.trim().toLowerCase() === parsedAnswer.trim().toLowerCase(),
          );

          if (matchedIndex !== -1) {
            setSelectedIndex(matchedIndex);
            setHasAnswered(true);
            setIsValidated(true);

            if (matchedIndex === correctAnswer && onAnswerCorrect) {
              onAnswerCorrect(questionId);
            }
          }
        }
      } catch (err) {
        console.error("Failed to fetch answer:", err);
      } finally {
        setLoadingAnswer(false);
      }
    };

    const playSound = (isCorrect) => {
      if (currentSoundRef.current) {
        currentSoundRef.current.stop();
      }
      const sound = isCorrect ? correctSound : wrongSound;
      currentSoundRef.current = sound;
      sound.stop(() => sound.play());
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

    // Fixed handleSpeakerPress function
    const handleSpeakerPress = async () => {
      if (isSpeaking) {
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
        onStopSpeaking && onStopSpeaking();
      } else {
        if (ttsSpeakerRef.current) {
          // Prepare the text for TTS
          const withUnderscores = question.replace(/\.{2,}/g, " ___ ");
          const cleanQuestion = stripHtml(withUnderscores.replace(/_{2,}/g, " dash "));

          // Speak using the TTSSpeaker component's method
          ttsSpeakerRef.current.speak(cleanQuestion);
          setIsSpeaking(true);
          onStartSpeaking && onStartSpeaking();
        }
      }
    };

    const formattedQuestion = question ? question.replace(/\.{2,}/g, " ___ ") : "";

    useImperativeHandle(ref, () => ({
      getSelectedAnswer: () => selectedIndex,
      hasSelectedAnswer: () => selectedIndex !== null,
      validateAnswer: () => {
        const isCorrect = selectedIndex === correctAnswer;
        setIsValidated(true);
        setHasAnswered(true);

        if (soundInitialized) {
          playSound(isCorrect);
        }

        if (isCorrect && onAnswerCorrect) {
          onAnswerCorrect(questionId);
        }

        return isCorrect;
      },
      resetOptions: () => {
        setSelectedIndex(null);
        setIsValidated(false);
        setHasAnswered(false);
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
      },
      stopTTS: () => {
        if (isSpeaking) {
          ttsSpeakerRef.current?.stop();
          setIsSpeaking(false);
        }
      },
    }));

    useEffect(() => {
      if (isAnswerCorrect !== undefined && soundInitialized) {
        playSound(isAnswerCorrect);
      }
    }, [isAnswerCorrect]);

    useFocusEffect(
      React.useCallback(() => {
        return () => {
          if (ttsSpeakerRef.current) {
            ttsSpeakerRef.current.stop();
          }
        };
      }, []),
    );

    const renderImage = () => {
      if (!data?.image && !data?.imageKey) return null;
      if (loadingImage) {
        return (
          <View style={styles.imageContainer}>
            <ActivityIndicator size="large" color="#007BFF" />
          </View>
        );
      }

      return (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUrl || data.image }}
            style={styles.image}
            resizeMode="contain"
            onError={(e) => {
              console.log("Image failed to load:", e.nativeEvent.error);
              setImageUrl(null);
            }}
          />
        </View>
      );
    };

    const renderQuestionWithBlanks = () => {
      return (
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "center",
            marginTop: 20,
          }}
        >
          {formattedQuestion
            .split(/(_{2,})/)
            .filter(Boolean)
            .map((part, index, array) => {
              const isBlank = /_{2,}/.test(part);
              return (
                <React.Fragment key={index}>
                  {!isBlank ? (
                    <RenderHtml
                      contentWidth={200}
                      source={{ html: cleanHtml(part || "") }}
                      tagsStyles={tagsStyles}
                      classesStyles={classesStyles}
                      enableExperimentalPercentWidth={true}
                      baseStyle={{
                        fontFamily: fontFamily.regular,
                        fontSize: moderateScale(16),
                        lineHeight: moderateScale(24),
                        color: "#333",
                      }}
                      systemFonts={[fontFamily.regular, fontFamily.bold]}
                    />
                  ) : (
                    <View
                      style={[
                        styles.blankContainer,
                        { marginVertical: 0 },
                        (hasAnswered || isValidated) &&
                          selectedIndex === correctAnswer && {
                            borderColor: "#28a745",
                            backgroundColor: "#d4edda",
                          },
                        (hasAnswered || isValidated) &&
                          selectedIndex !== null &&
                          selectedIndex !== correctAnswer && {
                            borderColor: "#dc3545",
                            backgroundColor: "#f8d7da",
                          },
                      ]}
                    >
                      <Text
                        style={[
                          styles.blank,
                          (hasAnswered || isValidated) &&
                            selectedIndex === correctAnswer && {
                              color: "#28a745",
                            },
                          (hasAnswered || isValidated) &&
                            selectedIndex !== null &&
                            selectedIndex !== correctAnswer && {
                              color: "#dc3545",
                            },
                        ]}
                      >
                        {selectedIndex !== null ? options[selectedIndex] : " "}
                      </Text>
                    </View>
                  )}
                </React.Fragment>
              );
            })}
        </View>
      );
    };

    if (loadingAnswer) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007BFF" />
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <Text
          style={{
            fontFamily: fontFamily.bold,
            fontSize: 18,
            color: "#3B86FE",
            marginVertical: 8,
            alignSelf: "flex-start",
          }}
        >
          Fill in the Blanks
        </Text>

        <View style={styles.questionContainer}>
          {renderImage()}

          <View style={styles.languageContainer}>
            <LanguageToggle
              selected={language}
              onSelect={handleLanguageChange}
              detectedLanguage={detectedLanguage}
              availableLanguages={availableLanguages}
            />
            <ListenButton isSpeaking={isSpeaking} onPress={handleSpeakerPress} />
          </View>

          {/* Main Question TTS Speaker */}
          <TTSSpeaker
            ref={ttsSpeakerRef}
            text={stripHtml(formattedQuestion.replace(/_{2,}/g, "dash"))}
            style={{ width: "100%" }}
            autoSpeak={false}
            language={language}
            token={token}
            speakOnPress={false}
            onStartSpeaking={() => {
              setIsSpeaking(true);
              onStartSpeaking && onStartSpeaking();
            }}
            onStopSpeaking={() => {
              setIsSpeaking(false);
              onStopSpeaking && onStopSpeaking();
            }}
          >
            {renderQuestionWithBlanks()}
          </TTSSpeaker>
        </View>

        <View style={styles.optionContainer}>
          {options.map((item, index) => {
            const isCorrectAnswer = index === correctAnswer;
            const isSelected = selectedIndex === index;
            const showCorrectStyle =
              hasAnswered && isCorrectAnswer && selectedIndex === correctAnswer;
            const showIncorrectStyle = hasAnswered && isSelected && !isCorrectAnswer;

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  isSelected && styles.selectedOption,
                  showCorrectStyle && styles.correctOption,
                  showIncorrectStyle && styles.incorrectOption,
                ]}
                onPress={() => {
                  if (hasAnswered) return;
                  setSelectedIndex(index);
                  if (onSelect) {
                    onSelect();
                  }
                }}
                disabled={hasAnswered}
              >
                <Text
                  style={[
                    styles.optionText,
                    showCorrectStyle && { color: "#28a745" },
                    showIncorrectStyle && { color: "#dc3545" },
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
    width: "100%",
    paddingBottom: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  languageContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 8,
    width: "100%",
    paddingRight: 16,
  },
  question: {
    fontSize: 18,
    textAlign: "center",
    color: "#000",
    fontFamily: fontFamily.regular,
  },
  questionContainer: {
    width: "100%",
  },
  blankContainer: {
    borderWidth: 2,
    borderColor: "#E9EBED",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 5,
    minWidth: 60,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderStyle: "dashed",
    alignSelf: "center",
    marginBottom: Platform.select({ ios: 0, android: 4 }),
    marginTop: Platform.select({ ios: 0, android: -4 }),
  },
  blank: {
    fontSize: 18,
    color: "#000",
    fontFamily: fontFamily.regular,
    textAlign: "center",
  },
  optionContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingHorizontal: 10,
    gap: 12,
    marginTop: moderateScale(40),
  },
  selectedOption: {
    borderColor: "#007BFF",
    backgroundColor: "#E6F2FF",
    ...Platform.select({
      ios: {
        shadowColor: "#007BFF",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
      },
      android: {
        elevation: 4,
        borderBottomWidth: 2,
      },
    }),
    borderBottomWidth: 4,
  },
  optionButton: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#FFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E9EBED",
    maxWidth: "48%",
    minWidth: "40%",
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#E9EBED",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 0,
      },
      android: {
        elevation: 4,
        borderBottomWidth: 3,
      },
    }),
  },
  correctOption: {
    borderColor: "#28a745",
    backgroundColor: "#d4edda",
  },
  incorrectOption: {
    borderColor: "#dc3545",
    backgroundColor: "#f8d7da",
  },
  optionText: {
    fontSize: 18,
    color: "#303C58",
    fontFamily: fontFamily.regular,
    textAlign: "center",
    flexShrink: 1,
  },
  imageContainer: {
    width: "100%",
    alignItems: "center",
    marginVertical: moderateScale(10),
    height: moderateScale(150),
    justifyContent: "center",
  },
  image: {
    width: moderateScale(200),
    height: moderateScale(200),
    borderRadius: 8,
  },
});

export default PreviewFillBlank;
