import React, { useRef, useEffect, useState, useImperativeHandle } from "react";
import { TouchableOpacity, Platform, PermissionsAndroid } from "react-native";
import RNFS from "react-native-fs";
import Sound from "react-native-sound";
import { Buffer } from "buffer";
import apiConfig from "@utils/apiConfig";
import Tts from "react-native-tts";

Sound.setCategory("Playback");

const ScrollableQuillTTSSpeaker = React.forwardRef((props, ref) => {
  const {
    sentences = [],
    language = "en",
    token,
    autoSpeak = false,
    speakOnPress = false,
    onStartSpeaking,
    onStopSpeaking,
    onSentenceChange,
    ...rest
  } = props;

  console.log("dsds", language);
  const normalizeLanguageCode = (langCode: string) => {
    const langMap: { [key: string]: string } = {
      en: "en",
      hi: "hi-IN",
      mr: "mr-IN",
      te: "te-IN",
      ur: "ur-IN",
      pa: "pa-IN",
      bn: "bn-IN",
      ta: "ta-IN",
      gu: "gu-IN",
      kn: "kn-IN",
      ml: "ml-IN",
    };
    return langMap[langCode] || langCode;
  };
  const normalizedLanguage = normalizeLanguageCode(language);
  console.log("TTS Language - Original:", language, "Normalized:", normalizedLanguage);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const isSpeakingRef = useRef(false);
  const isLoadingRef = useRef(false);
  const currentSentenceIndexRef = useRef(-1);
  const shouldContinueRef = useRef(true);
  const soundRef = useRef<Sound | null>(null);
  const GOOGLE_TRANSLATE_KEY = "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug";

  useEffect(() => {
    if (Platform.OS === "ios") {
      Tts.setDefaultRate(0.7);
    } else {
      Tts.setDefaultRate(1.6);
    }
    Tts.setDefaultPitch(1.0);
  }, []);

  useImperativeHandle(ref, () => ({
    speak: (textToSpeak: string, startIndex = 0) => {
      stopAudioPlayback();
      if (!textToSpeak) return;

      shouldContinueRef.current = true;
      currentSentenceIndexRef.current = startIndex;
      handleTextToSpeech(textToSpeak, startIndex);
    },
    stop: () => {
      stopAudioPlayback();
    },
    isSpeaking: () => isSpeakingRef.current,
    isLoading: () => isLoadingRef.current,
  }));

  const stopAudioPlayback = async () => {
    shouldContinueRef.current = false;
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current.release();
      soundRef.current = null;
    }
    currentSentenceIndexRef.current = -1;
    setIsSpeaking(false);
    setIsLoading(false);
    onStopSpeaking?.();
  };

  const cleanHtmlEntities = (text: string) => {
    return text
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  };

  const convertNumbersToHindiWords = (text: string): string => {
    const numberMap: { [key: string]: string } = {
      "0": "शून्य",
      "1": "एक",
      "2": "दो",
      "3": "तीन",
      "4": "चार",
      "5": "पाँच",
      "6": "छह",
      "7": "सात",
      "8": "आठ",
      "9": "नौ",
      "10": "दस",
      "11": "ग्यारह",
      "12": "बारह",
      "13": "तेरह",
      "14": "चौदह",
      "15": "पंद्रह",
      "16": "सोलह",
      "17": "सत्रह",
      "18": "अठारह",
      "19": "उन्नीस",
      "20": "बीस",
      "30": "तीस",
      "40": "चालीस",
      "50": "पचास",
      "60": "साठ",
      "70": "सत्तर",
      "80": "अस्सी",
      "90": "नब्बे",
      "100": "सौ",
    };

    let result = text.replace(
      /(\d+)\.(\d+)/g,
      (match: string, whole: string, decimal: string): string => {
        const wholeWords = convertSingleNumberToHindi(whole);
        const decimalDigits = decimal
          .split("")
          .map((d: string) => numberMap[d] || d)
          .join(" ");
        return `${wholeWords} दशमलव ${decimalDigits}`;
      },
    );

    result = result.replace(/\b(\d+)\b/g, (match: string, number: string): string => {
      return convertSingleNumberToHindi(number);
    });

    return result;
  };

  const convertSingleNumberToHindi = (number: string): string => {
    const numberMap: { [key: string]: string } = {
      "0": "शून्य",
      "1": "एक",
      "2": "दो",
      "3": "तीन",
      "4": "चार",
      "5": "पाँच",
      "6": "छह",
      "7": "सात",
      "8": "आठ",
      "9": "नौ",
      "10": "दस",
      "11": "ग्यारह",
      "12": "बारह",
      "13": "तेरह",
      "14": "चौदह",
      "15": "पंद्रह",
      "16": "सोलह",
      "17": "सत्रह",
      "18": "अठारह",
      "19": "उन्नीस",
      "20": "बीस",
      "30": "तीस",
      "40": "चालीस",
      "50": "पचास",
      "60": "साठ",
      "70": "सत्तर",
      "80": "अस्सी",
      "90": "नब्बे",
      "100": "सौ",
    };

    if (numberMap[number]) {
      return numberMap[number];
    }

    if (number.length === 2) {
      const numValue = parseInt(number, 10);
      const tens = Math.floor(numValue / 10) * 10;
      const units = numValue % 10;

      if (numberMap[tens.toString()] && numberMap[units.toString()]) {
        return `${numberMap[tens.toString()]} ${numberMap[units.toString()]}`;
      }
    }

    return number;
  };
  const detectLanguage = async (text: string): Promise<string> => {
    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2/detect?key=${GOOGLE_TRANSLATE_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: text }),
        },
      );
      const data = await response.json();
      const lang = data?.data?.detections?.[0]?.[0]?.language || "auto";
      console.log("Detected language:", lang);
      return lang;
    } catch (err) {
      console.error("Language detection error:", err);
      return "auto";
    }
  };

  const translateText = async (textToTranslate: string) => {
    if (!textToTranslate) return textToTranslate;

    try {
      // Detect actual language of text
      const detectedLang = await detectLanguage(textToTranslate);

      // If detected language already matches target, no need to translate
      const target = normalizedLanguage.split("-")[0]; // ex: pa-IN → pa
      if (detectedLang.startsWith(target)) {
        return textToTranslate;
      }

      // Otherwise translate to target
      const translated = await callTranslateAPI(textToTranslate, detectedLang, target);
      return translated || textToTranslate; // fallback to original if translation fails
    } catch (err) {
      console.warn("Translation error:", err);
      return textToTranslate; // safe fallback
    }
  };

  const callTranslateAPI = async (text: string, source: string, target: string) => {
    const response = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_TRANSLATE_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: text, source, target, format: "text" }),
      },
    );

    const data = await response.json();
    if (data?.data?.translations?.[0]?.translatedText) {
      return data.data.translations[0].translatedText;
    }
    return text;
  };

  const preprocessForHindiTTS = (input: string) => {
    if (normalizedLanguage === "hi-IN") {
      return input
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/(^|\s+)-(\d+)/g, (match, space, number) => {
          const numberWords = convertNumbersToHindiWords(number);
          return `${space}ऋणात्मक ${numberWords}`;
        })
        .replace(/([a-zA-Zअ-ज़])-([a-zA-Zअ-ज़])/g, "$1-$2");
    }
    return input;
  };

  const handleTextToSpeech = async (textToSpeak: string, startIndex = 0) => {
    if (!sentences?.length) return;

    setIsLoading(true);
    isLoadingRef.current = true;
    onStartSpeaking?.();
    setIsSpeaking(true);
    isSpeakingRef.current = true;

    console.log("Starting TTS for language:", normalizedLanguage, "Sentences:", sentences.length);

    const fullContent = sentences.join(" ");
    const hasMarathiContent =
      /[\u0900-\u097F]/.test(fullContent) &&
      fullContent.split("").some((char) => char >= "ऀ" && char <= "ॿ");

    console.log("Content analysis - Has Marathi characters:", hasMarathiContent);

    for (let i = startIndex; i < sentences.length; i++) {
      if (!shouldContinueRef.current) break;

      currentSentenceIndexRef.current = i;
      onSentenceChange?.(i);

      let sentence = sentences[i];
      console.log(`Sentence ${i} original:`, sentence.substring(0, 50) + "...");

      sentence = cleanHtmlEntities(sentence);

      if (normalizedLanguage !== "en") {
        console.log("Translating sentence to:", normalizedLanguage);

        if (hasMarathiContent && normalizedLanguage === "hi-IN") {
          console.log("Translating Marathi content to Hindi");
        }

        sentence = await translateText(sentence);
        sentence = preprocessForHindiTTS(sentence);
        console.log(`Sentence ${i} translated:`, sentence.substring(0, 50) + "...");
      }

      console.log("Final TTS text:", sentence);

      const tempPath = `${RNFS.CachesDirectoryPath}/tts_${Date.now()}_${i}.mp3`;

      try {
        const response = await fetch(`${apiConfig.BASE_URL}/api/stream-tts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${token}`,
          },
          body: JSON.stringify({ cleanText: sentence }),
        });

        if (!response.ok) {
          throw new Error(`TTS API error: ${response.status}`);
        }

        const arrayBuffer = await response.arrayBuffer();
        await RNFS.writeFile(
          tempPath,
          Buffer.from(new Uint8Array(arrayBuffer)).toString("base64"),
          "base64",
        );

        await new Promise<void>((resolve) => {
          soundRef.current = new Sound(tempPath, "", (err) => {
            if (err) {
              console.error("Sound init error:", err);
              resolve();
              return;
            }

            soundRef.current?.play(() => {
              soundRef.current?.release();
              soundRef.current = null;
              resolve();
            });
          });
        });

        await RNFS.unlink(tempPath);
      } catch (e) {
        console.warn("TTS error:", e);
        if (!shouldContinueRef.current) break;
      }
    }

    stopAudioPlayback();
  };

  useEffect(() => {
    const requestStoragePermission = async () => {
      if (Platform.OS === "android") {
        try {
          await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE, {
            title: "Storage Permission",
            message: "App needs access to storage to save audio files",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          });
        } catch (err) {
          console.warn(err);
        }
      }
    };

    requestStoragePermission();

    return () => {
      stopAudioPlayback();
    };
  }, []);

  return <TouchableOpacity disabled={!sentences.length || isLoading} {...rest} />;
});

export default ScrollableQuillTTSSpeaker;
