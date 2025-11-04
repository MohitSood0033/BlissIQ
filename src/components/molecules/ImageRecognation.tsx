import React, { useEffect, useState, useRef, forwardRef, useImperativeHandle } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import Sound from "react-native-sound";
import { useSelector } from "react-redux";
import HtmlRenderer from "@components/atoms/HtmlRenderer";
import fontFamily from "@constants/fontFamily";
import { RootState } from "@redux/store";
import apiConfig from "@utils/apiConfig";
import { moderateScale } from "@utils/scaling";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const ImageRecognition = forwardRef((props, ref) => {
  const { data, id, onAnswerCorrect, isAnswerCorrect, onSetHasAnswered, onSelect } = props;
  const { imageKey, image, heading, options, correctAnswer } = data;
  const [selectedOption, setSelectedOption] = useState(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [hasExistingAnswer, setHasExistingAnswer] = useState(false);
  const { userData } = useSelector((state: RootState) => state.auth);

  const token = userData;
  const correctSoundRef = useRef(null);
  const wrongSoundRef = useRef(null);

  // Expose methods to parent via ref
  useImperativeHandle(ref, () => ({
    getSelectedAnswer: () => selectedOption,
    hasSelectedAnswer: () => selectedOption !== null, // Add this method

    validateAnswer: () => {
      const isCorrect = selectedOption === correctAnswer;
      if (isCorrect) {
        wrongSoundRef.current?.stop();
        correctSoundRef.current?.play();
        onAnswerCorrect?.();
      } else {
        correctSoundRef.current?.stop();
        wrongSoundRef.current?.play();
      }
      return isCorrect;
    },
    resetOptions: () => {
      setSelectedOption(null);
      setHasExistingAnswer(false);
      onSetHasAnswered(false);
    },
  }));

  useEffect(() => {
    Sound.setCategory("Playback");
    correctSoundRef.current = new Sound(require("../../assets/Sound/correct.mp3"), (error) => {
      if (error) console.log("Failed to load correct.mp3", error);
    });
    wrongSoundRef.current = new Sound(require("../../assets/Sound/wrong.mp3"), (error) => {
      if (error) console.log("Failed to load wrong.mp3", error);
    });

    return () => {
      correctSoundRef.current?.release();
      wrongSoundRef.current?.release();
    };
  }, []);

  useEffect(() => {
    const fetchImage = async () => {
      if (image) {
        try {
          setLoadingImage(true);
          const response = await fetch(`${BASE_URL}/get-image?imageId=${imageKey}`, {
            method: "GET",
            headers: {
              authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
          const result = await response.json();
          if (result?.dataUrl) setImageUrl(result.dataUrl);
        } catch (error) {
          console.error("Error fetching image:", error);
        } finally {
          setLoadingImage(false);
        }
      }
    };

    fetchImage();
    fetchExistingAnswer();
  }, [image, id]);

  const fetchExistingAnswer = async () => {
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

      if (result?.answer !== undefined && result.answer !== null) {
        let answer;
        // Handle different answer formats
        if (Array.isArray(result.answer)) {
          answer = result.answer[0];
        } else if (typeof result.answer === "string") {
          try {
            // Try to parse if it's a stringified array
            const parsed = JSON.parse(result.answer);
            answer = Array.isArray(parsed) ? parsed[0] : parsed;
          } catch {
            answer = result.answer;
          }
        } else {
          answer = result.answer;
        }

        // Convert to number if needed
        const numericAnswer = typeof answer === "string" ? parseInt(answer, 10) : answer;

        if (!isNaN(numericAnswer)) {
          setSelectedOption(numericAnswer);
          setHasExistingAnswer(true);
          onSetHasAnswered(true);
          // If answer exists, validate it immediately
          const isCorrect = numericAnswer === correctAnswer;
          if (isCorrect) {
            onAnswerCorrect?.();
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch answer:", err);
    }
  };

  const handleOptionPress = (index) => {
    if (hasExistingAnswer) return; // Don't allow changes if answer exists
    setSelectedOption(index);
    if (onSelect) {
      onSelect(); // Notify parent that an option was selected
    }
  };

  const filteredOptions = options.filter((option) => option.trim() !== "");

  return (
    <View style={styles.container}>
      <HtmlRenderer htmlContent={heading} />

      {loadingImage ? (
        <ActivityIndicator size="large" color="#007BFF" style={styles.imageLoader} />
      ) : (
        imageUrl && <Image source={{ uri: imageUrl }} style={styles.image} resizeMode="contain" />
      )}

      <View style={styles.optionsContainer}>
        {filteredOptions.map((item, index) => (
          <TouchableOpacity
            key={index.toString()}
            style={[
              styles.optionButton,
              selectedOption === index && styles.selectedOption,
              hasExistingAnswer && index === correctAnswer && styles.correctOption,
              isAnswerCorrect === false && selectedOption === index && styles.incorrectOption,
            ]}
            onPress={() => handleOptionPress(index)}
            disabled={hasExistingAnswer || isAnswerCorrect !== undefined}
          >
            <Text style={styles.optionText}>{item}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "#FFF",
  },
  heading: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
    textAlign: "center",
    fontFamily: fontFamily.bold,
    color: "#303C58",
  },
  image: {
    width: "100%",
    height: moderateScale(150),
    marginBottom: 8,
    borderRadius: 20,
  },
  instruction: {
    fontSize: moderateScale(16),
    color: "#777",
    marginBottom: 20,
    textAlign: "center",
  },
  optionsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 10,
  },
  optionButton: {
    width: "48%", // Two options per row with 4% space between
    marginBottom: 12,
    borderColor: "#E9EBED",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1,
    backgroundColor: "#FFF",
    ...Platform.select({
      ios: {
        shadowColor: "#E9EBED",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 1,
        shadowRadius: 0,
      },
      android: {
        shadowColor: "#E9EBED",
        elevation: 4,
        borderBottomWidth: 3,
      },
    }),
  },
  optionText: {
    fontSize: 16, // Slightly smaller font for better fit
    fontWeight: "600",
    color: "#303C58",
    textAlign: "center",
    fontFamily: fontFamily.regular,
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
  },
  correctOption: {
    borderColor: "#7DC665",
    backgroundColor: "#F1F8EF",
    shadowColor: "#7DC665",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  incorrectOption: {
    borderColor: "#EA5953",
    backgroundColor: "#FDEBEA",
    shadowColor: "#EA5953",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
    elevation: 1,
  },
  imageLoader: {
    marginBottom: 16,
  },
});

export default ImageRecognition;
