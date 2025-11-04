import React, { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import {
  Modal,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Pressable,
  Platform,
  FlatList,
} from "react-native";
import Voice from "@react-native-voice/voice";
import { PermissionsAndroid } from "react-native";
import { ImageContainer } from "@components/atoms";
import imagePath from "@constants/imagePath";
import Tts from "react-native-tts";

const languageOptions = [
  { label: "English", value: "en" },
  { label: "Marathi", value: "mr" },
  { label: "Hindi", value: "hi" },
  { label: "French", value: "fr" },
  { label: "Spanish", value: "es" },
  { label: "German", value: "de" },
];

const TranslatorScreen = forwardRef((props, ref) => {
  const [isVisible, setVisible] = useState(false);
  const [inputText, setInputText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("mr");
  const [showPicker, setShowPicker] = useState(null);
  const [isListening, setIsListening] = useState(false);

  useImperativeHandle(ref, () => ({
    toggleSheet: () => {
      setVisible(!isVisible);
    },
  }));

  useEffect(() => {
    Tts.setDefaultRate(0.5); // Adjust speed if needed
    Tts.setDefaultPitch(1.0); // Adjust pitch if needed
    Tts.getInitStatus()
      .then(() => {
        console.log("TTS is ready");
      })
      .catch((err) => {
        console.error("TTS Initialization Error:", err);
      });
    Tts.voices()
      .then((voices) => {})
      .catch((err) => console.error("Error fetching voices:", err));
  }, []);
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
      await Voice.start(sourceLang);
    } catch (error) {
      console.error("Voice start error:", error);
    }
  };

  const stopListening = async () => {
    setIsListening(false);
    try {
      await Voice.stop();
    } catch (error) {
      console.error(error);
    }
  };

  // const translateText = async () => {
  //   if (!inputText) return;
  //   setLoading(true);

  //   try {
  //     const response = await fetch(
  //       `https://translation.googleapis.com/language/translate/v2?key=${"AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug"}`,
  //       {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           q: inputText,
  //           source: sourceLang,
  //           target: targetLang,
  //           format: "text",
  //         }),
  //       },
  //     );
  //     const data = await response.json();
  //     setTranslatedText(data.data.translations[0].translatedText);
  //   } catch (error) {
  //     console.error("Translation error:", error);
  //     setTranslatedText("Error translating text");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const onCloseModal = () => {
    setVisible(!isVisible), setInputText("");
    setTranslatedText("");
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

        if (targetLang === "mr") {
          // Get available voices
          const availableVoices = await Tts.voices();

          // Find a voice that supports Marathi
          const marathiVoice = availableVoices.find((voice) => voice.language.startsWith("mr"));

          if (marathiVoice) {
            Tts.setDefaultLanguage("mr-IN");
            Tts.setDefaultVoice(marathiVoice.id);
            Tts.speak(translated);
          } else {
            console.warn("Marathi voice not found. Using Hindi as fallback.");
            Tts.setDefaultLanguage("hi-IN");
            Tts.speak(translated);
          }
        } else {
          // Normal TTS for other languages
          Tts.setDefaultLanguage(targetLang);
          Tts.speak(translated);
        }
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

  return (
    <Modal
      transparent
      visible={isVisible}
      animationType="slide"
      onRequestClose={() => setVisible(false)}
    >
      <View style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" }}>
        <View
          style={{
            backgroundColor: "#fff",
            padding: 20,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            height: "70%",
          }}
        >
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10, color: "black" }}>
              Translator
            </Text>
            <Pressable onPress={() => onCloseModal()}>
              <ImageContainer source={imagePath.icClose} tintColor={"black"} />
            </Pressable>
          </View>

          {/* Language Selection */}
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 15 }}>
            {/* Source Language */}
            <TouchableOpacity
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: "#382F8A",
                borderRadius: 10,
                paddingVertical: 12,
                alignItems: "center",
              }}
              onPress={() => setShowPicker("source")}
            >
              <Text style={{ fontSize: 16, fontWeight: "500", color: "black" }}>
                {languageOptions.find((lang) => lang.value === sourceLang)?.label || "Select"}
              </Text>
            </TouchableOpacity>

            {/* Swap Button */}
            <TouchableOpacity
              style={{ marginHorizontal: 10, padding: 12, borderRadius: 10 }}
              onPress={() => {
                setSourceLang(targetLang);
                setTargetLang(sourceLang);
                setTranslatedText("");
              }}
            >
              <Text style={{ fontSize: 16, color: "black" }}>🔄</Text>
            </TouchableOpacity>

            {/* Target Language */}
            <TouchableOpacity
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: "#382F8A",
                borderRadius: 10,
                paddingVertical: 12,
                alignItems: "center",
              }}
              onPress={() => setShowPicker("target")}
            >
              <Text style={{ fontSize: 16, fontWeight: "500", color: "black" }}>
                {languageOptions.find((lang) => lang.value === targetLang)?.label || "Select"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Input Box with Mic Button */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <TextInput
              style={{
                flex: 1,
                height: 50,
                borderWidth: 1,
                borderColor: "#382F8A",
                borderRadius: 10,
                paddingHorizontal: 15,
                fontSize: 16,
                marginBottom: 15,
                color: "black",
              }}
              placeholder="Enter text or use mic"
              placeholderTextColor={"grey"}
              value={inputText}
              onChangeText={setInputText}
            />

            <TouchableOpacity
              style={{
                marginLeft: 10,
                padding: 10,
                borderRadius: 50,
                backgroundColor: isListening ? "red" : "#382F8A",
              }}
              onPress={isListening ? stopListening : startListening}
            >
              <Text style={{ fontSize: 18, color: "white" }}>🎤</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{ marginTop: 20, padding: 15, backgroundColor: "#F2F2F2", borderRadius: 10 }}
          >
            <Text style={{ fontSize: 18, fontWeight: "bold", color: "black" }}>
              Translated Text:
            </Text>
            <Text style={{ fontSize: 16, marginTop: 5, color: "black" }}>
              {translatedText || "Translation will appear here"}
            </Text>
          </View>
          {/* Translate Button */}
          <TouchableOpacity
            style={{
              backgroundColor: "#382F8A",
              padding: 15,
              borderRadius: 10,
              alignItems: "center",
              marginTop: 10,
              position: "absolute",
              bottom: 20,
              width: "100%",
              alignSelf: "center",
            }}
            onPress={translateText}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ color: "white", fontSize: 18 }}>Translate</Text>
            )}
          </TouchableOpacity>

          {/* Picker Modal */}
          {showPicker && (
            <Modal transparent animationType="fade" onRequestClose={() => setShowPicker(null)}>
              <View
                style={{ flex: 1, justifyContent: "center", backgroundColor: "rgba(0,0,0,0.5)" }}
              >
                <View
                  style={{ backgroundColor: "white", margin: 20, borderRadius: 10, padding: 20 }}
                >
                  <FlatList
                    data={languageOptions}
                    keyExtractor={(item) => item.value}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: "#ddd" }}
                        onPress={() => {
                          if (showPicker === "source") setSourceLang(item.value);
                          else setTargetLang(item.value);
                          setShowPicker(null);
                        }}
                      >
                        <Text style={{ fontSize: 18, color: "black" }}>{item.label}</Text>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              </View>
            </Modal>
          )}
        </View>
      </View>
    </Modal>
  );
});

export default TranslatorScreen;
