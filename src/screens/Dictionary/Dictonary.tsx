import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Alert,
  Keyboard,
  ScrollView,
  KeyboardAvoidingView,
  Pressable,
  AppState,
  Appearance,
  Modal,
  SafeAreaView,
  Easing,
  Animated,
} from "react-native";
import Voice from "@react-native-voice/voice";
import { MMKV } from "react-native-mmkv";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { moderateScale } from "@utils/scaling";
import MyLearningHeader from "@components/molecules/MyLearningHeader";
import imagePath from "@constants/imagePath";
import Mic from "@assets/Svg/Mic";
import RightLeftArrow from "@assets/Svg/RightLeftArrow";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import { Picker } from "@react-native-picker/picker";
import SearchIcon from "@assets/Svg/SearchIcon";
import BookMarkIcon from "@assets/Svg/BookmarkIcon";
import Trash from "@assets/Svg/Trash";
import Copy from "@assets/Svg/Copy";
import Clipboard from "@react-native-clipboard/clipboard";
import fontFamily from "@constants/fontFamily";
import StopMic from "@assets/Svg/StopMic";
import TTSSpeaker from "@components/molecules/TTSSpeaker";
import Pause from "@assets/Svg/Pause";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import GoBack from "@assets/Svg/GoBack";
import Bi_Stars from "@assets/Svg/Bi_Stars";
import axios from "axios";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const storage = new MMKV();

