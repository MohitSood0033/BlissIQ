import React, { useRef, useEffect, useState, useImperativeHandle } from "react";
import { TouchableOpacity, Platform, Alert } from "react-native";
import RNFS from "react-native-fs";
import Sound from "react-native-sound";
import { Buffer } from "buffer";
import { useSelector } from "@redux/hooks";
import { RootState } from "@redux/store";
import { stripHtmlTags, extractSentences } from "@utils/htmlProcessor";
import apiConfig from "@utils/apiConfig";

Sound.setCategory("Playback");

interface TTSSpeakerNewProps {
  text?: string;
  children?: React.ReactNode;
  style?: any;
  onPress?: () => void;
  language?: string;
  autoSpeak?: boolean;
  speakOnPress?: boolean;
  onStartSpeaking?: () => void;
  onStopSpeaking?: () => void;
  onPhraseChange?: (index: number) => void;
  [key: string]: any;
}

const TTSSpeakerNew = React.forwardRef((props: TTSSpeakerNewProps, ref) => {
  const {
    text = "",
    language = "en",
    autoSpeak = false,
    speakOnPress = false,
    onStartSpeaking,
    onStopSpeaking,
    onPhraseChange,
    ...rest
  } = props;

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isSpeakingRef = useRef(false);
  const lastRequestRef = useRef<AbortController | null>(null);
  const isMountedRef = useRef(true);
  const soundRef = useRef<Sound | null>(null);
  const tempFilePathRef = useRef<string | null>(null);
  const currentPhraseIndexRef = useRef(-1);

  useImperativeHandle(ref, () => ({
    isSpeaking: () => isSpeakingRef.current,
    speak: (textToSpeak = text) => {
      if (!textToSpeak) return;
      handleTextToSpeech(textToSpeak);
    },
    stop: () => {
      stopAudioPlayback();
    },
  }));

  const handleTextToSpeech = async (textToSpeak: string) => {
    if (!isMountedRef.current || !textToSpeak) return;

    // Extract plain text from HTML and process sentences
    const plainText = stripHtmlTags(textToSpeak);
    const phrases = extractSentences(plainText);
    if (!plainText || phrases.length === 0) return;

    await stopAudioPlayback();

    let controller: AbortController | null = null;

    try {
      setIsLoading(true);
      isSpeakingRef.current = true;
      setIsSpeaking(true);
      onStartSpeaking?.();

      // Initialize with first phrase
      currentPhraseIndexRef.current = 0;
      onPhraseChange?.(0);

      controller = new AbortController();
      lastRequestRef.current = controller;

      tempFilePathRef.current = `${RNFS.CachesDirectoryPath}/tts_${Date.now()}.mp3`;
      await RNFS.writeFile(tempFilePathRef.current, "", "base64");

      const response = await fetch(`${BASE_URL}/stream-tts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cleanText: plainText,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText}`);
      }

      const responseData = await response.blob();
      const arrayBuffer = await new Response(responseData).arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      await RNFS.writeFile(
        tempFilePathRef.current,
        Buffer.from(uint8Array).toString("base64"),
        "base64",
      );

      setIsLoading(false);

      soundRef.current = new Sound(tempFilePathRef.current, "", (error) => {
        if (error) {
          console.error("Sound initialization error:", error);
          stopAudioPlayback();
          return;
        }

        const totalDuration = soundRef.current?.getDuration() || 0;
        // Calculate phrase positions in the plain text
        const phrasePositions = [];
        let currentPos = 0;
        for (const phrase of phrases) {
          const pos = plainText.indexOf(phrase, currentPos);
          if (pos !== -1) {
            phrasePositions.push({
              start: pos,
              end: pos + phrase.length,
              index: phrasePositions.length,
            });
            currentPos = pos + phrase.length;
          }
        }

        // Calculate approximate timings based on text position ratios
        const totalChars = plainText.length;
        const phraseTimings = phrasePositions.map((pos) => ({
          ...pos,
          startTime: (pos.start / totalChars) * totalDuration,
          endTime: (pos.end / totalChars) * totalDuration,
        }));

        let currentPhrase = 0;
        const updateInterval = setInterval(() => {
          if (!soundRef.current?.isPlaying()) {
            clearInterval(updateInterval);
            return;
          }

          soundRef.current?.getCurrentTime((currentTime) => {
            // Find which phrase we're in based on time
            while (
              currentPhrase < phraseTimings.length &&
              currentTime > phraseTimings[currentPhrase].endTime
            ) {
              currentPhrase++;
            }

            if (
              currentPhrase < phraseTimings.length &&
              currentPhrase !== currentPhraseIndexRef.current
            ) {
              currentPhraseIndexRef.current = currentPhrase;
              onPhraseChange?.(currentPhrase);
            }
          });
        }, 100);

        soundRef.current?.play((success) => {
          clearInterval(updateInterval);
          stopAudioPlayback();
        });
      });
    } catch (error) {
      console.error("TTS Error:", error);
      await stopAudioPlayback();
    }
  };

  const stopAudioPlayback = async () => {
    if (!isSpeakingRef.current) return;

    try {
      if (lastRequestRef.current) {
        lastRequestRef.current.abort();
        lastRequestRef.current = null;
      }

      if (soundRef.current) {
        soundRef.current.stop(() => {
          soundRef.current?.release();
          soundRef.current = null;
        });
      }

      if (tempFilePathRef.current) {
        try {
          await RNFS.unlink(tempFilePathRef.current);
        } catch (e) {
          console.warn("Error deleting temp file:", e);
        }
        tempFilePathRef.current = null;
      }

      isSpeakingRef.current = false;
      setIsSpeaking(false);
      setIsLoading(false);
      onStopSpeaking?.();
      onPhraseChange?.(-1);
      currentPhraseIndexRef.current = -1;
    } catch (error) {
      console.error("Error stopping audio playback:", error);
    }
  };

  useEffect(() => {
    if (autoSpeak && text) {
      handleTextToSpeech(text);
    }
  }, [autoSpeak, text, language]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      stopAudioPlayback();
    };
  }, []);

  const handlePress = () => {
    if (speakOnPress && text) {
      handleTextToSpeech(text);
    }
    props.onPress?.();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      style={props.style}
      disabled={!text || isLoading}
      {...rest}
    >
      {props.children}
    </TouchableOpacity>
  );
});

export default TTSSpeakerNew;
