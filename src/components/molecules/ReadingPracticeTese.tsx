import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Animated,
  ScrollView,
} from "react-native";
import Voice from "@react-native-voice/voice";
import Tts from "react-native-tts";
import fontFamily from "@constants/fontFamily";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import { BorderlessButton } from "react-native-gesture-handler";
import { moderateScale } from "@utils/scaling";

const normalizeText = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/[^a-z0-9\s]/g, "") // Remove all non-alphanumeric characters except spaces
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .trim();

// Function to extract only the English text (ignoring Hindi in parentheses)
const extractEnglishText = (fullText) => {
  return fullText.replace(/\([^)]*\)/g, "").trim();
};

const compareTextIgnoringPunctuation = (spoken, expected) => {
  const normalizedSpoken = normalizeText(spoken);
  const normalizedExpected = normalizeText(expected);
  return normalizedSpoken === normalizedExpected;
};

const ReadingPracticeTest = ({ text, onAllCorrect, data }) => {
  // Extract only the English part
  const englishText = extractEnglishText(text);
  const wordsArray = englishText.match(/[\w']+|[.,!?;]/g) || [];

  const [spokenWords, setSpokenWords] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [progress] = useState(new Animated.Value(0));
  const [spokenSentence, setSpokenSentence] = useState("");
  const [feedback, setFeedback] = useState<string[]>(new Array(wordsArray.length).fill(""));

  useEffect(() => {
    Voice.onSpeechResults = (event) => {
      if (!event.value || event.value.length === 0) return;

      const recognizedText = event.value[0];
      setSpokenSentence(recognizedText);

      // Check if the spoken text matches (ignoring punctuation and spacing)
      if (compareTextIgnoringPunctuation(recognizedText, englishText)) {
        onAllCorrect?.();
      }

      // For word-by-word comparison display
      const recognizedWords = recognizedText.toLowerCase().match(/[\w']+|[.,!?;]/g) || [];
      const expectedWords = englishText.toLowerCase().match(/[\w']+|[.,!?;]/g) || [];

      setSpokenWords(recognizedWords);
      const feedback = expectedWords.map((word, index) => {
        return recognizedWords[index]?.toLowerCase() === word.toLowerCase();
      });
      setFeedback(feedback);
    };

    Voice.onSpeechEnd = () => {
      setIsListening(false);
    };

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [englishText]);

  const stopListening = async () => {
    setIsListening(false);
    try {
      await Voice.stop();
    } catch (error) {
      console.error(error);
    }
  };

  const requestMicrophonePermission = async () => {
    if (Platform.OS === "android") {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: "Microphone Permission",
          message: "App needs access to your microphone to recognize speech",
          buttonPositive: "OK",
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const startListening = async () => {
    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      console.warn("Microphone permission denied!");
      return;
    }

    try {
      setIsListening(true);
      await Voice.start("en-US");
      Animated.timing(progress, {
        toValue: 100,
        duration: wordsArray.length * 1000,
        useNativeDriver: false,
      }).start();
    } catch (error) {
      console.error("Voice start error:", error);
    }
  };

  const speakText = () => {
    Tts.stop();
    // Speak only the English text
    Tts.speak(englishText);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={{ fontSize: 18, color: "black", fontFamily: fontFamily.medium }}>
        {data?.heading}{" "}
      </Text>

      <View style={styles.textContainer}>
        <TouchableOpacity style={styles.volumeButton} onPress={speakText}>
          <VolumeHigh fill={"#845BF5"} />
        </TouchableOpacity>
        {wordsArray.map((word, index) => (
          <View key={index} style={styles.wordWrapper}>
            <Text style={[styles.word, styles.defaultWord]}>{word} </Text>
          </View>
        ))}
      </View>

      <View style={styles.spokenTextContainer}>
        <Text style={styles.spokenTextTitle}>You are saying:</Text>
        <View style={styles.spokenWordsRow}>
          {spokenWords.map((word, index) => {
            const isCorrect = word.toLowerCase() === (wordsArray[index] || "").toLowerCase();
            return (
              <Text key={index} style={[styles.spokenWord, { color: isCorrect ? "green" : "red" }]}>
                {word + " "}
              </Text>
            );
          })}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.micButton}
          onPress={isListening ? stopListening : startListening}
        >
          <Text style={styles.micText}>{isListening ? "Stop" : "Start"}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 30,
    color: "#303C58",
    fontFamily: fontFamily.bold,
  },
  progressBarContainer: {
    width: "100%",
    height: 10,
    backgroundColor: "#ddd",
    borderRadius: 5,
    overflow: "hidden",
    marginVertical: 10,
  },
  progressBar: {
    height: "100%",
    backgroundColor: "green",
  },
  textContainer: {
    width: moderateScale(325),
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: moderateScale(10),
    alignItems: "baseline",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E9EBED",
    padding: 14,
    borderRadius: 10,
    position: "relative",
  },
  volumeButton: {
    position: "absolute",
    right: 10,
    bottom: 0,
  },
  wordWrapper: {
    flexDirection: "row",
    alignItems: "baseline", // Keeps text level
    marginBottom: 5,
  },
  word: {
    fontSize: 16,
    marginRight: 2, // Prevents unnecessary spacing
    fontFamily: fontFamily.medium,
    textAlign: "left",
  },

  defaultWord: {
    color: "black",
  },
  correctWord: {
    color: "green",
  },
  incorrectWord: {
    color: "red",
  },
  currentWord: {
    color: "blue",
    textDecorationLine: "underline",
  },
  feedbackText: {
    fontSize: 14,
    color: "red",
    marginLeft: 5,
  },
  spokenTextContainer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#F2F2F2",
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
  },
  spokenTextTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black",
  },
  spokenText: {
    fontSize: 14,
    color: "black",
    marginTop: 5,
  },
  buttonContainer: {
    flexDirection: "row",
    marginTop: 10,
  },
  micButton: {
    padding: 10,
    backgroundColor: "#845BF5",
    borderRadius: 10,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#624DAE",
    borderBottomWidth: 4,
  },
  spokenWordsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: 5,
  },
  spokenWord: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
  },
  micText: {
    fontSize: 14,
    color: "white",
    fontFamily: fontFamily.bold,
    letterSpacing: 1,
  },
  speakerButton: {
    marginTop: 10,
    padding: 10,
    backgroundColor: "#303C58",
    borderRadius: 8,
    alignItems: "center",
  },
});

export default ReadingPracticeTest;
