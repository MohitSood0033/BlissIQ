import React, { useState, forwardRef, useImperativeHandle } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";
import Tts from "react-native-tts";

const DictionaryModal = forwardRef((props, ref) => {
  const [isVisible, setIsVisible] = useState(false);
  const [word, setWord] = useState("");
  const [definitions, setDefinitions] = useState([]);
  const [hindiMeaning, setHindiMeaning] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useImperativeHandle(ref, () => ({
    openModal: () => setIsVisible(true),
    closeModal: handleClose,
  }));

  const fetchDefinition = async () => {
    if (!word.trim()) return;
    setLoading(true);
    setDefinitions([]);
    setHindiMeaning("");
    setError("");

    try {
      // Fetch Hindi translation
      const translationRes = await fetch(
        `https://api.mymemory.translated.net/get?q=${word}&langpair=en|hi`,
      );
      const translationData = await translationRes.json();
      setHindiMeaning(translationData.responseData.translatedText);

      // Fetch English definition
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

  const speakDefinition = () => {
    if (!hindiMeaning && !definitions.length) return;

    let textToSpeak = `हिन्दी में अर्थ: ${hindiMeaning}.`;

    if (definitions.length) {
      textToSpeak += ` English meaning: ${definitions
        .map((meaning) => meaning.definitions.map((def) => def.definition).join(". "))
        .join(". ")}`;
    }

    Tts.stop();
    Tts.setDefaultLanguage("hi-IN"); // Start speaking in Hindi
    Tts.setDefaultRate(0.5);
    Tts.setDefaultPitch(1.1);

    Tts.speak(textToSpeak);
  };

  const stopSpeaking = () => {
    Tts.stop();
  };

  const handleClose = () => {
    Tts.stop(); // Stop voice if playing
    setWord(""); // Clear input field
    setDefinitions([]); // Clear meanings
    setHindiMeaning(""); // Clear Hindi meaning
    setError(""); // Clear error
    setIsVisible(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <View
        style={{
          backgroundColor: "#fff",
          padding: 20,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          height: "auto%",
          maxHeight: "60%",
        }}
      >
        <Text style={{ fontSize: 22, fontWeight: "bold", marginBottom: 10 }}>Dictionary</Text>

        {/* Input Field */}
        <TextInput
          style={{
            borderWidth: 1,
            borderColor: "#382F8A",
            borderRadius: 10,
            padding: 10,
            fontSize: 18,
            marginBottom: 10,
          }}
          placeholder="Enter a word..."
          value={word}
          onChangeText={setWord}
        />

        {/* Buttons */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 10 }}>
          <TouchableOpacity
            style={{ backgroundColor: "#382F8A", padding: 10, borderRadius: 10 }}
            onPress={fetchDefinition}
          >
            <Text style={{ color: "white", fontSize: 16 }}>Search</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ backgroundColor: "#AFE1AF", padding: 10, borderRadius: 10 }}
            onPress={speakDefinition}
          >
            <Text style={{ color: "white", fontSize: 16 }}>🔊 Speak</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ backgroundColor: "#FF4500", padding: 10, borderRadius: 10 }}
            onPress={stopSpeaking}
          >
            <Text style={{ color: "white", fontSize: 16 }}>⏹ Stop</Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {loading && <ActivityIndicator size="large" color="#FFA07A" style={{ marginBottom: 10 }} />}

        {/* Error Message */}
        {error ? <Text style={{ color: "red", marginBottom: 10 }}>{error}</Text> : null}

        {/* Hindi Meaning */}
        {hindiMeaning ? (
          <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
            हिन्दी अर्थ: {hindiMeaning}
          </Text>
        ) : null}

        {/* English Definitions */}
        <FlatList
          data={definitions}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View style={{ marginBottom: 10 }}>
              {/* Show Part of Speech (noun, verb, etc.) */}
              <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 5 }}>
                {item.partOfSpeech.toUpperCase()}
              </Text>

              {item.definitions.map((def, i) => (
                <Text key={i} style={{ fontSize: 16 }}>
                  - {def.definition}
                </Text>
              ))}
            </View>
          )}
        />

        {/* Close Button */}
        <TouchableOpacity onPress={handleClose} style={{ marginTop: 10 }}>
          <Text style={{ fontSize: 18, color: "blue", textAlign: "center" }}>Close</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

export default DictionaryModal;
