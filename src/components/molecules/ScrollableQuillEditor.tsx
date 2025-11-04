import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  TextStyle,
  TouchableOpacity,
} from "react-native";
import RenderHtml, { HTMLElementModel, HTMLContentModel } from "react-native-render-html";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import ScrollableQuillTTSSpeaker from "./ScrollableQuillTTSSpeaker";
import LanguageToggle from "@components/atoms/LanguageToggle";
import ListenButton from "@components/atoms/ListenButton";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

const ScrollableQuillEditor = forwardRef(
  ({ content, newId, token, isActive, shouldStop, onStartSpeaking, onStopSpeaking }, ref) => {
    const { width } = useWindowDimensions();
    const contentWidth = width - moderateScale(16);
    const ttsSpeakerRef = useRef(null);
    const { userData } = useSelector((state: RootState) => state.auth);

    const [language, setLanguage] = useState("en");
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [displayContent, setDisplayContent] = useState("");
    const [currentSentenceIndex, setCurrentSentenceIndex] = useState(-1);
    const [originalContent, setOriginalContent] = useState(content);
    const [detectedLanguage, setDetectedLanguage] = useState("en");
    const [detectedLanguageCode, setDetectedLanguageCode] = useState("en");

    useImperativeHandle(ref, () => ({
      stopTTS: () => {
        if (isSpeaking || isLoading) {
          ttsSpeakerRef.current?.stop();
          setIsSpeaking(false);
          setIsLoading(false);
          setCurrentSentenceIndex(-1);
          setDisplayContent(buildHtmlWithSentenceSpans(content, -1));
        }
      },
    }));

    // Function to detect language from API
    const detectLanguage = async (textContent: string) => {
      console.log("Input text:", textContent, "Token:", token);

      try {
        // ✅ 1. Check for token before making API call
        if (!userData) {
          console.warn("No token found, skipping API call.");
          return "en"; // fallback
        }

        // ✅ 2. Extract plain text from HTML
        const plainText = textContent.replace(/<[^>]*>/g, "").trim();
        if (!plainText) {
          console.warn("No text provided for detection, defaulting to 'en'");
          return "en";
        }

        // ✅ 3. Call API with token
        const response = await fetch("https://blisiq.com/api/get-text-language", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${userData}`, // lowercase is safer
          },
          body: JSON.stringify({
            text: plainText.substring(0, 1000), // limit to 1000 chars
          }),
        });

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`);
        }

        // ✅ 4. Parse response
        const data = await response.json();
        console.log("Detected language:", data);

        if (data.languageCode) {
          setDetectedLanguage(data.languageCode);
          setDetectedLanguageCode(data?.languageCode);
          return data.languageCode;
        }
      } catch (error) {
        console.error("Error detecting language:", error);
      }

      // ✅ 5. Always return a fallback
      return "en";
    };

    const baseFontStyle: TextStyle = {
      fontFamily: fontFamily.regular,
      includeFontPadding: false,
      textAlignVertical: "center" as const,
    };

    const customHTMLElementModels = {
      br: HTMLElementModel.fromCustomModel({
        tagName: "br",
        contentModel: HTMLContentModel.block,
      }),
    };

    const htmlStyles = StyleSheet.create({
      qlSizeSmall: {
        ...baseFontStyle,
        fontSize: 14,
        lineHeight: 18,
        paddingVertical: 2,
      },
      qlSizeNormal: {
        ...baseFontStyle,
        fontSize: 16,
        lineHeight: 20,
        fontFamily: fontFamily.regular,
      },
      qlSizeLarge: {
        ...baseFontStyle,
        fontSize: 18,
        lineHeight: 24,
        fontFamily: fontFamily.bold,
      },
      qlSizeHuge: {
        ...baseFontStyle,
        fontSize: 22,
        lineHeight: 28,
      },
      qlAlignCenter: {
        textAlign: "center",
        lineHeight: undefined,
      },
      qlAlignRight: {
        textAlign: "right",
        lineHeight: undefined,
      },
    });

    const tagsStyles = {
      p: {
        ...baseFontStyle,
        fontSize: 16,
        lineHeight: 22,
        color: "#333",
        marginBottom: 2,
      },
      strong: {
        ...baseFontStyle,
        fontFamily: fontFamily.bold,
        fontWeight: "normal",
      },
      span: {
        ...baseFontStyle,
        fontSize: 14,
      },
      em: {
        ...baseFontStyle,
        fontStyle: "italic",
      },
      u: {
        ...baseFontStyle,
        textDecorationLine: "underline",
      },
      s: {
        ...baseFontStyle,
        textDecorationLine: "line-through",
      },
      ul: {
        marginLeft: 12,
        marginBottom: 8,
      },
      ol: {
        marginLeft: 12,
        marginBottom: 8,
      },
      li: {
        ...baseFontStyle,
        marginBottom: 6,
        fontSize: 14,
        lineHeight: 20,
      },
      h1: {
        ...baseFontStyle,
        fontSize: 22,
        fontFamily: fontFamily.bold,
        marginBottom: 8,
        marginTop: 8,
        lineHeight: 28,
      },
      h2: {
        ...baseFontStyle,
        fontSize: 18,
        fontFamily: fontFamily.bold,
        marginBottom: 6,
        marginTop: 6,
        lineHeight: 24,
      },
      h3: {
        ...baseFontStyle,
        fontSize: 16,
        fontFamily: fontFamily.bold,
        marginBottom: 6,
        marginTop: 6,
        lineHeight: 22,
      },
      blockquote: {
        ...baseFontStyle,
        paddingLeft: 8,
        borderLeftWidth: 2,
        borderLeftColor: "#ccc",
        marginBottom: 8,
        marginTop: 8,
        fontStyle: "italic",
        color: "#555",
        lineHeight: 22,
      },
    };

    const classesStyles = {
      "ql-size-small": htmlStyles.qlSizeSmall,
      "ql-size-normal": htmlStyles.qlSizeNormal,
      "ql-size-large": htmlStyles.qlSizeLarge,
      "ql-size-huge": htmlStyles.qlSizeHuge,
      "ql-align-center": htmlStyles.qlAlignCenter,
      "ql-align-right": htmlStyles.qlAlignRight,
    };

    const extractSentences = (html: string) => {
      if (!html) return [];

      // Include p, h1-h6, li
      const blocks = html.match(/<(p|h[1-6]|li)[^>]*>(.*?)<\/\1>/gis) || [];
      let sentences: string[] = [];

      blocks.forEach((block) => {
        const tagMatch = block.match(/<(p|h[1-6]|li)/i);
        if (!tagMatch) return;

        const tag = tagMatch[1].toLowerCase();

        let inner = block
          .replace(/<img[^>]*>/gi, "IMG_PLACEHOLDER")
          .replace(/&nbsp;/gi, " ")
          .replace(/<br\s*\/?>/gi, " ")
          .replace(/<\/?br\s*\/?>/gi, " ");

        inner = inner.replace(/<\/?[^>]+(>|$)/g, "").trim();
        if (!inner) return;

        // Headings and li are treated as one sentence each
        if (tag.startsWith("h") || tag === "li") {
          sentences.push(inner);
          return;
        }

        // For paragraphs, split into sentences
        const sArr = inner
          .split(/(?<!\b\w)\.(?!\d|\w\.)/g)
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
          .map((s) => (/[a-zA-Z0-9]$/.test(s) ? s + "." : s));

        sentences = sentences.concat(sArr);
      });

      return sentences;
    };

    const sentences = useMemo(() => extractSentences(content || ""), [content]);

    const buildHtmlWithSentenceSpans = (html: string, highlightIndex = -1) => {
      if (!html) return "";
      let sentenceCounter = 0;

      let structuredHtml = html.replace(/<br\s*\/?>/gi, "<br/>");

      structuredHtml = structuredHtml.replace(
        /<(p|h[1-6]|li)([^>]*)>(.*?)<\/\1>/gis,
        (match, tag, attrs, inner) => {
          let cleanInner = inner.replace(/<br\s*\/?>/gi, " ").trim();
          if (!cleanInner) return "";

          const imgMatches = cleanInner.match(/<img[^>]*>/gi) || [];
          let tempInner = cleanInner.replace(/<img[^>]*>/gi, "IMG_PLACEHOLDER");

          // Headings and li are treated as single sentence
          const sentenceArray =
            tag === "li" || tag.startsWith("h")
              ? [tempInner]
              : tempInner
                  .split(/(?<!\b\w)\.(?!\d|\w\.)/g)
                  .map((s) => s.trim())
                  .filter(Boolean)
                  .map((s) => (/[a-zA-Z0-9]$/.test(s) ? s + "." : s));

          const wrappedContent = sentenceArray
            .map((sentence) => {
              const bg = sentenceCounter === highlightIndex ? "background-color:#FFF9C4;" : "";
              const span = `<span data-sentence-id="${sentenceCounter}" style="${bg}padding:2px;border-radius:2px;display:inline-block;">${sentence}</span>`;
              sentenceCounter++;
              return span;
            })
            .join(" ");

          let finalContent = wrappedContent;
          imgMatches.forEach((imgTag) => {
            finalContent = finalContent.replace("IMG_PLACEHOLDER", imgTag);
          });

          return `<${tag}${attrs}>${finalContent}</${tag}>`;
        },
      );

      return structuredHtml;
    };

    useEffect(() => {
      if (shouldStop && (isSpeaking || isLoading)) {
        ttsSpeakerRef.current?.stop();
        setIsSpeaking(false);
        setIsLoading(false);
        setCurrentSentenceIndex(-1);
        setDisplayContent(buildHtmlWithSentenceSpans(content, -1));
      }
    }, [shouldStop, isSpeaking, isLoading, content]);

    useEffect(() => {
      const initializeContent = async () => {
        setOriginalContent(content);
        setDisplayContent(buildHtmlWithSentenceSpans(content || "", -1));
        setCurrentSentenceIndex(-1);

        // Detect language when content changes
        if (content) {
          const detectedLang = await detectLanguage(content);
          setLanguage(detectedLang); // Set the detected language
        }
      };

      initializeContent();
    }, [content, newId]);
    console.log("detect", detectedLanguage);

    const handleSentenceTap = (index) => {
      const idx = parseInt(index, 10);
      if (isNaN(idx)) return;

      setCurrentSentenceIndex(idx);
      setDisplayContent(buildHtmlWithSentenceSpans(content, idx));
      ttsSpeakerRef.current?.speak(sentences.join(" "), idx);
    };

    const handleSpeakPress = () => {
      if (!ttsSpeakerRef.current) return;

      if (isSpeaking || isLoading) {
        ttsSpeakerRef.current.stop();
        setIsSpeaking(false);
        setIsLoading(false);
        setCurrentSentenceIndex(-1);
        setDisplayContent(buildHtmlWithSentenceSpans(content, -1));
        onStopSpeaking && onStopSpeaking();
      } else {
        setIsLoading(true);
        setCurrentSentenceIndex(-1);
        ttsSpeakerRef.current.speak(sentences.join(" "), 0);
        onStartSpeaking && onStartSpeaking();
      }
    };

    const onTtsSentenceChange = (index) => {
      setCurrentSentenceIndex(index);
      setDisplayContent(buildHtmlWithSentenceSpans(content, index));
    };

    const handleLanguageChange = (newLanguage: string) => {
      if (isSpeaking) {
        ttsSpeakerRef.current?.stop();
        setIsSpeaking(false);
      }

      setLanguage(newLanguage);
    };

    return (
      <View style={styles.container}>
        <ScrollableQuillTTSSpeaker
          ref={ttsSpeakerRef}
          sentences={sentences}
          language={language} // Use detected language
          token={token}
          autoSpeak={false}
          speakOnPress={false}
          onStartSpeaking={() => {
            setIsSpeaking(true);
            setIsLoading(false);
          }}
          onStopSpeaking={() => {
            setIsSpeaking(false);
            setCurrentSentenceIndex(-1);
            setIsLoading(false);
            setDisplayContent(buildHtmlWithSentenceSpans(content, -1));
          }}
          onSentenceChange={onTtsSentenceChange}
        />

        <View style={styles.languageToggleContainer}>
          <LanguageToggle
            selected={language}
            onSelect={handleLanguageChange}
            detectedLanguage={detectedLanguage}
          />
          <ListenButton isSpeaking={isSpeaking} onPress={handleSpeakPress} isLoading={isLoading} />
        </View>

        <TouchableOpacity activeOpacity={0.9} style={styles.touchableContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContainer}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.contentContainer}>
              <RenderHtml
                contentWidth={contentWidth}
                source={{ html: displayContent }}
                tagsStyles={tagsStyles}
                classesStyles={classesStyles}
                enableExperimentalPercentWidth={true}
                customHTMLElementModels={customHTMLElementModels}
                baseStyle={{
                  fontFamily: fontFamily.regular,
                  fontSize: 14,
                  lineHeight: 22,
                  color: "#333",
                  flexShrink: 1,
                }}
                systemFonts={[fontFamily.regular, fontFamily.bold]}
                renderersProps={{
                  span: {
                    onPress: (_, htmlAttribs) => handleSentenceTap(htmlAttribs["data-sentence-id"]),
                  },
                  img: { enableExperimentalPercentWidth: true },
                }}
              />
            </View>
          </ScrollView>
        </TouchableOpacity>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  languageToggleContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: moderateScale(8),
    marginBottom: moderateScale(8),
  },
  scrollView: {
    flex: 1,
    marginBottom: moderateScale(10),
  },
  scrollContainer: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(8),
  },
  touchableContainer: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    paddingBottom: moderateScale(20),
  },
});

export default ScrollableQuillEditor;
