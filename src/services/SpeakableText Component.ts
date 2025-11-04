// services/TextToSpeech.ts
import Tts from "react-native-tts";

class TextToSpeech {
  private isSpeaking: boolean = false;

  constructor() {
    this.initialize();
  }

  private initialize = async () => {
    try {
      await Tts.setDefaultRate(0.35);
      await Tts.setDefaultPitch(0.95);

      const voices = await Tts.voices();
      const indianMaleVoice = voices.find(
        (voice) =>
          (voice.language.startsWith("en-IN") && voice.name.toLowerCase().includes("male")) ||
          voice.language.startsWith("en-IN") ||
          (voice.language.startsWith("en-") && voice.name.toLowerCase().includes("male")),
      );

      if (indianMaleVoice) {
        await Tts.setDefaultVoice(indianMaleVoice.id);
      }
    } catch (error) {
      console.error("Error initializing TTS:", error);
    }
  };

  speak = async (text: string) => {
    if (this.isSpeaking) {
      this.stop();
      return;
    }

    try {
      this.isSpeaking = true;
      await Tts.speak(text);
    } catch (error) {
      console.error("Error speaking text:", error);
      this.isSpeaking = false;
    }
  };

  stop = () => {
    Tts.stop();
    this.isSpeaking = false;
  };

  addFinishListener = (callback: () => void) => {
    Tts.addEventListener("tts-finish", callback);
    Tts.addEventListener("tts-cancel", callback);
  };

  removeFinishListener = (callback: () => void) => {
    Tts.removeEventListener("tts-finish", callback);
    Tts.removeEventListener("tts-cancel", callback);
  };
}

export const textToSpeech = new TextToSpeech();
