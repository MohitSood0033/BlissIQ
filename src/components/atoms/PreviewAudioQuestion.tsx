import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform, PermissionsAndroid, ScrollView } from "react-native";
import Voice from "@react-native-voice/voice";
import axios from "axios";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import Sound from "react-native-sound";
import AudioRecorderPlayer from "react-native-audio-recorder-player";
import RNFS from "react-native-fs";
import SmartTextRenderer from "./SmartTextRendrer";
import fontFamily from "@constants/fontFamily";
import apiConfig from "@utils/apiConfig";
import TTSSpeaker from "@components/molecules/TTSSpeaker";
import HtmlRenderer from "./HtmlRenderer";
import Tts from "react-native-tts";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import { moderateScale } from "@utils/scaling";

const audioRecorderPlayer = new AudioRecorderPlayer();
const extractEnglishText = (fullText) => {
  // Remove only parentheses content but keep other special characters
  return fullText.replace(/\([^)]*\)/g, "").trim();
};

const PreviewAudioQuestion = ({ data, id, onInteraction, }) => {
  const targetText = data.text;
  const englishText = extractEnglishText(targetText);
  const wordsArray = englishText.match(/[\w']+|['’][\w]+|[.,!?;]/g) || [];
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudioPath, setRecordedAudioPath] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasCompletedQuiz, setHasCompletedQuiz] = useState(false);
  const [recognizedText, setRecognizedText] = useState("");
  const [sound, setSound] = useState<Sound | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const { userData } = useSelector((state: RootState) => state.auth);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const recordingTimeInterval = useRef<NodeJS.Timeout | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const token = userData;
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  // Initialize voice recognition
  useEffect(() => {
    Voice.onSpeechStart = () => setIsRecording(true);
    Voice.onSpeechEnd = () => setIsRecording(false);
    Voice.onSpeechResults = (e) => {
      setRecognizedText(e.value[0]);
    };
    Voice.onSpeechError = (e) => {
      console.error("Speech error:", e.error);
      setIsRecording(false);
    };
    Voice.onSpeechPartialResults = (e) => {
      if (e.value && e.value[0]) {
        setRecognizedText(e.value[0]); // live transcription
      }
    };

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
      if (sound) {
        sound.stop();
        sound.release();
      }
    };
  }, []);

  // Check for existing audio on component mount
  useEffect(() => {
    const checkExistingAudio = async () => {
      try {
        const response = await fetch(`${BASE_URL}/get-answer?key=${id}`, {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
          },
        });
        const result = await response.json();
        console.log("Audio response:", result);

        if (result.audioUrl) {
          setAudioUrl(result.audioUrl);
          setHasCompletedQuiz(true);

          // 🔥 fetch duration for server audio (head request)
          try {
            const soundForMeta = new Sound(result.audioUrl, null, (error) => {
              if (!error) {
                setRecordingTime(Math.floor(soundForMeta.getDuration())); // seconds
                soundForMeta.release();
              }
            });
          } catch (err) {
            console.warn("Could not get audio duration", err);
          }
        }
      } catch (error) {
        if (error.response && error.response.status === 404) {
          setHasCompletedQuiz(false);
        } else {
          console.error("Error checking for existing audio:", error);
        }
      }
    };

    checkExistingAudio();
  }, [token, id]);

  const handleUserInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      if (onInteraction) {
        onInteraction(); // Notify parent component
      }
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

      let path: string | undefined = undefined;
      if (Platform.OS === "android") {
        path = `${RNFS.CachesDirectoryPath}/audio_${Date.now()}.m4a`;
      }

      const uri = await audioRecorderPlayer.startRecorder(path);
      console.log("Recording started at:", uri);

      // 👇 Only use Voice on iOS (Android cannot run both)
      if (Platform.OS === "ios") {
        await Voice.start("en-US", {
          RECOGNIZER_ENGINE: "GOOGLE",
          EXTRA_PARTIAL_RESULTS: true,
        });
      }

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
      const result = await audioRecorderPlayer.stopRecorder();
      if (Platform.OS === "ios") {
        await Voice.stop();
      }
      setIsRecording(false);

      setAudioUrl(`file://${result}`);
      const audioBinary = await RNFS.readFile(result, "base64");
      await handleSubmitRecording(audioBinary);
    } catch (e) {
      console.error("Failed to stop recording", e);
      Alert.alert("Error", "Failed to stop recording");
    }
  };


  const handleSubmitRecording = async (audioBinary) => {
    try {
      const formData = new FormData();
      formData.append("audio", {
        uri: `file://${recordedAudioPath}`,
        type: "audio/m4a",
        name: `recording_${Date.now()}.m4a`,
      });
      formData.append("key", id);
      formData.append("courseId", 177);
      formData.append("quizType", "audioQuestion");

      const response = await axios.post(`${BASE_URL}/upload-audio`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        setHasCompletedQuiz(true);
        if (response.data.audioUrl) {
          setAudioUrl(response.data.audioUrl);
        }
        Alert.alert("Success", "Your recording has been submitted!");
      }
    } catch (error) {
      console.error("Error submitting recording:", error);
      Alert.alert("Error", "Failed to submit recording");
    }
  };

  const onStartPlay = async () => {
    try {
      if (!audioUrl) return;

      await audioRecorderPlayer.startPlayer(audioUrl);

      audioRecorderPlayer.addPlayBackListener((e) => {
        // Auto-stop when playback ends
        if (e.currentPosition >= e.duration) {
          onStopPlay();
        }
      });

      setIsPlaying(true);

      // Counter just for UI (optional)
      let counter = 0;
      const intervalId = setInterval(() => {
        counter += 1;
        console.log("counter:", counter, "recordingTime:", recordingTime);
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

  const toggleAudioPlayback = async () => {
    if (!audioUrl) return;

    if (isPlaying) {
      await onStopPlay();
    } else {
      await audioRecorderPlayer.startPlayer(audioUrl);

      audioRecorderPlayer.addPlayBackListener((e) => {
        if (e.currentPosition >= e.duration) {
          onStopPlay();
        }
      });

      setIsPlaying(true);
    }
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

  return (
    <View style={styles.container}>
      {data?.heading && (
        // <SmartTextRenderer
        //   content={data?.heading}
        //   textStyle={{ fontFamily: fontFamily.regular, fontSize: 16 }}
        // />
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
      )}
      {/* <View style={styles.textContainer}>
       <Text style={styles.targetText}>{targetText}</Text>
     </View> */}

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


      {/* Show recognized text as it comes in */}
      {/* {recognizedText ? (
        <View style={styles.recognitionContainer}>
          <Text>You said: {recognizedText}</Text>
        </View>
      ) : isRecording ? (
        <View style={styles.recognitionContainer}>
          <Text>Listening... Speak now</Text>
        </View>
      ) : null} */}

      {audioUrl && (
        <View style={styles.playbackContainer}>
          <Text style={styles.playbackLabel}>Your Recording:</Text>
          <TouchableOpacity onPress={toggleAudioPlayback} style={styles.playButton}>
            <Text style={styles.buttonText}>{isPlaying ? "⏹ Stop" : "▶ Play"}</Text>
          </TouchableOpacity>
        </View>
      )}

      {audioUrl && (
        <TouchableOpacity
          style={styles.tryAgainButton}
          onPress={() => {
            setAudioUrl(null);
            setHasCompletedQuiz(false);
            setRecognizedText("");
          }}
        >
          <Text style={styles.tryAgainText}>Record Again</Text>
        </TouchableOpacity>
      )}

      {!audioUrl && !hasCompletedQuiz && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={isRecording ? stopRecording : startRecording}
            style={[styles.recordButton, isRecording && styles.recordingButton]}
          >
            <Text style={styles.buttonText}>
              {isRecording ? "Stop Recording" : "Start Recording"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    maxWidth: 800,
    alignSelf: "center",
    width: "100%",
    paddingBottom: 80,
  },
  heading: {
    color: "#303C58",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 16,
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
    marginBottom: moderateScale(20)
  },
  targetText: {
    fontSize: 20,
    fontWeight: "400",
    color: "#303C58",
    flex: 1,
    textAlign: "center",
  },
  recognitionContainer: {
    padding: 16,
    backgroundColor: "#f0f0f0",
    marginBottom: 16,
    borderRadius: 8,
  },
  playbackContainer: {
    alignItems: "center",
    marginBottom: 16,
    padding: 16,
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
  },
  playbackLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: "#828A9A",
    marginBottom: 8,
  },
  playButton: {
    padding: 10,
    backgroundColor: "#609DFF",
    borderRadius: 5,
    marginTop: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  recordButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 50,
    borderBottomWidth: 3,
    borderColor: "#624DAE",
    backgroundColor: "#609DFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  recordingButton: {
    backgroundColor: "red",
  },
  buttonText: {
    color: "white",
    fontWeight: "600",
  },
  tryAgainButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 32,
    backgroundColor: "#609DFF",
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tryAgainText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    alignSelf: "center",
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
  wordsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
});

export default PreviewAudioQuestion;