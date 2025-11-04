import React, { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  PermissionsAndroid,
  Platform,
  Animated,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import Voice from "@react-native-voice/voice";
import Tts from "react-native-tts";
import fontFamily from "@constants/fontFamily";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import { moderateScale } from "@utils/scaling";
import Mic from "@assets/Svg/Mic";
import Sound from "react-native-sound";
import HtmlRenderer from "@components/atoms/HtmlRenderer";
import TTSSpeaker from "./TTSSpeaker";
import AudioRecorderPlayer from "react-native-audio-recorder-player";
import RNFS from "react-native-fs";
import axios from "axios";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import VoiceWaveform from "./VoiceWaveform";
import Play from "@assets/Svg/Play";
import Pause from "@assets/Svg/Pause";
import apiConfig from "@utils/apiConfig";

// Initialize sounds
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

const normalizeText = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/[^a-z0-9\s]/g, "") // Remove all non-alphanumeric characters except spaces
    .replace(/\s+/g, " ") // Replace multiple spaces with single space
    .trim();

const extractEnglishText = (fullText) => {
  // Remove only parentheses content but keep other special characters
  return fullText.replace(/\([^)]*\)/g, "").trim();
};

const compareTextIgnoringPunctuation = (spoken, expected) => {
  const normalizedSpoken = normalizeText(spoken);
  const normalizedExpected = normalizeText(expected);
  return normalizedSpoken === normalizedExpected;
};