const Dictionary = () => {
  const [word, setWord] = useState("");
  const [definitions, setDefinitions] = useState([]);
  const [hindiMeaning, setHindiMeaning] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [selectedTab, setSelectedTab] = useState("Translator");
  const [typingTimer, setTypingTimer] = useState(null);
  const listenersSetUp = useRef(false);
  const [isVisible, setVisible] = useState(false);
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("mr");
  const [showPicker, setShowPicker] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const [isDictionarySpeaking, setIsDictionarySpeaking] = useState(false);
  const [isTranslatorSpeaking, setIsTranslatorSpeaking] = useState(false);
  const [isTranslatedSpeaking, setIsTranslatedSpeaking] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const dictionarySpeakerRef = useRef(null);
  const translatorSpeakerRef = useRef(null);
  const translatedTextSpeakerRef = useRef(null);
  const navigation = useNavigation();
  const [language, setLanguage] = useState("");
  const [detectedLanguage, setDetectedLanguage] = useState("");
  const [shouldAutoTranslate, setShouldAutoTranslate] = useState(false);
  const scaleValue = useRef(new Animated.Value(1)).current;
  const insets = useSafeAreaInsets();
  const languageOptions = [
    { label: "English", value: "en" },
    { label: "Marathi", value: "mr" },
    { label: "Hindi", value: "hi" },
    { label: "French", value: "fr" },
    { label: "Spanish", value: "es" },
    { label: "German", value: "de" },
  ];

  const animateBookmark = () => {
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleBookmarkPress = () => {
    animateBookmark();
    toggleBookmark();
  };

  const clearSpeech = () => {
    dictionarySpeakerRef.current?.stop();
    translatorSpeakerRef.current?.stop();
    translatedTextSpeakerRef.current?.stop();
    setIsDictionarySpeaking(false);
    setIsTranslatorSpeaking(false);
    setIsTranslatedSpeaking(false);
  };

  useEffect(() => {
    return () => {
      Voice.destroy().then(() => {
        Voice.removeAllListeners();
        setIsListening(false);
        stopPulsating();
      });
    };
  }, []);

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setIsDarkMode(colorScheme === "dark");
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const handleAppStateChange = (nextAppState) => {
      if (nextAppState === "background" || nextAppState === "inactive") {
        dictionarySpeakerRef.current?.stop();
        translatorSpeakerRef.current?.stop();
        translatedTextSpeakerRef.current?.stop();
      }
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  const clearAllStates = () => {
    setInputText("");
    setTranslatedText("");
    setWord("");
    setHindiMeaning("");
    setDefinitions([]);
    setError("");
    clearSpeech();
  };

  useEffect(() => {
    if (shouldAutoTranslate && inputText.trim() !== "") {
      translateText();
      setShouldAutoTranslate(false);
    }
  }, [targetLang, shouldAutoTranslate]);

  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.5,
            duration: 1000,
            easing: Easing.out(Easing.circle),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            easing: Easing.in(Easing.circle),
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening]);

  const startPulsating = () => {
    // Animation logic remains the same
  };

  const stopPulsating = () => {
    animatedValue.stopAnimation();
    animatedValue.setValue(0);
  };

  useFocusEffect(
    useCallback(() => {
      return () => {
        clearSpeech();
        setInputText("");
        setTranslatedText("");
        setWord("");
        setHindiMeaning("");
        setDefinitions([]);
        setIsListening(false);
      };
    }, []),
  );

  const speakText = async (text, lang) => {
    if (!text) return;

    if (lang === sourceLang) {
      translatorSpeakerRef.current?.speak(text);
    } else {
      translatedTextSpeakerRef.current?.speak(text);
    }
  };

  useEffect(() => {
    checkIfBookmarked();
    console.log("selectedTab", selectedTab);

    if (selectedTab === "Dictionary") {
      setInputText("");
      setIsListening(false);
      setTranslatedText("");
    } else if (selectedTab === "Translator") {
      setWord("");
      setIsListening(false);
      setHindiMeaning("");
      setDefinitions([]);
    }

    if (inputText.trim() !== "") {
      if (typingTimer) clearTimeout(typingTimer);

      const timer = setTimeout(() => {
        if (selectedTab !== "Dictionary") translateText();
      }, 1000);

      setTypingTimer(timer);
    }

    return () => {
      if (typingTimer) clearTimeout(typingTimer);
    };
  }, [word, inputText, selectedTab]);

  const onPressNotification = () => {
    navigation.navigate("Notification");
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
    try {
      setIsListening(false);
      stopPulsating();
      setInputText("");
      setTranslatedText("");

      const hasPermission = await requestMicrophonePermission();
      if (!hasPermission) {
        Alert.alert("Permission required", "Microphone permission is needed for voice recognition");
        return;
      }

      await Voice.destroy();
      Voice.removeAllListeners();

      if (!listenersSetUp.current) {
        Voice.onSpeechStart = () => {
          console.log("Speech started");
          setIsListening(true);
        };

        Voice.onSpeechResults = (event) => {
          if (event.value && event.value.length > 0) {
            const recognizedText = event.value[0];
            console.log("Recognized Speech:", recognizedText);
            setInputText(recognizedText);
            setIsListening(false);
            stopPulsating();
            translateText(recognizedText);
          }
        };

        Voice.onSpeechError = (error) => {
          console.error("Speech Error:", error);
          setIsListening(false);
          stopPulsating();
        };

        Voice.onSpeechEnd = () => {
          console.log("Speech ended");
          setIsListening(false);
          stopPulsating();
        };

        listenersSetUp.current = true;
      }

      const languageCodes = {
        en: "en-US",
        mr: "mr-IN",
        hi: "hi-IN",
        fr: "fr-FR",
        es: "es-ES",
        de: "de-DE",
      };
      const languageCode = languageCodes[sourceLang] || "en-US";

      setIsListening(true);
      startPulsating();
      await Voice.start(languageCode);
    } catch (error) {
      console.error("Voice start error:", error);
      setIsListening(false);
      stopPulsating();
    }
  };

  const stopListening = async () => {
    try {
      await Voice.stop();
      await Voice.destroy();
      setIsListening(false);
      stopPulsating();
    } catch (error) {
      console.error("Error stopping voice recognition:", error);
    }
  };

  const translateText = async () => {
    if (!inputText) return;
    setLoading(true);

    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${"AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: inputText,
            source: sourceLang,
            target: targetLang,
            format: "text",
          }),
        },
      );

      const data = await response.json();
      console.log("API Response:", JSON.stringify(data, null, 2));

      if (data?.data?.translations) {
        const translated = data.data.translations[0].translatedText;
        setTranslatedText(translated);
      } else {
        setTranslatedText("Translation failed. Please try again.");
      }
    } catch (error) {
      console.error("Translation error:", error);
      setTranslatedText("Error translating text");
    } finally {
      setLoading(false);
    }
  };

  const fetchDefinition = async () => {
    clearSpeech();
    setDefinitions([]);
    setHindiMeaning("");
    setError("");

    if (!word.trim()) return;

    setLoading(true);

    try {
      const translationRes = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${"AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug"}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: word,
            source: "en",
            target: "hi",
            format: "text",
          }),
        },
      );

      const translationData = await translationRes.json();
      setHindiMeaning(translationData?.data?.translations[0]?.translatedText || "");

      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setDefinitions(data[0]?.meanings || []);
      } else {
        setError("Word not found. Try another word.");
      }
    } catch (error) {
      setError("Error fetching definition.");
    } finally {
      setLoading(false);
    }
  };

  const backgroundColor = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: ["#3A86FF", "rgba(132, 91, 245, 0.4)"],
  });

  const toggleSpeech = () => {
    if (!hindiMeaning && !definitions.length) return;
    let textToSpeak = `हिन्दी में अर्थ: ${hindiMeaning}. English meaning: ${definitions
      .map((meaning) => meaning.definitions.map((def) => def.definition).join(". "))
      .join(". ")}`;
    dictionarySpeakerRef.current?.speak(textToSpeak);
  };

  const checkIfBookmarked = () => {
    const existingBookmarks = storage.getString("bookmarks");
    let bookmarks = existingBookmarks ? JSON.parse(existingBookmarks) : [];
    const isAlreadyBookmarked = bookmarks.some((item) => item.word === word);
    setIsBookmarked(isAlreadyBookmarked);
  };

  const toggleBookmark = () => {
    if (!word || !hindiMeaning) return;
    const existingBookmarks = storage.getString("bookmarks");
    let bookmarks = existingBookmarks ? JSON.parse(existingBookmarks) : [];

    if (isBookmarked) {
      bookmarks = bookmarks.filter((item) => item.word !== word);
    } else {
      bookmarks.push({ word, hindiMeaning, definitions });
    }

    storage.set("bookmarks", JSON.stringify(bookmarks));
    setIsBookmarked(!isBookmarked);
  };

  const onPressBookMark = () => {
    navigation.navigate("BookMarks");
  };

  const speakWord = () => {
    if (!hindiMeaning && !definitions.length) return;

    let englishDefinitions = definitions
      .map(
        (meaning) =>
          `${meaning.partOfSpeech}: ${meaning.definitions.map((def) => def.definition).join(". ")}`,
      )
      .join(". ");

    let textToSpeak = hindiMeaning
      ? `Hindi meaning: ${hindiMeaning}. ${englishDefinitions}`
      : englishDefinitions;

    dictionarySpeakerRef.current?.speak(textToSpeak);
  };

  const copyTranslatedText = () => {
    if (translatedText) {
      Clipboard.setString(translatedText);
      Alert.alert("Copied!", "Translated text has been copied to clipboard.");
    } else {
      Alert.alert("Nothing to copy", "There is no translated text yet.");
    }
  };

  const supportedSpeechLanguages = ["en", "mr", "hi", "fr", "es", "de"];

  const botPressed = () => {
    setInputText("");
    setTranslatedText("");
    setWord("");
    setHindiMeaning("");
    setIsListening(false);
    setDefinitions([]);
    navigation.navigate("ChatBot");
  };

  // Language detection function
  const detectLanguage = async () => {
    const API_KEY = "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug";

    if (!inputText.trim()) return;

    setLoading(true);

    try {
      const response = await axios.post(
        `https://translation.googleapis.com/language/translate/v2/detect?key=${API_KEY}`,
        { q: inputText },
      );

      const detected = response.data.data.detections[0][0].language;
      console.log("detectedLanguage", detected);

      setDetectedLanguage(detected);

      if (supportedSpeechLanguages.includes(detected)) {
        setSourceLang(detected);
      } else {
        setSourceLang("");
      }
    } catch (error) {
      console.error("Language detection failed", error);
      setDetectedLanguage("Error detecting language");
    }

    setLoading(false);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View
        style={{
          flex: 1,
          padding: moderateScale(16),
          backgroundColor: "#FFF",
        }}
      >
        <TTSSpeaker
          ref={dictionarySpeakerRef}
          language={sourceLang}
          style={{ display: "none" }}
          onStartSpeaking={() => setIsDictionarySpeaking(true)}
          onStopSpeaking={() => setIsDictionarySpeaking(false)}
          autoStopOnUnmount={true}
        />
        <TTSSpeaker
          ref={translatorSpeakerRef}
          language={sourceLang}
          style={{ display: "none" }}
          onStartSpeaking={() => setIsTranslatorSpeaking(true)}
          onStopSpeaking={() => setIsTranslatorSpeaking(false)}
        />
        <TTSSpeaker
          ref={translatedTextSpeakerRef}
          language={targetLang}
          style={{ display: "none" }}
          onStartSpeaking={() => setIsTranslatedSpeaking(true)}
          onStopSpeaking={() => setIsTranslatedSpeaking(false)}
        />
        <Pressable
          style={{ flex: 1 }}
          onPress={() => {
            Keyboard.dismiss();
            setShowPicker(null);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === "ios" ? 60 : 0}
          >
            <View style={{ flex: 1 }}>
              <MyLearningHeader
                translatorIcon={true}
                title={selectedTab === "Translator" ? "Translator" : "Dictionary"}
                onPress={onPressBookMark}
                bookMark={selectedTab === "Translator" ? false : true}
                notification={true}
                onPressNotification={onPressNotification}
              />
              <View style={styles.tabContainer}>
                <View style={styles.tabWrapper}>
                  <View style={styles.tabGroup}>
                    <TouchableOpacity
                      style={[styles.tab, selectedTab === "Translator" && styles.activeTab]}
                      onPress={() => {
                        clearSpeech();
                        setSelectedTab("Translator");
                      }}
                    >
                      <Text
                        style={[styles.tabText, selectedTab === "Translator" && styles.activeText]}
                      >
                        Translator
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.tab, selectedTab === "Dictionary" && styles.activeTab]}
                      onPress={() => {
                        clearSpeech();
                        setSelectedTab("Dictionary");
                      }}
                    >
                      <Text
                        style={[styles.tabText, selectedTab === "Dictionary" && styles.activeText]}
                      >
                        Dictionary
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* <TouchableOpacity style={styles.tabIcon} onPress={botPressed}>
                 <Image source={imagePath.icRobot} style={styles.iconImage} resizeMode="contain" />
               </TouchableOpacity> */}
                </View>
              </View>

              <View
                style={[
                  styles.indicatorContainer,
                  { borderBottomWidth: 2, borderBottomColor: "#E9EBED" },
                ]}
              >
                <View
                  style={[
                    styles.indicator,
                    selectedTab === "Dictionary" ? styles.aboutIndicator : styles.contentIndicator,
                  ]}
                />
              </View>

              <View style={styles.contentContainer}>
                {selectedTab === "Dictionary" ? (
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        height: moderateScale(52),
                        flexDirection: "row",
                        alignItems: "center",
                        borderWidth: 2,
                        borderColor: "#E9EBED",
                        borderRadius: moderateScale(16),
                        backgroundColor: "#FFF",
                        paddingHorizontal: moderateScale(16),
                        marginVertical: 16,
                        shadowColor: "#E9EBED",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 1,
                        shadowRadius: 0,
                        elevation: 2,
                        gap: 8,
                      }}
                    >
                      <SearchIcon />
                      <TextInput
                        style={{
                          flex: 1,
                          fontSize: moderateScale(14),
                          color: "#303C58",
                          fontWeight: "500",
                          fontFamily: fontFamily.medium,
                          lineHeight: moderateScale(20),
                          letterSpacing: moderateScale(0.028),
                          marginTop: 2,
                        }}
                        placeholderTextColor={"#828A9A"}
                        placeholder="Enter a word..."
                        value={word}
                        onChangeText={setWord}
                        returnKeyType="search"
                        onSubmitEditing={() => fetchDefinition()}
                      />
                    </View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 16,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: moderateScale(24),
                            fontFamily: fontFamily.bold,
                            lineHeight: moderateScale(32),
                            color: "#303C58",
                          }}
                        >
                          {word}
                        </Text>
                      </View>
                      <TouchableOpacity
                        style={{ padding: 8 }}
                        onPress={handleBookmarkPress}
                        activeOpacity={0.7}
                      >
                        <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
                          <BookMarkIcon
                            stroke={isBookmarked ? "#3A86FF" : "#828A9A"}
                            fill={isBookmarked ? "#3A86FF" : "#fff"}
                          />
                        </Animated.View>
                      </TouchableOpacity>
                    </View>
                    <View
                      style={{
                        height: 2,
                        backgroundColor: "#E9EBED",
                        width: "100%",
                        marginVertical: 10,
                      }}
                    />

                    {loading ? (
                      <ActivityIndicator
                        size="large"
                        color="#382F8A"
                        style={{ marginVertical: 20 }}
                      />
                    ) : (
                      <GestureHandlerRootView style={{ flex: 1 }}>
                        <ScrollView
                          style={{ flex: 1 }}
                          contentContainerStyle={{
                            paddingBottom: 80,
                            paddingHorizontal: moderateScale(16),
                          }}
                          showsVerticalScrollIndicator={false}
                          keyboardDismissMode="on-drag"
                          scrollEventThrottle={16}
                        >
                          <Pressable
                            onPress={() => Keyboard.dismiss()}
                            style={({ pressed }) => ({
                              opacity: pressed ? 0.6 : 1,
                              paddingVertical: 10,
                            })}
                          >
                            {hindiMeaning ? (
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  marginVertical: 10,
                                }}
                              >
                                <Text
                                  style={{
                                    fontSize: moderateScale(14),
                                    fontFamily: fontFamily.bold,
                                    color: "#303C58",
                                    lineHeight: moderateScale(20),
                                    letterSpacing: moderateScale(0.028),
                                  }}
                                >
                                  हिंदी अर्थ: {hindiMeaning}
                                </Text>
                                <TouchableOpacity
                                  style={{ padding: 8 }}
                                  onPress={() => {
                                    if (isDictionarySpeaking) {
                                      dictionarySpeakerRef.current?.stop();
                                      setIsDictionarySpeaking(false);
                                    } else {
                                      speakWord();
                                      setIsDictionarySpeaking(true);
                                    }
                                  }}
                                >
                                  {isDictionarySpeaking ? (
                                    <Pause width={24} height={24} />
                                  ) : (
                                    <VolumeHigh width={24} height={24} />
                                  )}
                                </TouchableOpacity>
                              </View>
                            ) : null}

                            {definitions.length > 0 ? (
                              definitions.map((meaning, index) => (
                                <View key={index} style={{ marginVertical: 5 }}>
                                  <Text
                                    style={{
                                      fontSize: moderateScale(14),
                                      fontFamily: fontFamily.bold,
                                      color: "#303C58",
                                    }}
                                  >
                                    {meaning.partOfSpeech}
                                  </Text>
                                  {meaning.definitions.map((def, i) => (
                                    <Text
                                      key={i}
                                      style={{
                                        fontSize: moderateScale(14),
                                        fontFamily: fontFamily.regular,
                                        color: "#303C58",
                                        marginVertical: 5,
                                      }}
                                    >
                                      🔹 {def.definition}
                                    </Text>
                                  ))}
                                </View>
                              ))
                            ) : error ? (
                              <Text
                                style={{
                                  color: "red",
                                  fontFamily: fontFamily.regular,
                                  fontSize: moderateScale(16),
                                }}
                              >
                                {error}
                              </Text>
                            ) : null}
                          </Pressable>
                        </ScrollView>
                      </GestureHandlerRootView>
                    )}
                  </View>
                ) : (
                  <View style={styles.contentContainer}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                      {/* Source Language Selection */}
                      <View style={{ flex: 1 }}>
                        <TouchableOpacity
                          style={[
                            styles.languageButton,
                            isDarkMode && {
                              backgroundColor: "#2E2E2E",
                              borderColor: "#444",
                              shadowColor: "#000",
                            },
                          ]}
                          onPress={() => setShowPicker(showPicker === "source" ? null : "source")}
                        >
                          <Text style={[styles.languageText, isDarkMode && { color: "#3A86FF" }]}>
                            {languageOptions.find((lang) => lang.value === sourceLang)?.label ||
                              "Select"}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      <TouchableOpacity
                        style={styles.switchButton}
                        onPress={() => {
                          setSourceLang(targetLang);
                          setTargetLang(sourceLang);
                          setTranslatedText("");
                        }}
                      >
                        <RightLeftArrow height={24} width={24} />
                      </TouchableOpacity>

                      {/* Target Language Selection */}
                      <View style={{ flex: 1 }}>
                        <TouchableOpacity
                          style={styles.languageButton}
                          onPress={() => setShowPicker(showPicker === "target" ? null : "target")}
                        >
                          <Text style={styles.languageText}>
                            {languageOptions.find((lang) => lang.value === targetLang)?.label ||
                              "Select"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Language Picker Modal */}
                    {showPicker && (
                      <Modal
                        visible={!!showPicker}
                        animationType="slide"
                        transparent={false}
                        onRequestClose={() => setShowPicker(null)}
                      >
                        <SafeAreaView style={styles.modalContainer}>
                          <View style={[styles.modalHeader, { gap: 8 }]}>
                            <Pressable onPress={() => setShowPicker(null)}>
                              <GoBack width={26} height={26} />
                            </Pressable>
                            <Text style={styles.modalTitle}>
                              {showPicker === "source" ? "Translate from" : "Translate to"}
                            </Text>
                          </View>
                          <View style={{ paddingHorizontal: moderateScale(16) }}>
                            <View
                              style={{
                                height: moderateScale(52),
                                flexDirection: "row",
                                alignItems: "center",
                                borderWidth: 2,
                                borderColor: "#E9EBED",
                                borderRadius: moderateScale(16),
                                backgroundColor: "#FFF",
                                paddingHorizontal: moderateScale(16),
                                marginVertical: 16,
                                shadowColor: "#E9EBED",
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 1,
                                shadowRadius: 0,
                                elevation: 2,
                                gap: 8,
                              }}
                            >
                              <SearchIcon />
                              <TextInput
                                style={{
                                  flex: 1,
                                  fontSize: moderateScale(14),
                                  color: "#303C58",
                                  fontWeight: "500",
                                  fontFamily: fontFamily.medium,
                                  lineHeight: moderateScale(20),
                                  letterSpacing: moderateScale(0.028),
                                  marginTop: 2,
                                }}
                                placeholderTextColor={"#828A9A"}
                                placeholder="Search Language"
                                value={language}
                                onChangeText={(text) => setLanguage(text)}
                                returnKeyType="search"
                              />
                            </View>
                            {showPicker === "source" ? (
                              <Pressable
                                onPress={detectLanguage}
                                style={({ pressed }) => [
                                  {
                                    height: moderateScale(52),
                                    flexDirection: "row",
                                    alignItems: "center",
                                    borderWidth: 2,
                                    borderColor: "#9C7BF7",
                                    borderRadius: moderateScale(16),
                                    backgroundColor: "#F4F1FF",
                                    paddingHorizontal: moderateScale(16),
                                    marginVertical: 16,
                                    borderBottomWidth: 4,
                                    gap: 8,
                                    opacity: pressed ? 0.6 : 1,
                                    transform: [{ scale: pressed ? 0.98 : 1 }],
                                  },
                                ]}
                              >
                                <Text
                                  style={{
                                    flex: 1,
                                    fontSize: moderateScale(16),
                                    color: "#303C58",
                                    fontWeight: "500",
                                    fontFamily: fontFamily.medium,
                                    lineHeight: moderateScale(24),
                                    marginTop: 2,
                                  }}
                                >
                                  Detect Language
                                </Text>
                                <Bi_Stars />
                              </Pressable>
                            ) : null}
                            <Text style={styles.chooseLang}>Choose Language</Text>
                          </View>
                          <ScrollView contentContainerStyle={styles.languageList}>
                            {languageOptions
                              .filter(
                                (lang) =>
                                  lang.label.toLowerCase().includes(language.toLowerCase()) ||
                                  lang.value.toLowerCase().includes(language.toLowerCase()),
                              )
                              .map((lang) => (
                                <TouchableOpacity
                                  key={lang.value}
                                  style={[
                                    styles.languageOption,
                                    ((showPicker === "source" && sourceLang === lang.value) ||
                                      (showPicker === "target" && targetLang === lang.value)) && {
                                      borderColor: "#9C7BF7",
                                      borderWidth: 2,
                                      backgroundColor: "#F4F1FF",
                                    },
                                  ]}
                                  onPress={() => {
                                    if (showPicker === "source") {
                                      setSourceLang(lang.value);
                                    } else {
                                      setTargetLang(lang.value);
                                      setShouldAutoTranslate(true); // Set flag to auto-translate
                                    }
                                    setShowPicker(null);
                                    setLanguage(""); // Clear search after selection
                                  }}
                                >
                                  <Text
                                    style={[
                                      styles.languageOptionText,
                                      ((showPicker === "source" && sourceLang === lang.value) ||
                                        (showPicker === "target" && targetLang === lang.value)) && {
                                        color: "#303C58",
                                        fontWeight: "bold",
                                      },
                                    ]}
                                  >
                                    {lang.label}
                                  </Text>
                                </TouchableOpacity>
                              ))}
                          </ScrollView>
                        </SafeAreaView>
                      </Modal>
                    )}

                    <View style={{ paddingVertical: moderateScale(32) }}>
                      <TouchableOpacity
                        style={[
                          styles.micContainer,
                          {
                            backgroundColor,
                            opacity: supportedSpeechLanguages.includes(sourceLang) ? 1 : 0.5,
                          },
                        ]}
                        onPress={() => {
                          if (isListening) {
                            stopListening();
                          } else {
                            startListening();
                          }
                        }}
                        disabled={!supportedSpeechLanguages.includes(sourceLang)}
                      >
                        <View style={styles.micContainer1}>
                          {isListening && (
                            <Animated.View
                              style={[
                                styles.outerPulse,
                                {
                                  transform: [{ scale: pulseAnim }],
                                  opacity: pulseAnim.interpolate({
                                    inputRange: [1, 1.5],
                                    outputRange: [0.5, 0],
                                  }),
                                },
                              ]}
                            />
                          )}

                          <View style={styles.innerCircle}>
                            {isListening ? <StopMic /> : <Mic />}
                          </View>
                        </View>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.inputBoxContainer}>
                      <TextInput
                        style={styles.inputBox}
                        placeholder="Enter text or use mic"
                        placeholderTextColor={"#828A9A"}
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                      />
                      <View style={{ flexDirection: "row", bottom: 40, marginLeft: 20 }}>
                        <TouchableOpacity
                          onPress={() => {
                            if (isTranslatorSpeaking) {
                              translatorSpeakerRef.current?.stop();
                              setIsTranslatorSpeaking(false);
                            } else {
                              translatorSpeakerRef.current?.speak(inputText);
                              setIsTranslatorSpeaking(true);
                            }
                          }}
                        >
                          {isTranslatorSpeaking ? (
                            <Pause width={24} height={24} />
                          ) : (
                            <VolumeHigh width={24} height={24} />
                          )}
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={{ marginLeft: 20 }}
                          onPress={() => {
                            setInputText("");
                            setTranslatedText("");
                          }}
                        >
                          <Trash />
                        </TouchableOpacity>
                      </View>
                    </View>
                    <View style={styles.inputBoxContainer}>
                      <TextInput
                        style={styles.inputBox}
                        value={translatedText}
                        editable={false}
                        placeholder="Translation will appear here"
                        placeholderTextColor={"#828A9A"}
                        multiline
                      />
                      <View style={{ flexDirection: "row", bottom: 40, marginLeft: 20 }}>
                        <TouchableOpacity
                          onPress={() => {
                            if (isTranslatedSpeaking) {
                              translatedTextSpeakerRef.current?.stop();
                              setIsTranslatedSpeaking(false);
                            } else {
                              translatedTextSpeakerRef.current?.speak(translatedText);
                              setIsTranslatedSpeaking(true);
                            }
                          }}
                        >
                          {isTranslatedSpeaking ? (
                            <Pause width={24} height={24} />
                          ) : (
                            <VolumeHigh width={24} height={24} />
                          )}
                        </TouchableOpacity>
                        <TouchableOpacity style={{ marginLeft: 20 }} onPress={copyTranslatedText}>
                          <Copy />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  inputBoxContainer: {
    position: "relative",
  },
  micContainer: {
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: 51,
    backgroundColor: "rgba(132, 91, 245, 0.30)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "rgba(132, 91, 245, 0.30)",
    borderColor: "rgba(132, 91, 245, 0.30)",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
    alignSelf: "center",
  },
  micContainer1: {
    width: moderateScale(52),
    height: moderateScale(52),
    borderRadius: 51,
    backgroundColor: "#3A86FF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "rgba(132, 91, 245, 0.25)",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
    alignSelf: "center",
  },
  tabContainer: {
    backgroundColor: "#fff",
  },
  tabWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabGroup: {
    flexDirection: "row",
    gap: 16,
    flex: 1,
  },
  tabIcon: {
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  iconImage: {
    width: 24,
    height: 24,
  },
  tab: { padding: moderateScale(15) },
  tabText: {
    fontSize: moderateScale(14),
    color: "#828A9A",
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  activeTab: {},
  activeText: { color: "#303C58" },
  indicatorContainer: { height: 5, flexDirection: "row" },
  indicator: { height: 3, width: 110, backgroundColor: "#3A86FF", borderRadius: 4 },
  aboutIndicator: { marginLeft: 125 },
  contentContainer: { flex: 1, paddingVertical: moderateScale(16) },
  contentText: { fontSize: 16, color: "#3A86FF", lineHeight: 22 },
  button: {
    backgroundColor: "#e99575",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: { fontSize: 16, color: "#fff", fontWeight: "bold" },
  innerCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#3A86FF",
    justifyContent: "center",
    alignItems: "center",
  },
  languageButton: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#E9EBED",
    borderRadius: moderateScale(16),
    // paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(24),
    alignItems: "center",
    backgroundColor: "#FFF",
    shadowColor: "#E9EBED",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
    borderBottomWidth: 4,
    // Ensure text is visible:
    minHeight: moderateScale(60), // Set minimum height
    justifyContent: "center", // Center text vertically
  },
  languageText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    fontFamily: fontFamily.medium,
    color: "#3A86FF",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  switchButton: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  inputBox: {
    height: moderateScale(132),
    padding: moderateScale(16),
    borderRadius: moderateScale(16),
    borderWidth: 2,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    shadowColor: "#E9EBED",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 8,
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
    fontWeight: "500",
    lineHeight: moderateScale(28),
    color: "#303C58",
    textAlignVertical: "top",
  },
  translateButton: {
    backgroundColor: "#382F8A",
    padding: moderateScale(15),
    borderRadius: moderateScale(10),
    alignItems: "center",
    marginTop: moderateScale(10),
    position: "absolute",
    bottom: moderateScale(20),
    width: "100%",
    alignSelf: "center",
  },
  translateButtonText: {
    color: "white",
    fontSize: 18,
  },
  speakerIcon: {
    position: "absolute",
    bottom: moderateScale(10),
    left: moderateScale(10),
  },
  pickerContainer: {
    position: "absolute",
    top: moderateScale(50),
    left: 0,
    right: 0,
    backgroundColor: "#FFF",
    borderRadius: moderateScale(8),
    borderWidth: 1,
    borderColor: "#E9EBED",
    zIndex: 100,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  dropdownPicker: {
    width: "100%",
    backgroundColor: "#FFF",
    color: "#000",
  },
  outerPulse: {
    position: "absolute",
    width: moderateScale(80),
    height: moderateScale(80),
    borderRadius: moderateScale(40),
    backgroundColor: "#3A86FF",
    zIndex: 0,
  },
  middleRing: {
    position: "absolute",
    width: moderateScale(64),
    height: moderateScale(64),
    borderRadius: moderateScale(32),
    zIndex: 1,
  },
  combinedContainer: {
    borderWidth: 1,
    borderColor: "#E9EBED",
    borderRadius: moderateScale(16),
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  inputWrapper: {
    minHeight: 152,
    padding: 12,
    paddingBottom: 32,
    position: "relative",
  },
  textBox: {
    fontSize: moderateScale(18),
    fontFamily: fontFamily.medium,
    color: "#303C58",
    lineHeight: moderateScale(28),
  },
  iconRow: {
    position: "absolute",
    flexDirection: "row",
    bottom: 8,
    left: 12,
  },
  divider: {
    height: 1,
    backgroundColor: "#E9EBED",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: moderateScale(16),
    paddingTop: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: fontFamily.bold,
    color: "#303C58",
    lineHeight: moderateScale(26),
  },
  languageList: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    rowGap: moderateScale(16),
  },
  languageOption: {
    width: "48%",
    backgroundColor: "#fff",
    paddingVertical: moderateScale(16),
    borderRadius: moderateScale(16),
    alignItems: "center",
    justifyContent: "center",
    borderColor: "#E9EBED",
    borderBottomWidth: 4,
    borderWidth: 2,
  },
  languageOptionText: {
    fontSize: moderateScale(16),
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: moderateScale(24),
    color: "#303C58",
  },
  chooseLang: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
    color: "#828A9A",
  },
});

export default Dictionary;