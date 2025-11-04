import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TextStyle,
  Text,
  Image,
  ActivityIndicator,
  FlatList,
} from "react-native";
import Sound from "react-native-sound";
import Checked from "@assets/Svg/Checked";
import Uncheck from "@assets/Svg/Uncheck";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { useSelector } from "react-redux";
import RenderHtml from "react-native-render-html";
import { RootState } from "@redux/store";
import TTSSpeaker from "./TTSSpeaker";
import { UnistylesRuntime } from "react-native-unistyles";
import LanguageToggle from "@components/atoms/LanguageToggle";
import ListenButton from "@components/atoms/ListenButton";
import { useFocusEffect } from "@react-navigation/native";
import Rive from "rive-react-native";
import apiConfig from "@utils/apiConfig";

// Get screen dimensions
const { width, height } = UnistylesRuntime.screen;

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

const QuizComponent = React.forwardRef(
  (props, ref, isActive, shouldStop, onStartSpeaking, onStopSpeaking) => {
    const { id, data, onCorrectAnswer, isAnswerCorrect, onSetHasAnswered, onSelect } = props;
    const { text, type, options: initialOptions, imageData, correctAnswer = [] } = data;
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [answeredOptions, setAnsweredOptions] = useState({});
    const [options, setOptions] = useState(initialOptions);
    const correctAnswers = correctAnswer.map((ans) => ans.value);
    const [loadingImage, setLoadingImage] = useState(false);
    const [imageUrl, setImageUrl] = useState(imageData?.image || null);
    const { userData } = useSelector((state: RootState) => state.auth);
    const [areOptionsDisabled, setAreOptionsDisabled] = useState(false);
    const [language, setLanguage] = useState("en");
    const [prevId, setPrevId] = useState(id);
    const BASE_URL = `${apiConfig.BASE_URL}/api`;
    const [detectedLanguage, setDetectedLanguage] = useState("en");
    const token = userData;
    const [isSpeaking, setIsSpeaking] = useState(false);
    const ttsSpeakerRef = useRef(null);
    // Determine if any option has an image
    const hasOptionImages = options.some((option) => option?.imageUrl || option?.imageKey);
    // console.log("data", data);
    useFocusEffect(
      React.useCallback(() => {
        return () => {
          // This runs when the screen is unfocused (navigated away from)
          if (ttsSpeakerRef.current) {
            ttsSpeakerRef.current.stop();
          }
        };
      }, []),
    );
    // Base font style with Poppins font family

    const baseFontStyle: TextStyle = {
      fontFamily: fontFamily.regular,
      includeFontPadding: false,
      textAlignVertical: "center" as const,
    };

    // HTML styles with Poppins font family
    const htmlStyles = StyleSheet.create({
      qlSizeSmall: {
        ...baseFontStyle,
        fontSize: moderateScale(14),
        lineHeight: moderateScale(18),
        paddingVertical: moderateScale(2),
      },
      qlSizeNormal: {
        ...baseFontStyle,
        fontSize: moderateScale(16),
        lineHeight: moderateScale(20),
        fontFamily: fontFamily.regular,
      },
      qlSizeLarge: {
        ...baseFontStyle,
        fontSize: moderateScale(18),
        lineHeight: moderateScale(24),
        fontFamily: fontFamily.bold,
      },
      qlSizeHuge: {
        ...baseFontStyle,
        fontSize: moderateScale(22),
        lineHeight: moderateScale(28),
      },
      qlAlignCenter: {
        textAlign: "center",
        lineHeight: undefined,
      },
      qlAlignRight: {
        textAlign: "right",
        lineHeight: undefined,
      },
    });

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
      "ql-size-small": htmlStyles.qlSizeSmall,
      "ql-size-normal": htmlStyles.qlSizeNormal,
      "ql-size-large": htmlStyles.qlSizeLarge,
      "ql-size-huge": htmlStyles.qlSizeHuge,
      "ql-align-center": htmlStyles.qlAlignCenter,
      "ql-align-right": htmlStyles.qlAlignRight,
    };

    useEffect(() => {
      const initializeContent = async () => {
        if (text) {
          const detectedLang = await detectLanguage(text);
          setLanguage(detectedLang); // Set the detected language
        }
      };
      initializeContent();
    }, [text, userData]);

    const detectLanguage = async (textContent: string) => {
      console.log("Input text:", textContent, "Token:", token);

      try {
        // ✅ 1. Check for token before making API call
        if (!userData) {
          console.warn("No token found, skipping API call.");
          return "en"; // fallback
        }

        // ✅ 2. Extract plain text from HTML
        const plainText = textContent.replace(/<[^>]*>/g, "").trim();
        if (!plainText) {
          console.warn("No text provided for detection, defaulting to 'en'");
          return "en";
        }

        // ✅ 3. Call API with token
        const response = await fetch("https://blisiq.com/api/get-text-language", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${userData}`, // lowercase is safer
          },
          body: JSON.stringify({
            text: plainText.substring(0, 1000), // limit to 1000 chars
          }),
        });

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        // ✅ 4. Parse response
        const data = await response.json();
        console.log("Detected language:", data);

        if (data.languageCode) {
          setDetectedLanguage(data.languageCode);
          return data.languageCode;
        }
      } catch (error) {
        console.error("Error detecting language:", error);
      }

      // ✅ 5. Always return a fallback
      return "en";
    };

    useImperativeHandle(ref, () => ({
      getSelectedOptions: () => selectedOptions,
      validateAnswer: () => {
        // Normalize all values to strings for comparison
        const userAnswers = selectedOptions.map(String);
        const normalizedCorrectAnswers = correctAnswers.map((ans) => String(ans));

        const isCorrect =
          type === "single"
            ? normalizedCorrectAnswers.includes(userAnswers[0])
            : userAnswers.length === normalizedCorrectAnswers.length &&
              userAnswers.every((id) => normalizedCorrectAnswers.includes(id)) &&
              normalizedCorrectAnswers.every((id) => userAnswers.includes(id));

        // Update UI state immediately
        const updatedState = {};
        selectedOptions.forEach((optionId) => {
          updatedState[optionId] = isCorrect ? "correct" : "wrong";
        });

        // Batch these updates together
        setTimeout(() => {
          setAnsweredOptions(updatedState);
          setAreOptionsDisabled(true);
          playSound(isCorrect);
        }, 0);

        return isCorrect;
      },
      resetOptions: () => {
        setSelectedOptions([]);
        setAnsweredOptions({});
        setAreOptionsDisabled(false);
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
      },
      hasSelectedAnswer: () => selectedOptions.length > 0,
      stopTTS: () => {
        if (isSpeaking) {
          ttsSpeakerRef.current?.stop();
          setIsSpeaking(false);
        }
      },
    }));

    useEffect(() => {
      if (shouldStop && isSpeaking) {
        ttsSpeakerRef.current?.stop();
        setIsSpeaking(false);
      }
    }, [shouldStop, isSpeaking]);

    useEffect(() => {
      if (id !== prevId) {
        // Reset all state related to the previous question
        setSelectedOptions([]);
        setAnsweredOptions({});
        setAreOptionsDisabled(false);
        setImageUrl(null);
        setOptions(initialOptions);
        setPrevId(id);

        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
      }
    }, [id, prevId, initialOptions]);

    useEffect(() => {
      // Reset when isAnswerCorrect is explicitly set to undefined (like when retaking)
      if (isAnswerCorrect === undefined) {
        setSelectedOptions([]);
        setAnsweredOptions({});
        setAreOptionsDisabled(false);
        if (ttsSpeakerRef.current) {
          ttsSpeakerRef.current.stop();
        }
        setIsSpeaking(false);
      }
    }, [isAnswerCorrect]);

    useEffect(() => {
      const fetchImagesForOptions = async () => {
        const updatedOptions = await Promise.all(
          initialOptions.map(async (option) => {
            if (option.imageKey) {
              try {
                const response = await fetch(`${BASE_URL}/get-image?imageId=${option.imageKey}`, {
                  method: "GET",
                  headers: {
                    authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                });

                const result = await response.json();
                if (result?.dataUrl) {
                  return { ...option, imageUrl: result.dataUrl };
                }
              } catch (error) {
                console.error(`Error fetching image for option ${option.id}:`, error);
              }
            }
            return option;
          }),
        );
        setOptions(updatedOptions);
      };

      const fetchMainImage = async () => {
        if (imageData?.image) {
          try {
            setLoadingImage(true);
            const response = await fetch(`${BASE_URL}/get-image?imageId=${id}`, {
              method: "GET",
              headers: {
                authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            });

            const result = await response.json();
            if (result?.dataUrl) {
              setImageUrl(result.dataUrl);
            }
          } catch (error) {
            console.error("Error fetching main image:", error);
          } finally {
            setLoadingImage(false);
          }
        } else {
          // If no image data, ensure loading is false
          setLoadingImage(false);
        }
      };

      const fetchAnswer = async () => {
        try {
          const response = await fetch(`${BASE_URL}/get-answer?key=${id}`, {
            method: "GET",
            headers: {
              authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          const result = await response.json();
          console.log("Fetched answer result:", result);

          if (result?.answer) {
            let submittedAnswers = [];

            // Handle stringified array format like "[1]"
            if (
              typeof result.answer === "string" &&
              result.answer.startsWith("[") &&
              result.answer.endsWith("]")
            ) {
              try {
                submittedAnswers = JSON.parse(result.answer);
                if (!Array.isArray(submittedAnswers)) {
                  submittedAnswers = [result.answer]; // Fallback if parsing fails
                }
              } catch (e) {
                console.error("Failed to parse answer array:", e);
                submittedAnswers = [result.answer]; // Fallback to treating as single value
              }
            }
            // Handle single value like "1"
            else if (typeof result.answer === "string") {
              submittedAnswers = [result.answer];
            }
            // Handle already parsed array
            else if (Array.isArray(result.answer)) {
              submittedAnswers = result.answer;
            }
            // Handle other cases
            else {
              submittedAnswers = [String(result.answer)];
            }

            // Convert all to strings for consistent comparison
            submittedAnswers = submittedAnswers.map(String);
            // console.log("Processed answers:", submittedAnswers);

            setSelectedOptions(submittedAnswers);

            // Mark answers as correct/wrong
            const validatedState = {};
            const normalizedCorrectAnswers = correctAnswers.map((ans) => String(ans));

            submittedAnswers.forEach((answer) => {
              validatedState[answer] = normalizedCorrectAnswers.includes(answer)
                ? "correct"
                : "wrong";
            });

            setAnsweredOptions(validatedState);
            onSetHasAnswered(true);
            setAreOptionsDisabled(true);

            // Verify if all answers are correct
            const allCorrect = submittedAnswers.every((answer) =>
              normalizedCorrectAnswers.includes(answer),
            );
            onCorrectAnswer(allCorrect);
          } else {
            onSetHasAnswered(false);
            setAreOptionsDisabled(false);
          }
        } catch (err) {
          console.error("Failed to fetch answer:", err);
          onSetHasAnswered(false);
          setAreOptionsDisabled(false);
        }
      };

      fetchImagesForOptions();
      fetchMainImage();
      fetchAnswer();
    }, [initialOptions, imageData?.image, id, token]);

    const playSound = (isCorrect) => {
      if (isCorrect) {
        correctSound.stop(() => correctSound.play());
      } else {
        wrongSound.stop(() => wrongSound.play());
      }
    };
    const handleOptionPress = (optionId) => {
      if (type === "single") {
        setSelectedOptions([optionId]);
      } else {
        setSelectedOptions((prev) =>
          prev.includes(optionId) ? prev.filter((id) => id !== optionId) : [...prev, optionId],
        );
      }

      // Notify parent component that an option has been selected
      if (onSelect) {
        onSelect();
      }
    };
    const cleanHtml = (html: string): string => {
      return html
        .replace(/color:\s*windowtext;/gi, "color: #000000;") // Replace windowtext with black
        .replace(/color:\s*windowtext/gi, "color: #000000"); // Handle without semicolon
    };
    // const stripHtml = (html: string): string => {
    //   return html
    //     .replace(/<[^>]+>/g, "")
    //     .replace(/&nbsp;/g, " ")
    //     .trim();
    // };

    const stripHtml = (html: string): string => {
      return html
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .replace(/&nbsp;/g, " ")
        .trim();
    };

    const handleSpeakerPress = () => {
      if (isSpeaking) {
        ttsSpeakerRef.current?.stop();
        setIsSpeaking(false);
        onStopSpeaking && onStopSpeaking();
      } else {
        const cleanText = stripHtml(text);
        ttsSpeakerRef.current?.speak(cleanText);
        setIsSpeaking(true);
        onStartSpeaking && onStartSpeaking();
      }
    };

    const renderOptionItem = ({ item: option }) => {
      const isSelected = selectedOptions.includes(option.id);
      const status = answeredOptions[option.id];

      // Additional check for correct answers
      const isActuallyCorrect = correctAnswers.some(
        (correct) => String(correct) === String(option.id),
      );

      // Determine final display state
      const displayState =
        status === "correct" || (isSelected && isActuallyCorrect && areOptionsDisabled)
          ? "correct"
          : status === "wrong"
            ? "wrong"
            : undefined;

      return (
        <TTSSpeaker
          key={option.id}
          text={option.text || option.altText || "Option"}
          token={token}
          autoSpeak={false}
          speakOnPress={false}
          onPress={() => handleOptionPress(option.id)}
          disabled={displayState !== undefined || areOptionsDisabled}
          style={[
            hasOptionImages ? styles.gridOption : styles.listOption,
            isSelected && !displayState && styles.selectedOption,
            displayState === "correct" && styles.correctOption,
            displayState === "wrong" && styles.wrongOption,
          ]}
        >
          {option.imageUrl ? (
            <>
              <Image
                source={{ uri: option.imageUrl }}
                style={styles.optionImage}
                resizeMode="contain"
              />
              <Text style={styles.optionText} numberOfLines={2}>
                {option.text}
              </Text>
            </>
          ) : (
            <>
              {type === "multiple" &&
                (isSelected ? (
                  <Checked
                    fill={
                      displayState === "correct"
                        ? "#28A745"
                        : displayState === "wrong"
                          ? "#DC3545"
                          : "#3A86FF"
                    }
                  />
                ) : (
                  <Uncheck fill={"#E9EBED"} />
                ))}
              <Text style={styles.optionText}>{option.text}</Text>
            </>
          )}
        </TTSSpeaker>
      );
    };

    return (
      <View style={styles.container}>
        <Text
          style={{
            fontFamily: fontFamily.bold,
            fontSize: moderateScale(18),
            color: "#3B86FE",
            // marginVertical: 8,
            alignSelf: "flex-start",
          }}
        >
          {type === "multiple" ? "Multiple Choice Question" : "Single Choice Question"}
        </Text>
        <View style={{ alignSelf: "flex-end", flexDirection: "row", gap: 4, marginTop: 16 }}>
          <LanguageToggle
            selected={language}
            onSelect={setLanguage}
            detectedLanguage={detectedLanguage}
          />
          <ListenButton isSpeaking={isSpeaking} onPress={handleSpeakerPress} />
        </View>
        <TTSSpeaker
          text={stripHtml(text)}
          language={language}
          token={token}
          ref={ttsSpeakerRef}
          autoSpeak={false}
          speakOnPress={false}
          onStartSpeaking={() => {
            console.log("TTSSpeaker - START speaking callback");
            setIsSpeaking(true);
            onStartSpeaking && onStartSpeaking();
          }}
          onStopSpeaking={() => {
            console.log("TTSSpeaker - STOP speaking callback");
            setIsSpeaking(false);
            onStopSpeaking && onStopSpeaking();
          }}
          style={{ width: "100%" }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", alignContent: "center" }}>
            <View style={{ flex: 1, paddingLeft: 8 }}>
              <RenderHtml
                contentWidth={width * 0.98 - 100} // subtract Rive width
                source={{ html: cleanHtml(text || "") }} // Use cleaned HTML
                tagsStyles={tagsStyles}
                classesStyles={classesStyles}
                enableExperimentalPercentWidth={true}
                baseStyle={{
                  fontFamily: fontFamily.regular,
                  fontSize: moderateScale(14),
                  lineHeight: moderateScale(22),
                  color: "#333",
                  marginBottom: imageData?.image ? moderateScale(16) : 0,
                }}
                systemFonts={[fontFamily.regular, fontFamily.bold]}
              />
            </View>
          </View>
        </TTSSpeaker>

        {loadingImage ? (
          <ActivityIndicator size="large" color="#007BFF" style={styles.imageLoader} />
        ) : imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="contain" />
        ) : (
          <View style={styles.emptyImagePlaceholder} />
        )}

        {hasOptionImages ? (
          <FlatList
            data={options}
            renderItem={renderOptionItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.gridContainer}
            contentContainerStyle={styles.gridOptionsContainer}
          />
        ) : (
          <View style={styles.listOptionsContainer}>
            {options.map((option) => renderOptionItem({ item: option }))}
          </View>
        )}
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: moderateScale(12),
  },
  selectedOption: {
    borderColor: "#609DFF",
    backgroundColor: "#E9F1FF",
    borderBottomWidth: moderateScale(4),
    borderBottomColor: "#609DFF",
  },
  imageLoader: {
    marginBottom: moderateScale(16),
    height: verticalScale(144),
  },
  image: {
    width: "100%",
    height: verticalScale(144),

    borderRadius: moderateScale(10),
  },
  emptyImagePlaceholder: {
    height: verticalScale(16),
    marginBottom: moderateScale(16),
  },
  gridContainer: {
    justifyContent: "space-between",
  },
  gridOptionsContainer: {
    paddingBottom: moderateScale(20),
  },
  listOptionsContainer: {
    width: "100%",
    marginTop: moderateScale(8),
    paddingBottom: moderateScale(40),
  },
  gridOption: {
    width: "48%",
    minHeight: moderateScale(120),
    padding: moderateScale(8),
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: moderateScale(8),
    borderRadius: moderateScale(16),
    borderWidth: moderateScale(2),
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    marginVertical: moderateScale(6),
    borderBottomWidth: moderateScale(4),
    borderBottomColor: "#9C7BF7",
  },
  listOption: {
    width: "100%",
    // minHeight: moderateScale(48),
    padding: moderateScale(12),
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(8),
    borderRadius: moderateScale(16),
    borderWidth: moderateScale(2),
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    marginVertical: moderateScale(6),
    alignSelf: "stretch",
    borderBottomWidth: moderateScale(4),
    // borderBottomColor: "#9C7BF7",
  },
  optionImage: {
    width: "100%",
    height: moderateScale(80),
    borderRadius: moderateScale(12),
  },
  correctOption: {
    borderColor: "#7DC665",
    backgroundColor: "#F1F8EF",
  },
  wrongOption: {
    borderColor: "#EA5953",
    backgroundColor: "#FDEBEA",
  },
  optionText: {
    fontSize: moderateScale(14),
    flex: 1,
    fontFamily: fontFamily.medium,
    color: "#303C58",
    // marginTop: moderateScale(4),
  },
});

export default QuizComponent;