const playSound = (isCorrect) => {
  if (isCorrect) {
    correctSound.stop(() => correctSound.play());
  } else {
    wrongSound.stop(() => wrongSound.play());
  }
};
const getDisplayAndProcessingText = (text) => {
  // Display text keeps all original characters
  const displayText = text.replace(/\([^)]*\)/g, ""); // Only remove parentheses content

  // Processing text removes special characters for comparison
  const processingText = text
    .replace(/\([^)]*\)/g, "") // Remove parentheses content
    .replace(/[^\w\s]|_/g, "") // Remove punctuation but keep spaces
    .replace(/\s+/g, " ") // Collapse multiple spaces
    .trim();

  return { displayText, processingText };
};
const SpeakRightChallengeComponent = forwardRef(
  (
    {
      text,
      onAllCorrect,
      data,
      isAnswerCorrect,
      onAnswerCorrect,
      setIsAnswerCorrect,
      id,
      newID,
      onInteraction,
    },
    ref,
  ) => {
    const englishText = extractEnglishText(text);
    const wordsArray = englishText.match(/[\w']+|['’][\w]+|[.,!?;]/g) || [];
    const [showSpokenFeedback, setShowSpokenFeedback] = useState(false);
    const [spokenWords, setSpokenWords] = useState<string[]>([]);
    const [isListening, setIsListening] = useState(false);
    const [progress] = useState(new Animated.Value(0));
    const [spokenSentence, setSpokenSentence] = useState("");
    const [feedback, setFeedback] = useState<string[]>(new Array(wordsArray.length).fill(""));
    const listeningTimeout = useRef(null);
    const [accuracy, setAccuracy] = useState(0);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [soundInitialized, setSoundInitialized] = useState(false);
    const audioRecorderPlayer = useRef(new AudioRecorderPlayer()).current;
    const [isRecording, setIsRecording] = useState(false);
    const [recordedAudioPath, setRecordedAudioPath] = useState("");
    const [audioUrl, setAudioUrl] = useState("");
    const [hasCompletedQuiz, setHasCompletedQuiz] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const { userData } = useSelector((state: RootState) => state.auth);
    const [hasChecked, setHasChecked] = useState(false);
    const [incorrectWords, setIncorrectWords] = useState<string[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [recognizedText, setRecognizedText] = useState("");
    const { displayText, processingText } = getDisplayAndProcessingText(text);
    const [recordingTime, setRecordingTime] = useState(0);
    const recordingTimeInterval = useRef<NodeJS.Timeout | null>(null);
    const [isAlreadyCompleted, setIsAlreadyCompleted] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const token = userData;
    const BASE_URL = `${apiConfig.BASE_URL}/api`;

    const speakText = () => {
      if (isSpeaking) {
        Tts.stop();
        setIsSpeaking(false);
        return;
      }

      Tts.stop();
      setIsSpeaking(true);
      Tts.speak(englishText);
    };

    useEffect(() => {
      Voice.onSpeechStart = () => console.log("Speech started ✅");
      Voice.onSpeechResults = (event) => console.log("Speech results ✅", event);
      Voice.onSpeechError = (e) => console.log("Speech error ❌", e);

      return () => Voice.destroy().then(Voice.removeAllListeners);
    }, []);

    useImperativeHandle(ref, () => ({
      validateAnswer: () => {
        setHasChecked(true);

        if (!spokenSentence) {
          return {
            isCorrect: false,
            accuracyScore: 0,
            incorrectWords: [],
          };
        }

        const isCorrect = accuracy >= 70;

        if (soundInitialized) {
          playSound(isCorrect);
        }

        return {
          isCorrect,
          accuracyScore: accuracy,
          incorrectWords: incorrectWords || [],
        };
      },
      reset: () => {
        setSpokenWords([]);
        setSpokenSentence("");
        setFeedback(new Array(wordsArray.length).fill(""));
        setAccuracy(0);
        setIncorrectWords([]);
        setIsListening(false);
        setIsRecording(false);
        setRecordedAudioPath("");
        setAudioUrl("");
        setHasChecked(false);
        setRecognizedText("");
      },
      getAccuracy: () => accuracy,
      getIncorrectWords: () => incorrectWords,
      getSelectedAnswer: () => spokenSentence, // Add this if you need it
    }));

    useEffect(() => {
      if (isAnswerCorrect !== undefined && soundInitialized) {
        playSound(isAnswerCorrect);
      }
    }, [isAnswerCorrect]);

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

      return () => {
        correctSound?.release();
        wrongSound?.release();
      };
    }, []);

    const handleUserInteraction = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        if (onInteraction) {
          onInteraction(); // Notify parent component
        }
      }
    };

    useEffect(() => {
      Voice.onSpeechStart = () => console.log("🎤 onSpeechStart");
      Voice.onSpeechResults = (event) => {
        handleSpeech(event.value?.[0]);
      };
      Voice.onSpeechPartialResults = (event) => {
        handleSpeech(event.value?.[0]);
      };
      Voice.onSpeechError = (e) => {
        console.log("❌ Error: ", e.error);
      };
      Voice.onSpeechEnd = () => {
        console.log("🎤 Speech ended");
        setIsListening(false);
      };

      return () => {
        Voice.destroy().then(Voice.removeAllListeners);
      };
    }, []);

    useEffect(() => {
      fetchAnswer();
      Tts.stop();
    }, [newID]);

    const handleSpeech = (spokenText) => {
      if (!spokenText) return;
      const englishSpokenText = extractEnglishText(spokenText);
      setSpokenSentence(englishSpokenText);

      const recognizedWords = englishSpokenText.match(/[\w']+/g) || [];
      setSpokenWords(recognizedWords);
    };
    console.log("weaaa", newID);

    const fetchAnswer = async () => {
      try {
        const response = await fetch(`${BASE_URL}/get-answer?key=${newID}`, {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log("API Response:", data);
        if (data.answer && data.answer.includes("completed")) {
          setIsAlreadyCompleted(true);
          setIsAnswerCorrect(true); // Mark as correct to enable navigation
        }

        return data;
      } catch (error) {
        console.error("Error fetching answer:", error);
        throw error; // Re-throw the error if you want calling code to handle it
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

    const stripHtml = (html) => {
      // Check if string contains HTML-like tags
      const hasHtmlTags = /<[^>]+>/.test(html);

      if (hasHtmlTags) {
        return html
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .replace(/&nbsp;/g, " ")
          .trim();
      }

      // Return original if no HTML tags
      return html;
    };

    const startRecording = async () => {
      try {
        handleUserInteraction();
        const granted = await requestMicrophonePermission();
        if (!granted) {
          Alert.alert("Permission required", "Please enable microphone access.");
          return;
        }

        if (isRecording) {
          await stopRecording();
        }

        let path = undefined;
        if (Platform.OS === "android") {
          path = `${RNFS.CachesDirectoryPath}/audio_${Date.now()}.m4a`;
        }

        const uri = await audioRecorderPlayer.startRecorder(path); // On iOS, path should be undefined
        console.log("Recording started at:", uri);

        await Voice.start("en-US", {
          RECOGNIZER_ENGINE: "GOOGLE",
          EXTRA_PARTIAL_RESULTS: true,
        });

        setRecordingTime(0);
        recordingTimeInterval.current = setInterval(() => {
          setRecordingTime((prev) => prev + 1);
        }, 1000);

        setRecordedAudioPath(uri);
        setIsRecording(true);
      } catch (e) {
        console.error("Failed to start recording:", e);
        Alert.alert("Recording Error", e.message || "Could not start recording");
        setIsRecording(false);
        setRecordedAudioPath("");
      }
    };


    const stopRecording = async () => {
      try {
        handleUserInteraction();
        const result = await audioRecorderPlayer.stopRecorder();
        await Voice.stop();
        setIsRecording(false);

        // Clear the recording timer
        if (recordingTimeInterval.current) {
          clearInterval(recordingTimeInterval.current);
          recordingTimeInterval.current = null;
        }

        setAudioUrl(`file://${result}`);
        const audioBinary = await RNFS.readFile(result, "base64");
        await handleSubmitRecording(audioBinary);
      } catch (e) {
        console.error("Failed to stop recording", e);
        Alert.alert("Error", "Failed to stop recording");
      }
    };

    const handleSubmitRecording = async () => {
      try {
        if (!recordedAudioPath) {
          Alert.alert("Error", "No recording found");
          return;
        }

        setIsAnalyzing(true);
        setRecognizedText("");

        const formData = new FormData();
        formData.append("audio", {
          uri: `file://${recordedAudioPath}`,
          type: "audio/mp4", // or "audio/m4a"
          name: `recording_${Date.now()}.m4a`,
        });

        console.log("Submitting audio to speech-to-text API...", formData);
        const speechRes = await axios.post(`${BASE_URL}/speechtotext`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
          timeout: 30000,
        });

        const recognizedText = speechRes.data.text || speechRes.data.transcript || "";
        console.log("Recognized text:", recognizedText);
        setRecognizedText(recognizedText);

        console.log("Analyzing spoken text...", recognizedText);
        const analysisResponse = await axios.post(
          `${BASE_URL}/analyze-paragraph-speaking`,
          {
            targetText: englishText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, ""),
            recognizedText: recognizedText.toLowerCase(),
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          },
        );

        console.log("Analysis results:", analysisResponse.data);

        const backendAccuracy = analysisResponse.data.accuracy_score || 0;
        const backendIncorrectWords = analysisResponse.data.incorrect_words || [];
        const isCorrect = backendAccuracy >= 70;

        setSpokenSentence(recognizedText);
        setIncorrectWords(backendIncorrectWords);
        setAccuracy(backendAccuracy);

        if (soundInitialized) {
          playSound(isCorrect);
        }

        return {
          recognizedText,
          accuracy: backendAccuracy,
          incorrectWords: backendIncorrectWords,
          isCorrect,
        };
      } catch (error) {
        console.error("Error in speech processing:", error);
        Alert.alert(
          "Error",
          error.response?.data?.message || error.message || "Failed to process recording",
        );
        throw error;
      } finally {
        setIsAnalyzing(false);
      }
    };

    const onStartPlay = async () => {
      try {
        let counter = 0;
        if (!audioUrl) return;

        await audioRecorderPlayer.startPlayer(audioUrl);
        audioRecorderPlayer.addPlayBackListener((e) => {
          if (e.currentPosition >= e.duration) {
            onStopPlay();
          }
        });
        setIsPlaying(true);

        const intervalId = setInterval(() => {
          counter += 1;
          console.log("counter:", counter, "recordingTime:", recordingTime);

          if (counter >= recordingTime) {
            setIsPlaying(false);
            clearInterval(intervalId);
            onStopPlay();
          }
        }, 1000);
        recordingTimeInterval.current = intervalId;
      } catch (error) {
        console.error("Playback error", error);
      }
    };

    const onStopPlay = async () => {
      try {
        await audioRecorderPlayer.stopPlayer();
        audioRecorderPlayer.removePlayBackListener();
        setIsPlaying(false);
      } catch (error) {
        console.error("Stop error", error);
      }
    };

    useEffect(() => {
      return () => {
        if (recordingTimeInterval.current) {
          clearInterval(recordingTimeInterval.current);
        }
      };
    }, []);

    const formatTime = (seconds: number) => {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    const renderRecognizedText = () => {
      if (!recognizedText) return null;

      const words = recognizedText.split(/\s+/);

      return (
        <View style={styles.recognizedTextContainer}>
          <Text style={styles.recognizedTextTitle}>Your Speech:</Text>
          <View style={styles.recognizedWordsRow}>
            {words.map((word, index) => {
              const normalizedWord = normalizeText(word);
              const isIncorrect = incorrectWords.some(
                (incorrectWord) => normalizeText(incorrectWord) === normalizedWord,
              );

              return (
                <Text
                  key={index}
                  style={[
                    styles.recognizedWord,
                    isIncorrect ? styles.incorrectWord : styles.correctWord,
                  ]}
                >
                  {word}{" "}
                </Text>
              );
            })}
          </View>
        </View>
      );
    };

    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TTSSpeaker
          text={stripHtml(data?.heading)}
          style={{ width: "100%" }}
          autoSpeak={false}
          speakOnPress={true}
          ttsOptions={{
            rate: 0.35,
          }}
        >
          <HtmlRenderer htmlContent={data?.heading} />
        </TTSSpeaker>

        {/* <TouchableOpacity style={styles.textContainer} onPress={speakText} activeOpacity={0.7}>
          <ScrollView
            contentContainerStyle={styles.textScrollContent}
            style={styles.textScroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.wordsWrap}>
              {wordsArray.map((word, index) => (
                <View key={index} style={styles.wordWrapper}>
                  <Text style={[styles.word, styles.defaultWord]}>{word}</Text>
                </View>
              ))}
            </View>
          </ScrollView>
          <View style={styles.volumeButton}>
            <VolumeHigh fill={"#3A86FF"} />
          </View>
        </TouchableOpacity> */}


        <TTSSpeaker
        text={englishText}
        style={styles.textContainer}
        autoSpeak={false}
        speakOnPress={true}
        // ttsOptions={{ rate: 0.35 }}
      >
        <ScrollView
          contentContainerStyle={styles.textScrollContent}
          style={styles.textScroll}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.wordsWrap}>
            {wordsArray.map((word, index) => (
              <View key={index} style={styles.wordWrapper}>
                <Text style={[styles.word, styles.defaultWord]}>{word}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
        <View style={styles.volumeButton}>
          <VolumeHigh fill={"#3A86FF"} />
        </View>
      </TTSSpeaker>

        {/* Show recognized text with color coding */}
        {renderRecognizedText()}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.micButton}
            onPress={isRecording ? stopRecording : startRecording}
            disabled={isAnalyzing}
          >
            <Text style={styles.micText}>{isRecording ? "Stop Recording" : "Start Recording"}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.waveformContainer}>
          <VoiceWaveform isRecording={isRecording} isPlaying={isPlaying} />

          {audioUrl && !isRecording && (
            <TouchableOpacity onPress={isPlaying ? onStopPlay : onStartPlay}>
              {isPlaying ? (
                <Pause width={24} height={24} fill="#303C58" />
              ) : (
                <Play width={24} height={24} fill="#303C58" />
              )}
            </TouchableOpacity>
          )}
        </View>
        {isRecording && (
          <Text style={styles.recordingTimeText}>Recording: {formatTime(recordingTime)}</Text>
        )}
        {isAnalyzing && (
          <View style={styles.analyzingContainer}>
            <ActivityIndicator size="small" color="#303C58" />
            <Text style={styles.analyzingText}>Analyzing your speech...</Text>
          </View>
        )}

        {accuracy > 0 && <Text style={styles.accuracyText}>Accuracy: {Math.round(accuracy)}%</Text>}
      </ScrollView>
    );
  },
);

const styles = StyleSheet.create({
  wordsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  container: {
    alignItems: "center",
    paddingBottom: 20,
  },
  title: {
    fontSize: 18,
    textAlign: "center",
    color: "#303C58",
    fontFamily: fontFamily.bold,
  },
  spokenText: {
    fontSize: 16,
    color: "#333",
  },
  accuracyText: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    textAlign: "center",
    fontFamily: fontFamily.medium,
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    paddingHorizontal: 10,
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 20,
    borderColor: "#ACB0BC",
    height: 50,
  },
  textContainer: {
    width: "100%",
    maxHeight: moderateScale(280),
    minHeight: moderateScale(60),
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: "grey",
    borderRadius: 10,
    position: "relative",
    padding: 8,
  },
  spokenScroll: {
    maxHeight: moderateScale(100),
    marginTop: 5,
    width: "100%",
  },
  volumeButton: {
    position: "absolute",
    right: 10,
    bottom: 0,
  },
  textScroll: {
    flex: 1,
    width: "100%",
    padding: 10,
  },
  textScrollContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  wordWrapper: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 5,
  },
  word: {
    fontSize: 14,
    marginRight: 3, // Remove right margin since we're adding spaces manually
    fontFamily: fontFamily.medium,
    flexShrink: 1,
    flexWrap: "wrap",
    includeFontPadding: false, // Prevent extra padding around punctuation
    textAlignVertical: "center", // Better vertical alignment
  },
  defaultWord: {
    color: "black",
  },
  recognizedTextContainer: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#F2F2F2",
    borderRadius: 10,
    alignItems: "center",
    width: "100%",
  },
  recognizedTextTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black",
    marginBottom: 5,
    fontFamily: fontFamily.bold,
  },
  recognizedWordsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    paddingBottom: 4,
  },
  recognizedWord: {
    fontSize: 14,
    fontFamily: fontFamily.regular,
    flexShrink: 1,
    flexWrap: "wrap",
  },
  correctWord: {
    color: "#4CAF50", // Green for correct words
  },
  incorrectWord: {
    color: "#F44336", // Red for incorrect words
  },
  buttonContainer: {
    flexDirection: "row",
    marginTop: 20,
  },
  micButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: "#3A86FF",
    borderRadius: 16,
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#0063FF",
    borderBottomWidth: 4,
    gap: 8,
    flexDirection: "row",
  },
  micText: {
    fontSize: 14,
    letterSpacing: 0.22,
    color: "white",
    fontFamily: fontFamily.medium,
  },
  playButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: "#4CAF50",
    borderRadius: 16,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#388E3C",
    borderBottomWidth: 4,
  },
  playButtonText: {
    fontSize: 14,
    letterSpacing: 0.22,
    color: "white",
    fontFamily: fontFamily.medium,
  },
  analyzingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    padding: 10,
  },
  analyzingText: {
    marginLeft: 8,
    color: "#3A86FF",
    fontFamily: fontFamily.medium,
    fontSize: 14,
  },
  recordingTimeText: {
    fontSize: 14,
    color: "#F44336",
    marginTop: 5,
    fontFamily: fontFamily.medium,
  },
});

export default SpeakRightChallengeComponent;