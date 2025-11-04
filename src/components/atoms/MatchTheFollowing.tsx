import React, { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from "react-native";
import Sound from "react-native-sound";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import SmartTextRenderer from "./SmartTextRendrer";
import TTSSpeaker from "@components/molecules/TTSSpeaker";
import { useFocusEffect } from "@react-navigation/native";
import axios from "axios";
import FastImage from "react-native-fast-image";
import apiConfig from "@utils/apiConfig";
import RenderHtml from "react-native-render-html";
import LanguageToggle from "@components/atoms/LanguageToggle";
import ListenButton from "@components/atoms/ListenButton";

// Image cache object
const imageCache = {};

export default function MatchSoundToImage({ data, onAllCorrect, allData, questionId, courseId }) {
  const [selected, setSelected] = useState({});
  const [matches, setMatches] = useState([]);
  const [wrongSelection, setWrongSelection] = useState(null);
  const [isSelectionDisabled, setIsSelectionDisabled] = useState(false);
  const [shuffledImages, setShuffledImages] = useState([]);
  const [imageUrls, setImageUrls] = useState({});
  const [loadingStates, setLoadingStates] = useState({});
  const [loadingAnswer, setLoadingAnswer] = useState(false);
  const [imageErrors, setImageErrors] = useState({});
  const [animationValues, setAnimationValues] = useState({});
  const [language, setLanguage] = useState("en");
  const [detectedLanguage, setDetectedLanguage] = useState("en");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const ttsSpeakerRef = useRef(null);
  const soundRefs = useRef([]);
  const isMounted = useRef(true);
  const fetchedImages = useRef(new Set());
  const hasSubmitted = useRef(false);
  const isSubmitting = useRef(false);

  const BASE_URL = `${apiConfig.BASE_URL}/api`;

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

  // Initialize animations for each item
  const initializeAnimations = useCallback(() => {
    const maxItems = Math.max(data.sounds?.length || 0, shuffledImages?.length || 0);
    const newAnimationValues = {};

    for (let i = 0; i < maxItems; i++) {
      newAnimationValues[`sound-${i}`] = new Animated.Value(0);
      newAnimationValues[`image-${i}`] = new Animated.Value(0);
    }

    setAnimationValues(newAnimationValues);
  }, [data.sounds, shuffledImages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
      if (ttsSpeakerRef.current) {
        ttsSpeakerRef.current.stop();
      }
      soundRefs.current.forEach((ref) => ref?.stop());
    };
  }, []);

  // Initialize animations when component mounts
  useEffect(() => {
    initializeAnimations();
  }, [initializeAnimations]);

  // Detect language for the heading
  useEffect(() => {
    const initializeContent = async () => {
      if (allData?.heading) {
        const detectedLang = await detectLanguage(allData.heading);
        setLanguage(detectedLang);
        setDetectedLanguage(detectedLang);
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
        return data.languageCode;
      }
    } catch (error) {
      console.error("Error detecting language:", error);
    }

    return "en";
  };

  // Handle all correct matches with submission control
  useEffect(() => {
    if (data.sounds?.length > 0 && matches.length === data.sounds.length) {
      const allCorrect = matches.every((match) => match.correct);
      if (allCorrect && !hasSubmitted.current) {
        submitQuizCompletion();
      }
    }
  }, [matches]);

  const submitQuizCompletion = useCallback(async () => {
    if (hasSubmitted.current || isSubmitting.current) return;

    isSubmitting.current = true;
    hasSubmitted.current = true;

    try {
      const payload = {
        quizId: questionId,
        courseId: courseId,
        quizType: "MatchColumn",
        answer: "completed",
      };

      const response = await axios.post(`${BASE_URL}/quiz-completed`, payload, {
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (isMounted.current) {
        onAllCorrect?.();
      }
    } catch (error) {
      if (error.response?.status === 409) {
        // Silently handle 409 (already completed) errors
        if (isMounted.current) {
          onAllCorrect?.();
        }
      } else {
        console.error("Failed to submit quiz completion:", error);
        if (isMounted.current) {
          hasSubmitted.current = false;
        }
      }
    } finally {
      isSubmitting.current = false;
    }
  }, [questionId, courseId, token, onAllCorrect]);

  // Animation for correct matches
  const animateCorrectMatch = useCallback(
    (soundIndex, imageIndex) => {
      const soundAnim = animationValues[`sound-${soundIndex}`];
      const imageAnim = animationValues[`image-${imageIndex}`];

      if (!soundAnim || !imageAnim) return;

      // Reset animations
      soundAnim.setValue(0);
      imageAnim.setValue(0);

      // Create dance animation sequence
      const danceAnimation = Animated.sequence([
        Animated.parallel([
          Animated.timing(soundAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
          Animated.timing(imageAnim, {
            toValue: 1,
            duration: 300,
            easing: Easing.linear,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.spring(soundAnim, {
            toValue: 0,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
          }),
          Animated.spring(imageAnim, {
            toValue: 0,
            friction: 3,
            tension: 40,
            useNativeDriver: true,
          }),
        ]),
      ]);

      // Repeat the dance animation 3 times
      Animated.loop(danceAnimation, { iterations: 3 }).start();
    },
    [animationValues],
  );

  // Optimized fetchImage function
  const fetchImage = useCallback(async (imageKey) => {
    if (!imageKey || fetchedImages.current.has(imageKey)) return;

    try {
      fetchedImages.current.add(imageKey);
      if (isMounted.current) {
        setLoadingStates((prev) => ({ ...prev, [imageKey]: true }));
      }

      if (imageCache[imageKey]) {
        if (isMounted.current) {
          setImageUrls((prev) => ({
            ...prev,
            [imageKey]: imageCache[imageKey],
          }));
        }
        return;
      }

      const response = await fetch(`${BASE_URL}/get-image?imageId=${imageKey}`, {
        method: "GET",
        headers: {
          authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const result = await response.json();
      console.log("images==>", result?.dataUrl);

      if (result?.dataUrl) {
        const imageUri = result.dataUrl;
        imageCache[imageKey] = imageUri;

        if (isMounted.current) {
          setImageUrls((prev) => ({
            ...prev,
            [imageKey]: imageUri,
          }));
        }
      } else {
        if (isMounted.current) {
          setImageErrors((prev) => ({ ...prev, [imageKey]: true }));
        }
      }
    } catch (error) {
      console.error("Error fetching image:", error);
      if (isMounted.current) {
        setImageErrors((prev) => ({ ...prev, [imageKey]: true }));
      }
    } finally {
      if (isMounted.current) {
        setLoadingStates((prev) => ({ ...prev, [imageKey]: false }));
      }
    }
  }, []);

  // Initial setup
  useEffect(() => {
    isMounted.current = true;
    soundRefs.current = data.sounds?.map(() => React.createRef()) || [];

    if (shuffledImages.length === 0 && data.images?.length > 0) {
      const shuffled = [...data.images].sort(() => Math.random() - 0.5);
      setShuffledImages(shuffled);

      shuffled.forEach((image) => {
        if (image.imageKey && !fetchedImages.current.has(image.imageKey)) {
          FastImage.preload([{ uri: `${BASE_URL}/get-image?imageId=${image.imageKey}` }]);
          fetchImage(image.imageKey);
        }
      });
    }

    fetchAnswer();

    return () => {
      isMounted.current = false;
    };
  }, [data.images]);

  const fetchAnswer = async () => {
    try {
      if (!isMounted.current) return;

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

      if (answer && isMounted.current) {
        const cleanedAnswer = answer.replace(/^"|"$/g, "").trim().toLowerCase();

        if (cleanedAnswer === "completed") {
          const allMatches =
            data.sounds?.map((sound, soundIndex) => {
              const imageIndex = shuffledImages.findIndex(
                (image) => image.label?.trim().toLowerCase() === sound.label?.trim().toLowerCase(),
              );
              return { sound: soundIndex, image: imageIndex, correct: true };
            }) || [];
          setMatches(allMatches);
        } else {
          const soundIndex = data.sounds?.findIndex(
            (sound) => sound.label?.trim().toLowerCase() === cleanedAnswer,
          );

          if (soundIndex !== -1) {
            const imageIndex = shuffledImages.findIndex(
              (image) => image.label?.trim().toLowerCase() === cleanedAnswer,
            );

            if (imageIndex !== -1) {
              setMatches((prevMatches) => [
                ...prevMatches,
                { sound: soundIndex, image: imageIndex, correct: true },
              ]);
            }
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch answer:", err);
    } finally {
      if (isMounted.current) {
        setLoadingAnswer(false);
      }
    }
  };

  // Sound management
  const [sounds, setSounds] = useState({ correct: null, wrong: null });
  useEffect(() => {
    Sound.setCategory("Playback");

    const correctSound = new Sound(require("../../assets/Sound/correct.mp3"), (error) => {
      if (error) console.log("Failed to load correct.mp3", error);
    });

    const wrongSound = new Sound(require("../../assets/Sound/wrong.mp3"), (error) => {
      if (error) console.log("Failed to load wrong.mp3", error);
    });

    setSounds({ correct: correctSound, wrong: wrongSound });

    return () => {
      correctSound?.release();
      wrongSound?.release();
    };
  }, []);

  const playSound = (isCorrect) => {
    const sound = isCorrect ? sounds.correct : sounds.wrong;
    sound?.play((success) => {
      if (!success) console.log("Sound playback failed");
    });
  };

  const handleSelect = (index, type) => {
    if (type === "image" && wrongSelection !== null) {
      const newSelection = { ...selected, image: index };
      const isCorrect =
        data.sounds[newSelection.sound]?.label === shuffledImages[newSelection.image]?.label;

      if (isCorrect) {
        setMatches((prevMatches) => [
          ...prevMatches,
          { sound: newSelection.sound, image: newSelection.image, correct: true },
        ]);
        playSound(true);
        setWrongSelection(null);
        setIsSelectionDisabled(false);
        setSelected({});
        // animateCorrectMatch(newSelection.sound, newSelection.image);
      } else {
        playSound(false);
        setWrongSelection(newSelection.sound);
      }
      return;
    }

    if (isSelectionDisabled && type === "image") return;

    setSelected((prev) => {
      const newSelection = { ...prev, [type]: index };

      if (newSelection.sound !== undefined && newSelection.image !== undefined) {
        const isCorrect =
          data.sounds[newSelection.sound]?.label === shuffledImages[newSelection.image]?.label;

        if (isCorrect) {
          setMatches((prevMatches) => [
            ...prevMatches,
            { sound: newSelection.sound, image: newSelection.image, correct: true },
          ]);
          playSound(true);
          setWrongSelection(null);
          setIsSelectionDisabled(false);
          // animateCorrectMatch(newSelection.sound, newSelection.image);
          return {};
        } else {
          playSound(false);
          setWrongSelection(newSelection.sound);
          return { sound: newSelection.sound };
        }
      }
      return newSelection;
    });
  };

  const stripHtml = (html) => {
    return html
      ?.replace(/<[^>]+>/g, " ")
      ?.replace(/\s+/g, " ")
      ?.replace(/&nbsp;/g, " ")
      ?.trim();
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

  const maxItems = Math.max(data.sounds?.length || 0, shuffledImages?.length || 0);

  if (loadingAnswer) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4FAAFD" />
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
        Match Sound to Picture
      </Text>

      {/* Language Toggle and Listen Button */}
      <View style={styles.languageContainer}>
        <LanguageToggle
          selected={language}
          onSelect={setLanguage}
          detectedLanguage={detectedLanguage}
        />
        <ListenButton isSpeaking={isSpeaking} onPress={handleSpeakerPress} />
      </View>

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

      <View style={styles.matchSection}>
        {/* Column 1 - Sounds */}
        <View style={styles.column}>
          {Array.from({ length: maxItems }).map((_, index) => {
            if (index >= (data.sounds?.length || 0)) {
              return <View key={`empty-sound-${index}`} style={styles.emptyBox} />;
            }

            const sound = data.sounds[index];
            const matchedItem = matches.find((match) => match.sound === index);
            const isCorrectMatch = matchedItem?.correct;
            const animValue = animationValues[`sound-${index}`] || new Animated.Value(0);

            const danceAnimation = {
              transform: [
                {
                  translateY: animValue.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, -10, 0],
                  }),
                },
                {
                  rotate: animValue.interpolate({
                    inputRange: [0, 0.25, 0.5, 0.75, 1],
                    outputRange: ["0deg", "5deg", "0deg", "-5deg", "0deg"],
                  }),
                },
              ],
            };

            return (
              <Animated.View key={`sound-animated-${index}`} style={danceAnimation}>
                <TTSSpeaker
                  ref={(el) => (soundRefs.current[index] = el)}
                  text={sound.label}
                  language={language}
                  token={token}
                  style={[
                    styles.soundBox,
                    selected.sound === index && styles.selectedBox,
                    isCorrectMatch && styles.correctBox,
                    wrongSelection === index && styles.wrongBox,
                  ]}
                  autoSpeak={false}
                  speakOnPress={true}
                  disabled={!!matchedItem}
                  ttsOptions={{
                    rate: 0.4,
                  }}
                  onPress={() => handleSelect(index, "sound")}
                >
                  <VolumeHigh color="#3A86FF" />
                </TTSSpeaker>
              </Animated.View>
            );
          })}
        </View>

        {/* Column 2 - Images */}
        <View style={styles.column}>
          {Array.from({ length: maxItems }).map((_, index) => {
            if (index >= (shuffledImages?.length || 0)) {
              return <View key={`empty-image-${index}`} style={styles.emptyBox} />;
            }

            const image = shuffledImages[index];
            const matchedItem = matches.find((match) => match.image === index);
            const isCorrectMatch = matchedItem?.correct;
            const imageUrl = imageUrls[image.imageKey];
            const isLoading = loadingStates[image.imageKey];
            const hasError = imageErrors[image.imageKey];
            const animValue = animationValues[`image-${index}`] || new Animated.Value(0);

            const danceAnimation = {
              transform: [
                {
                  translateY: animValue.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, -10, 0],
                  }),
                },
                {
                  rotate: animValue.interpolate({
                    inputRange: [0, 0.25, 0.5, 0.75, 1],
                    outputRange: ["0deg", "5deg", "0deg", "-5deg", "0deg"],
                  }),
                },
              ],
            };

            return (
              <Animated.View key={`image-animated-${index}`} style={danceAnimation}>
                <TouchableOpacity
                  style={[
                    styles.imageBox,
                    selected.image === index && styles.selectedBox,
                    isCorrectMatch && styles.correctBox,
                  ]}
                  onPress={() => handleSelect(index, "image")}
                  disabled={!!matchedItem || isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color="#4FAAFD" />
                  ) : hasError ? (
                    <Text style={styles.errorText}>Image not available</Text>
                  ) : imageUrl ? (
                    <FastImage
                      source={{ uri: imageUrl }}
                      style={styles.image}
                      resizeMode={FastImage.resizeMode.contain}
                      onError={() =>
                        setImageErrors((prev) => ({ ...prev, [image.imageKey]: true }))
                      }
                    />
                  ) : (
                    <Text style={styles.text}>{image.label}</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: moderateScale(16),
    fontWeight: "400",
    fontFamily: fontFamily.regular,
    color: "#303C58",
  },
  errorText: {
    fontSize: moderateScale(14),
    color: "#FF6B6B",
    textAlign: "center",
  },
  container: {
    flex: 1,
    padding: moderateScale(20),
    bottom: moderateScale(10),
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
  title: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    textAlign: "center",
    color: "#303C58",
    fontFamily: fontFamily.bold,
  },
  matchSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    flex: 1,
  },
  column: {
    width: "48%",
  },
  emptyBox: {
    height: moderateScale(100),
    marginVertical: moderateScale(8),
  },
  soundBox: {
    height: moderateScale(100),
    marginVertical: moderateScale(8),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(16),
    borderWidth: 2,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    elevation: 1,
    borderBottomWidth: 4,
  },
  imageBox: {
    height: moderateScale(100),
    marginVertical: moderateScale(8),
    justifyContent: "center",
    alignItems: "center",
    borderRadius: moderateScale(16),
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  image: {
    width: "90%",
    height: "90%",
  },
  selectedBox: {
    borderColor: "#4FAAFD",
    backgroundColor: "#F2F7FF",
    shadowColor: "#4FAAFD",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  correctBox: {
    borderColor: "#7DC665",
    backgroundColor: "#D7F5C2",
    shadowColor: "#7DC665",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  wrongBox: {
    borderColor: "#FF6B6B",
    backgroundColor: "#FFF5F5",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
