import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
  Platform,
  Animated,
  Easing,
} from "react-native";
import Voice from "@react-native-voice/voice";
import Sound from "react-native-sound";
import RNFS from "react-native-fs";
import Mic from "@assets/Svg/Mic";
import { blissIq } from "src/services/configureAxios";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import { useFocusEffect } from "@react-navigation/native";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import MaskedView from "@react-native-masked-view/masked-view";
import LinearGradient from "react-native-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { jwtDecode } from "jwt-decode";
import Rive, { RiveRef } from "rive-react-native";
import axios from "axios";

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  language?: string;
};

const ChatVoiceComponent = forwardRef((props, ref) => {
  const insets = useSafeAreaInsets();
  const riveRef = useRef<RiveRef>(null);
  const [riveError, setRiveError] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesRef = useRef<Message[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const currentSoundRef = useRef<Sound | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { userData } = useSelector((state: RootState) => state.auth);
  const [showWelcomeModal, setShowWelcomeModal] = useState(true);
  const [hasSentInitialMessage, setHasSentInitialMessage] = useState(false);
  const token = userData;

  // Animation values
  const pulse1 = useRef(new Animated.Value(1)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const outerCircleScale = useRef(new Animated.Value(1)).current;
  const innerCircleScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.5)).current;

  const [decodedData, setDecodedData] = useState("");
  const [timerCount, setTimerCount] = useState(300);
  const hasProcessedTranscript = useRef(false);
  const isProcessingRef = useRef(false);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Typing animation dots
  const dot1Opacity = useRef(new Animated.Value(0.4)).current;
  const dot2Opacity = useRef(new Animated.Value(0.4)).current;
  const dot3Opacity = useRef(new Animated.Value(0.4)).current;

  // Language map for detection
  const languageMap: { [key: string]: string } = {
    eng: "English",
    hin: "Hindi",
    und: "Undetermined",
  };

  const resetSilenceTimer = useCallback(() => {
    if (Platform.OS === "ios") {
      if (silenceTimerRef.current) {
        clearTimeout(silenceTimerRef.current);
      }
      silenceTimerRef.current = setTimeout(() => {
        stopRecording();
      }, 3000);
    }
  }, []);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showWelcomeModal) {
      timer = setInterval(() => {
        setTimerCount((prevCount) => {
          if (prevCount <= 1) {
            clearInterval(timer);
            setShowWelcomeModal(false);
            return 0;
          }
          return prevCount - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showWelcomeModal]);

  useEffect(() => {
    if (showWelcomeModal) {
      setTimerCount(300); // Reset to 5 minutes
    }
  }, [showWelcomeModal]);

  const fetchDecodeToken = useCallback((token) => {
    if (!token) {
      console.warn("No token found, decoding skipped.");
      return;
    }
    try {
      const decodedToken = jwtDecode(token);
      setDecodedData(decodedToken);
    } catch (error) {
      console.error("Invalid Token", error);
    }
  }, []);

  useEffect(() => {
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  useEffect(() => {
    if (
      !isRecording &&
      transcript.trim() &&
      !hasProcessedTranscript.current &&
      !isProcessingRef.current
    ) {
      hasProcessedTranscript.current = true;
      isProcessingRef.current = true;
      sendMessage(transcript.trim());
    }
  }, [transcript, isRecording]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(outerCircleScale, {
          toValue: 1.2,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(outerCircleScale, {
          toValue: 1,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(innerCircleScale, {
          toValue: 1.1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(innerCircleScale, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseOpacity, {
          toValue: 0.2,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseOpacity, {
          toValue: 0.5,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
    return () => {
      outerCircleScale.stopAnimation();
      innerCircleScale.stopAnimation();
      pulseOpacity.stopAnimation();
    };
  }, []);

  useEffect(() => {
    if (isLoading) {
      const animateDots = () => {
        Animated.sequence([
          Animated.timing(dot1Opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot2Opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot3Opacity, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot1Opacity, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot2Opacity, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot3Opacity, {
            toValue: 0.4,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          if (isLoading) animateDots();
        });
      };
      animateDots();
    } else {
      dot1Opacity.setValue(0.4);
      dot2Opacity.setValue(0.4);
      dot3Opacity.setValue(0.4);
    }
  }, [isLoading]);

  const updateMessages = (newMessages: Message[]) => {
    setMessages(newMessages);
    messagesRef.current = newMessages;
  };

  useEffect(() => {
    fetchDecodeToken(token);
    if (!showWelcomeModal && !hasSentInitialMessage) {
      setHasSentInitialMessage(true);
    }
  }, [showWelcomeModal]);

  const cleanup = useCallback(async () => {
    try {
      setIsRecording(false);
      await Voice.stop();
      await Voice.destroy();
      Voice.removeAllListeners();

      if (currentSoundRef.current) {
        currentSoundRef.current.stop(() => {
          currentSoundRef.current?.release();
          currentSoundRef.current = null;
        });
      }
      setTranscript("");
      updateMessages([]);
      pulse1.setValue(1);
      pulse2.setValue(1);
    } catch (error) {
      console.error("Cleanup error:", error);
    }
  }, [pulse1, pulse2]);

  useImperativeHandle(ref, () => ({
    cleanup,
  }));

  const detectLanguage = async (text: string): Promise<string> => {
    if (!text || text.trim().length < 1) {
      console.log("Text too short for language detection");
      return "und"; // Undetermined
    }

    try {
      const res = await axios.post(
        "https://translation.googleapis.com/language/translate/v2/detect",
        {},
        {
          params: {
            q: text,
            key: "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug",
          },
        },
      );

      const detectedLangCode = res.data.data.detections[0][0].language;
      console.log("Language detection result (Google):", {
        text,
        detectedLanguage: detectedLangCode,
      });

      // Map Google language codes to your expected codes
      if (detectedLangCode === "hi" || detectedLangCode === "hi-Latn") {
        return "hin"; // Hindi (both Devanagari and Romanized)
      } else if (detectedLangCode === "en") {
        return "eng"; // English
      } else {
        return "und"; // Undetermined for other languages
      }
    } catch (error) {
      console.error("Language detection error:", error);
      return "und";
    }
  };
  const convertToDevanagari = async (text: string): Promise<string> => {
    try {
      // For Romanized Hindi, we need to convert to Devanagari
      const res = await axios.post(
        "https://translation.googleapis.com/language/translate/v2",
        {},
        {
          params: {
            q: text,
            source: "en", // Treat Romanized Hindi as English for transliteration
            target: "hi",
            format: "text",
            key: "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug",
          },
        },
      );
      return res.data.data.translations[0].translatedText;
    } catch (err) {
      console.error("Conversion to Devanagari error:", err);
      return text; // Return original text if conversion fails
    }
  };
  const transliterateToHindi = async (text: string): Promise<string> => {
    try {
      const res = await axios.post(
        "https://translation.googleapis.com/language/translate/v2",
        {},
        {
          params: {
            q: text,
            target: "hi",
            key: "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug",
          },
        },
      );
      return res.data.data.translations[0].translatedText;
    } catch (err) {
      console.error("Transliteration error:", err);
      return text;
    }
  };

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const initialize = async () => {
        try {
          await Voice.destroy();
          Voice.removeAllListeners();

          Voice.onSpeechResults = (e) => {
            if (e.value?.length > 0 && !hasProcessedTranscript.current) {
              const spokenText = e.value[0];
              setTranscript(spokenText);
              resetSilenceTimer();
            }
          };

          Voice.onSpeechError = (e) => {
            console.error("Speech error:", e.error);
            setIsRecording(false);
            hasProcessedTranscript.current = false;
            isProcessingRef.current = false;
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = null;
            }
          };

          Voice.onSpeechEnd = () => {
            setIsRecording(false);
            if (silenceTimerRef.current) {
              clearTimeout(silenceTimerRef.current);
              silenceTimerRef.current = null;
            }
          };

          if (isActive) {
            setIsRecording(false);
          }
        } catch (error) {
          console.error("Voice setup error:", error);
          if (isActive) {
            setIsRecording(false);
          }
        }
      };
      initialize();
      return () => {
        isActive = false;
        cleanup();
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = null;
        }
      };
    }, [cleanup, resetSilenceTimer]),
  );

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse1, {
            toValue: 2,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(pulse1, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse2, {
            toValue: 2,
            duration: 2000,
            delay: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulse2, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulse1.setValue(1);
      pulse2.setValue(1);
    }
  }, [isRecording]);

  const animatedPulse1Style = {
    transform: [{ scale: pulse1 }],
    opacity: Animated.subtract(2, pulse1),
  };

  const animatedPulse2Style = {
    transform: [{ scale: pulse2 }],
    opacity: Animated.subtract(2, pulse2),
  };

  const outerCircleStyle = {
    transform: [{ scale: outerCircleScale }],
    opacity: pulseOpacity,
  };

  const innerCircleStyle = {
    transform: [{ scale: innerCircleScale }],
    opacity: pulseOpacity,
  };

  const startRecording = async () => {
    try {
      hasProcessedTranscript.current = false;
      isProcessingRef.current = false;
      setShowWelcomeModal(false);
      if (currentSoundRef.current) {
        currentSoundRef.current.stop(() => {
          currentSoundRef.current?.release();
          currentSoundRef.current = null;
        });
      }
      setTranscript("");
      setIsRecording(true);
      await Voice.start("en-US"); // Start with English recognition by default
    } catch (e) {
      console.error("Error starting voice recognition:", e);
      setIsRecording(false);
      Alert.alert("Error", "Could not start voice recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
      setIsRecording(false);
      setShowWelcomeModal(false);
    } catch (e) {
      console.error("Error stopping voice recognition:", e);
      setIsRecording(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;

    const detectedLangCode = await detectLanguage(text);
    let displayText = text;

    if (detectedLangCode === "hin") {
      displayText = await convertToDevanagari(text);
    }

    hasProcessedTranscript.current = false;
    const userMessage: Message = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      text: displayText,
      isUser: true,
      timestamp: new Date(),
      language: detectedLangCode,
    };
    const updatedMessages = [...messagesRef.current, userMessage];
    updateMessages(updatedMessages);
    setTranscript("");

    const prevContext = updatedMessages.map((msg) => ({
      text: msg.text,
      sender: msg.isUser ? "user" : "bot",
      language: msg.language || "en",
    }));

    setIsLoading(true);
    try {
      const res = await blissIq.post(
        `/api/chat`,
        {
          message: text, // Send original text to the backend for bot processing
          prevContext,
          language: detectedLangCode === "hin" ? "hi" : "en",
        },
        {
          headers: {
            Authorization: `Bearer ${userData}`,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        },
      );
      const { reply, audio } = res.data;
      const botMessage: Message = {
        id: (Date.now() + 1).toString() + Math.random().toString(36).substr(2, 5),
        text: reply,
        isUser: false,
        timestamp: new Date(),
        language: detectedLangCode,
      };
      updateMessages([...messagesRef.current, botMessage]);

      if (audio) {
        const audioPath = `${RNFS.DocumentDirectoryPath}/chat_response${Platform.OS === "ios" ? ".m4a" : ".mp3"}`;
        try {
          const fileExists = await RNFS.exists(audioPath);
          if (fileExists) {
            await RNFS.unlink(audioPath);
          }
        } catch (error) {
          console.log("Error removing existing file:", error);
        }
        await RNFS.writeFile(audioPath, audio, "base64");
        if (currentSoundRef.current) {
          currentSoundRef.current.stop(() => {
            currentSoundRef.current?.release();
          });
        }
        if (Platform.OS === "ios") {
          const iosAudioPath = audioPath.replace(RNFS.DocumentDirectoryPath, "");
          currentSoundRef.current = new Sound(iosAudioPath, RNFS.DocumentDirectoryPath, (error) => {
            if (error) {
              console.log("Failed to load sound on iOS", error);
              currentSoundRef.current = new Sound(audioPath, "", (error2) => {
                if (error2) {
                  console.log("Failed to load sound with full path", error2);
                  return;
                }
                currentSoundRef.current?.play(() => {
                  currentSoundRef.current?.release();
                  currentSoundRef.current = null;
                });
              });
              return;
            }
            currentSoundRef.current?.play(() => {
              currentSoundRef.current?.release();
              currentSoundRef.current = null;
            });
          });
        } else {
          currentSoundRef.current = new Sound(audioPath, "", (error) => {
            if (error) {
              console.log("Failed to load sound on Android", error);
              return;
            }
            currentSoundRef.current?.play(() => {
              currentSoundRef.current?.release();
              currentSoundRef.current = null;
            });
          });
        }
      }
    } catch (error) {
      console.error("API Error:", error?.response?.data || error.message);
      let errorMessage = "Sorry, I couldn't process your request. Please try again.";
      if (detectedLangCode === "hin") {
        errorMessage = "क्षमा करें, मैं आपका अनुरोध संसाधित नहीं कर सका। कृपया पुनः प्रयास करें।";
      }
      updateMessages([
        ...messagesRef.current,
        {
          id: (Date.now() + 1).toString() + Math.random().toString(36).substr(2, 5),
          text: errorMessage,
          isUser: false,
          timestamp: new Date(),
          language: detectedLangCode,
        },
      ]);
    } finally {
      setIsLoading(false);
      isProcessingRef.current = false;
    }
  };

  return (
    <View style={styles.container}>
      {showWelcomeModal && (
        <View style={styles.welcomeContainer}>
          <MaskedView
            maskElement={<Text style={styles.welcomeText}>Hello {decodedData?.first_name}</Text>}
          >
            <LinearGradient
              colors={["#3A86FF", "#235199"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={[styles.welcomeText, { opacity: 0 }]}>
                Hello {decodedData?.first_name}
              </Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.askText}>Ask me anything....</Text>
          <View
            style={{
              marginTop: moderateScale(80),
              alignItems: "center",
              justifyContent: "center",
              height: 200,
              width: "100%",
            }}
          >
            <Animated.View style={[styles.outerCircle, outerCircleStyle]} />
            <Animated.View style={[styles.innerCircle, innerCircleStyle]} />
            <Rive resourceName="mascot" autoplay style={{ width: 200, height: 200 }} />
          </View>
        </View>
      )}

      <View style={[styles.contentContainer]}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[styles.messagesContainer, { paddingBottom: 180 + insets.bottom }]}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((message) => (
            <View
              key={message.id}
              style={[styles.messageBubble, message.isUser ? styles.userBubble : styles.botBubble]}
            >
              <Text
                style={[
                  message.isUser ? styles.userText : styles.botText,
                  message.language === "hin" && styles.hindiText,
                ]}
              >
                {message.text}
              </Text>
              {message.language && message.language !== "eng" && (
                <Text
                  style={[
                    message.isUser ? styles.userLanguage : styles.botLanguage,
                    message.language === "hin" && styles.hindiLanguage,
                  ]}
                >
                  {message.language === "hin" ? "हिन्दी" : ""}
                </Text>
              )}
              <Text style={[message.isUser ? styles.userTimestamp : styles.timestamp]}>
                {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
          ))}

          {isLoading && (
            <View style={[styles.messageBubble, styles.botBubble, styles.typingContainer]}>
              <View style={styles.typingIndicator}>
                <Animated.View style={[styles.typingDot, { opacity: dot1Opacity }]} />
                <Animated.View style={[styles.typingDot, { opacity: dot2Opacity }]} />
                <Animated.View style={[styles.typingDot, { opacity: dot3Opacity }]} />
              </View>
            </View>
          )}
        </ScrollView>
      </View>

      <View
        style={[
          styles.fixedMicContainer,
          {
            bottom: 20 + insets.bottom,
          },
        ]}
      >
        <Animated.View style={[styles.pulse, animatedPulse1Style]} />
        <Animated.View style={[styles.pulse, animatedPulse2Style]} />
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          activeOpacity={0.8}
          style={styles.bigMicButton}
        >
          {isRecording ? (
            <View style={styles.stopSquare} />
          ) : (
            <Mic fill={"#ffffff"} stroke={"#ffffff"} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  contentContainer: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 150,
  },
  fixedMicContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    height: 120,
    zIndex: 10,
  },
  bigMicButton: {
    backgroundColor: "#4285F4",
    borderRadius: 100,
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 2,
  },
  pulse: {
    position: "absolute",
    width: 80,
    height: 80,
    borderRadius: 100,
    backgroundColor: "#4285F4",
    opacity: 0.5,
    zIndex: 1,
  },
  stopSquare: {
    width: 24,
    height: 24,
    backgroundColor: "white",
    borderRadius: 6,
  },
  messageBubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  userBubble: {
    alignSelf: "flex-end",
    backgroundColor: "#007AFF",
    borderBottomRightRadius: 0,
  },
  botBubble: {
    alignSelf: "flex-start",
    backgroundColor: "#fff",
    borderBottomLeftRadius: 0,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  userText: {
    color: "white",
    fontSize: 16,
  },
  botText: {
    color: "#333",
    fontSize: 16,
  },
  hindiText: {
    fontFamily: Platform.OS === "android" ? "NotoSansDevanagari" : "System",
    fontSize: 16,
  },
  timestamp: {
    fontSize: 10,
    color: "#999",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  userTimestamp: {
    fontSize: 10,
    color: "#fff",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  userLanguage: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 2,
    alignSelf: "flex-end",
    fontStyle: "italic",
  },
  botLanguage: {
    fontSize: 10,
    color: "rgba(0, 0, 0, 0.5)",
    marginTop: 2,
    alignSelf: "flex-end",
    fontStyle: "italic",
  },
  hindiLanguage: {
    fontFamily: Platform.OS === "android" ? "NotoSansDevanagari" : "System",
  },
  welcomeContainer: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    marginVertical: 20,
  },
  outerCircle: {
    width: 292,
    height: 292,
    borderRadius: 292,
    backgroundColor: "#F7FAFF",
    position: "absolute",
  },
  innerCircle: {
    width: 210,
    height: 210,
    borderRadius: 210,
    backgroundColor: "#E9F1FF",
    position: "absolute",
  },
  welcomeText: {
    fontSize: moderateScale(32),
    fontFamily: fontFamily.semiBold,
    marginTop: 20,
    zIndex: 2,
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  askText: {
    fontSize: moderateScale(16),
    fontFamily: fontFamily.regular,
    color: "#596379",
    marginVertical: 8,
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  typingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#888",
    marginHorizontal: 2,
  },
  typingText: {
    color: "#666",
    fontSize: 14,
  },
});

export default ChatVoiceComponent;