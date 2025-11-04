import React, { useRef, useEffect, useState, useImperativeHandle } from "react";
import { TouchableOpacity, Platform, PermissionsAndroid } from "react-native";
import RNFS from "react-native-fs";
import { useSelector } from "@redux/hooks";
import { RootState } from "@redux/store";
import Sound from "react-native-sound";
import { Buffer } from "buffer";
import apiConfig from "@utils/apiConfig";

// Initialize sound module
Sound.setCategory("Playback");

const TTSSpeaker = React.forwardRef((props, ref) => {
  const {
    text = "",
    children,
    style,
    onPress,
    language = "en",
    autoSpeak = false,
    speakOnPress = false,
    onStartSpeaking,
    onStopSpeaking,
    ...rest
  } = props;

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const BASE_URL = `${apiConfig.BASE_URL}/api`;
  const GOOGLE_TRANSLATE_KEY = "AIzaSyBYjuBY-c8OOfRztOidFY7rSXlD6WF5Zug";

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isSpeakingRef = useRef(false);
  const isLoadingRef = useRef(false);
  const lastRequestRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);
  const soundRef = useRef<Sound | null>(null);
  const tempFilePathRef = useRef<string | null>(null);
  const prevLanguageRef = useRef(language);
  const shouldContinueRef = useRef(true); // Add this ref

  // Expose methods via ref
  useImperativeHandle(ref, () => ({
    isSpeaking: () => isSpeakingRef.current,
    isLoading: () => isLoadingRef.current,
    speak: (textToSpeak = text) => {
      if (!textToSpeak) return;
      handleTextToSpeech(textToSpeak);
    },
    stop: () => {
      shouldContinueRef.current = false; // Add this line
      stopAudioPlayback();
    },
  }));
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

  // Request storage permission for Android
  const requestStoragePermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: "Storage Permission",
            message: "App needs access to storage to save audio files",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  // Clean up all resources
  const cleanup = async () => {
    shouldContinueRef.current = false; // Add this line
    await stopAudioPlayback();
    if (lastRequestRef.current) {
      lastRequestRef.current.abort();
      lastRequestRef.current = null;
    }
    if (tempFilePathRef.current) {
      try {
        await RNFS.unlink(tempFilePathRef.current);
      } catch (e) {
        console.warn("Error deleting temp file:", e);
      }
      tempFilePathRef.current = null;
    }
  };

  useEffect(() => {
    requestStoragePermission();
    return () => {
      isMountedRef.current = false;
      cleanup();
    };
  }, []);

  // Handle language change and auto-speak
  useEffect(() => {
    if (autoSpeak && text && prevLanguageRef.current !== language) {
      prevLanguageRef.current = language;
      handleTextToSpeech(text);
    }
  }, [language, text, autoSpeak]);
  const stopAudioPlayback = async () => {
    if (!isSpeakingRef.current && !isLoadingRef.current) return;

    try {
      // Set shouldContinue to false to stop any ongoing processing
      shouldContinueRef.current = false;

      if (lastRequestRef.current) {
        lastRequestRef.current.abort();
        lastRequestRef.current = null;
      }

      // Immediately stop the sound without waiting for callback
      if (soundRef.current) {
        soundRef.current.stop(); // Stop immediately
        soundRef.current.release(); // Release immediately
        soundRef.current = null;
      }

      if (tempFilePathRef.current) {
        try {
          await RNFS.unlink(tempFilePathRef.current);
        } catch (e) {
          console.warn("Error deleting temp file:", e);
        }
        tempFilePathRef.current = null;
      }

      isLoadingRef.current = false;
      setIsLoading(false);
      isSpeakingRef.current = false;
      setIsSpeaking(false);
      onStopSpeaking?.();
    } catch (error) {
      console.error("Error stopping audio playback:", error);
    }
  };

  const preprocessForHindiTTS = (input: string) => {
    return input.replace(/(\d+)\.(\d+)/g, (match, p1, p2) => {
      return `${p1} दशमलव ${p2}`;
    });
  };

  // helper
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
  const callTranslateAPI = async (
    text: string,
    source: string,
    target: string,
    controller?: AbortController, // optional
  ) => {
    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_TRANSLATE_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: text, source, target, format: "text" }),
          signal: controller?.signal, // only if controller exists
        },
      );

      const data = await response.json();
      return data?.data?.translations?.[0]?.translatedText || text;
    } catch (err) {
      console.error("callTranslateAPI error:", err);
      return text;
    }
  };
  const translateText = async (textToTranslate: string) => {
    if (!textToTranslate) return textToTranslate;

    try {
      const detectedLang = await detectLanguage(textToTranslate);
      const target = normalizedLanguage.split("-")[0]; // e.g. pa-IN → pa

      console.log("Detected:", detectedLang, "Target:", target);

      if (detectedLang.startsWith(target)) {
        return textToTranslate; // already in target language
      }

      // FIX: don’t pass undefined controller
      const translated = await callTranslateAPI(textToTranslate, detectedLang, target);
      return translated || textToTranslate;
    } catch (err) {
      console.warn("Translation error:", err);
      return textToTranslate;
    }
  };

  const splitTextIntoChunks = (input: string, maxLen = 300) => {
    const sentences = input.split(/(?<=[.?!])\s+/);
    const chunks: string[] = [];
    let currentChunk = "";

    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLen) {
        currentChunk += (currentChunk ? " " : "") + sentence;
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence;
      }
    }
    if (currentChunk) chunks.push(currentChunk.trim());
    return chunks;
  };

  const handleTextToSpeech = async (textToSpeak: string) => {
    if (!isMountedRef.current || !textToSpeak) return;

    await stopAudioPlayback(); // clean any old audio
    shouldContinueRef.current = true;

    try {
      isLoadingRef.current = true;
      setIsLoading(true);

      const cleanText = String(textToSpeak).replace(/_/g, ".").trim();
      const translated = await translateText(cleanText);

      if (!translated || !shouldContinueRef.current) {
        setIsLoading(false);
        return;
      }

      const chunks = splitTextIntoChunks(translated, 300);

      isSpeakingRef.current = true;
      setIsSpeaking(true);
      onStartSpeaking?.();

      for (const chunk of chunks) {
        if (!shouldContinueRef.current) break;

        const tempPath = `${RNFS.CachesDirectoryPath}/tts_${Date.now()}.mp3`;
        const response = await fetch(`${BASE_URL}/stream-tts`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `${token}`,
          },
          body: JSON.stringify({ cleanText: chunk }),
        });

        if (!response.ok || !shouldContinueRef.current) break;

        const arrayBuffer = await response.arrayBuffer();
        await RNFS.writeFile(
          tempPath,
          Buffer.from(new Uint8Array(arrayBuffer)).toString("base64"),
          "base64",
        );

        if (!shouldContinueRef.current) break;

        if (isLoadingRef.current) {
          isLoadingRef.current = false;
          setIsLoading(false);
        }

        await new Promise<void>((resolve) => {
          soundRef.current = new Sound(tempPath, "", (err) => {
            if (err || !shouldContinueRef.current) {
              soundRef.current?.release();
              resolve();
              return;
            }
            soundRef.current.play(() => {
              soundRef.current?.release();
              resolve();
            });
          });
        });

        try {
          await RNFS.unlink(tempPath); // cleanup after play
        } catch {}
      }
    } catch (error) {
      console.error("TTS Error:", error);
    } finally {
      // only cleanup if user didn’t press stop
      if (shouldContinueRef.current) {
        await stopAudioPlayback();
      }
    }
  };

  const handlePress = () => {
    if (speakOnPress && text) {
      handleTextToSpeech(text);
    }
    onPress?.();
  };

  return (
    <TouchableOpacity onPress={handlePress} style={style} disabled={!text || isLoading} {...rest}>
      {children}
    </TouchableOpacity>
  );
});

export default TTSSpeaker;
