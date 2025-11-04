import apiConfig from "@utils/apiConfig";
import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const LanguageToggle = ({ selected, onSelect, detectedLanguage = "en" }) => {
  const [languages, setLanguages] = useState(["en", "hi"]);
  const [loading, setLoading] = useState(true);
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;

  const fetchAvailableLanguages = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-learner-profile`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const resJson = await response.json();
      console.log("Profile response:", resJson);

      const motherTongue = resJson?.data?.mother_tongue || resJson?.motherTongue;
      console.log("Mother tongue:", motherTongue);

      let languageCode = "hi";

      if (motherTongue) {
        if (typeof motherTongue === "string") {
          if (motherTongue.length === 2 && /^[a-z]{2}$/i.test(motherTongue)) {
            languageCode = motherTongue.toLowerCase();
          } else {
            const languageMap = {
              english: "en",
              hindi: "hi",
              punjabi: "pa",
              bengali: "bn",
              tamil: "ta",
              telugu: "te",
              marathi: "mr",
              gujarati: "gu",
              kannada: "kn",
              malayalam: "ml",
            };
            languageCode = languageMap[motherTongue.toLowerCase()] || "hi";
          }
        }
      }

      console.log("Resolved language code:", languageCode);
      console.log("Detected language from props:", detectedLanguage);

      let availableLanguages = [detectedLanguage];

      if (languageCode !== detectedLanguage && languageCode !== "en") {
        availableLanguages.push(languageCode);
      }

      if (detectedLanguage === "en" && languageCode !== "en") {
        availableLanguages.push(languageCode);
      }

      availableLanguages = [...new Set(availableLanguages)];

      if (availableLanguages.length === 1 && availableLanguages[0] !== "hi") {
        availableLanguages.push("hi");
      }

      console.log("Final available languages:", availableLanguages);
      setLanguages(availableLanguages);

      if (!selected) {
        onSelect(detectedLanguage);
      }
    } catch (error) {
      console.log("Fetch Languages Error:", error);
      const fallbackLanguages = detectedLanguage === "hi" ? ["hi", "en"] : [detectedLanguage, "hi"];
      setLanguages(fallbackLanguages);
      if (!selected) {
        onSelect(detectedLanguage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAvailableLanguages();
  }, [detectedLanguage]);

  const getLanguageName = (code: string) => {
    if (!code || typeof code !== "string") {
      return "Unknown";
    }
    const languageNames = {
      en: "English",
      hi: "Hindi",
      pa: "Punjabi",
      bn: "Bengali",
      ta: "Tamil",
      te: "Telugu",
      mr: "Marathi",
      gu: "Gujarati",
      kn: "Kannada",
      ml: "Malayalam",
    };
    return languageNames[code] || code.toUpperCase(); // Fixed: toUpperCase() not touppercase
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="small" color="#3A86FF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {languages.map((languageCode) => (
        <TouchableOpacity
          key={languageCode}
          onPress={() => onSelect(languageCode)}
          style={[styles.option, selected === languageCode && styles.active]}
        >
          <Text style={[styles.text, selected === languageCode && styles.activeText]}>
            {getLanguageName(languageCode)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: "#E9F1FF",
    padding: 2,
    borderRadius: 16,
    gap: 4,
    alignItems: "center",
    minWidth: 80,
    justifyContent: "center",
  },
  option: {
    minWidth: 80,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  active: {
    backgroundColor: "#3A86FF",
  },
  text: {
    color: "#2A2B2F",
    fontSize: 14,
    fontWeight: "500",
  },
  activeText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
});

export default LanguageToggle;
