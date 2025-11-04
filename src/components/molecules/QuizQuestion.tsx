import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  ScrollView,
  FlatList,
  Dimensions,
  useWindowDimensions,
} from "react-native";
import Checked from "@assets/Svg/Checked";
import Uncheck from "@assets/Svg/Uncheck";
import { RootState } from "@redux/store";
import { useSelector } from "react-redux";
import RenderHtml from "react-native-render-html";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import apiConfig from "@utils/apiConfig";

const { width, height } = Dimensions.get("window"); // Get screen size

const QuizScreen = ({ questionData, questionIndex, selectedOption, onSelectOption, timeLeft }) => {
  if (!questionData) return <Text>Loading...</Text>;

  const { userData } = useSelector((state: RootState) => state.auth);
  const BASE_URL = `${apiConfig.BASE_URL}/api`;

  const [loadingImage, setLoadingImage] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [optionImages, setOptionImages] = useState({}); // Store option images
  const token = userData;
  const { width } = useWindowDimensions();
  console.log("questionData", questionData);

  useEffect(() => {
    const fetchImage = async () => {
      setImageUrl(null);
      if (!questionData?.image_key) return;

      try {
        setLoadingImage(true);
        const response = await fetch(`${BASE_URL}/get-image?imageId=${questionData.image_key}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        const result = await response.json();
        if (result?.dataUrl) setImageUrl(result.dataUrl);
      } catch (error) {
        console.error("Failed to load question image", error);
      } finally {
        setLoadingImage(false);
      }
    };

    fetchImage();
  }, [questionData.image_key, token]);

  useEffect(() => {
    const fetchOptionImages = async () => {
      const optionsWithImages = questionData.options?.filter((opt) => opt.imageKey) || [];
      if (optionsWithImages.length === 0) return;

      const newOptionImages = {};

      await Promise.all(
        optionsWithImages.map(async (option) => {
          try {
            const response = await fetch(`${BASE_URL}/get-image?imageId=${option.imageKey}`, {
              method: "GET",
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            });
            const result = await response.json();
            if (result?.dataUrl) {
              newOptionImages[option.id] = result.dataUrl;
            }
          } catch (error) {
            console.error(`Failed to load image for option ${option.id}`, error);
          }
        }),
      );

      setOptionImages((prev) => ({ ...prev, ...newOptionImages }));
    };

    fetchOptionImages();
  }, [questionData.options, token]);

  const options = questionData.options || [];
  const useGrid = options.every((opt) => opt.text.length <= 15);
  const hasManyOptions = options.length > 4;
  console.log("dudu", questionData?.answer_type);
  const baseFontStyle: TextStyle = {
    fontFamily: fontFamily.regular,
    includeFontPadding: false,
    textAlignVertical: "center" as const,
  };

  // HTML styles with Poppins font family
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
      // fontWeight: "bold",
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

  // Tags styles with Poppins font family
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
  return (
    <View style={styles.container}>
      {/* Header remains the same */}
      <View style={styles.header}>
        <Text style={styles.questionNumber}>Question {questionIndex + 1}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.contentContainer}>
          <RenderHtml
            contentWidth={width * 0.98}
            source={{ html: questionData?.text || "" }}
            tagsStyles={tagsStyles}
            classesStyles={classesStyles}
            enableExperimentalPercentWidth={true}
            baseStyle={{
              fontFamily: fontFamily.regular,
              fontSize: 14,
              lineHeight: 22,
              color: "#333",
            }}
            // Add this to make text selectable (helps with touch detection)
            systemFonts={[fontFamily.regular, fontFamily.bold]}
          />
          {loadingImage ? (
            <ActivityIndicator size="large" color="#4FAAFD" style={styles.loader} />
          ) : (
            imageUrl && (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.questionImage}
                  resizeMode="contain"
                />
              </View>
            )
          )}
        </View>

        <View
          style={[
            styles.optionsWrapper,
            useGrid ? styles.optionsWrapperGrid : styles.optionsWrapperList,
          ]}
        >
          <FlatList
            scrollEnabled={false}
            data={options}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={styles.optionsContainer}
            renderItem={({ item, index }) => {
              const isMultiple = questionData?.answer_type === "multiple";
              const selected = isMultiple
                ? Array.isArray(selectedOption)
                  ? selectedOption
                  : []
                : selectedOption;

              const isSelected = isMultiple ? selected.includes(item.id) : selected === index;
              const optionImageUrl = optionImages[item.id];

              const handlePress = () => {
                if (isMultiple) {
                  if (isSelected) {
                    onSelectOption(selected?.filter((id) => id !== item.id));
                  } else {
                    onSelectOption([...selected, item.id]);
                  }
                } else {
                  onSelectOption(index);
                }
              };

              return (
                <TouchableOpacity
                  style={[styles.optionContainer, isSelected && styles.selectedOption]}
                  onPress={handlePress}
                >
                  {isMultiple &&
                    (isSelected ? <Checked fill={"#4FAAFD"} /> : <Uncheck fill={"#E9EBED"} />)}

                  {optionImageUrl ? (
                    <View style={styles.optionImageContainer}>
                      <Image
                        source={{ uri: optionImageUrl }}
                        style={styles.optionImage}
                        resizeMode="contain"
                      />
                    </View>
                  ) : null}

                  <Text style={styles.optionText}>{item.text}</Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  htmlContainer: {
    marginVertical: 0,
    paddingVertical: 0,
  },
  optionImageContainer: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 4,
    overflow: "hidden",
  },
  optionImage: {
    width: "100%",
    height: "100%",
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
    backgroundColor: "#FFFFFF",
  },
  contentContainer: {
    flex: 1, // Takes remaining space
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  questionNumber: {
    fontSize: moderateScale(16),
    fontWeight: "bold",
    color: "#374151",
  },
  timer: {
    fontSize: 16,
    fontWeight: "600",
    color: "#F5734A",
  },
  scrollContainer: {
    // flexGrow: 1,
    paddingBottom: 40, // Less padding to avoid pushing options too far down
  },
  imageContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    maxHeight: height * 0.25, // ✅ Ensures image doesn’t take too much space
    overflow: "hidden",
  },
  questionImage: {
    width: "100%",
    height: "100%",
    borderRadius: 8,
  },
  loader: {
    marginVertical: 10,
  },
  optionContainer: {
    minHeight: 50,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E9EBED",
    backgroundColor: "#FFF",
    marginVertical: 6,
    // marginHorizontal: 5,
    borderBottomWidth: 4,
  },
  optionText: {
    fontSize: 16,
    color: "#303C58",
    flexShrink: 1,
    fontFamily: fontFamily.medium,
  },
  selectedOption: {
    borderColor: "#4FAAFD",
    backgroundColor: "#F0F8FF",
  },
  rowWrapper: {
    flex: 1,
    justifyContent: "space-between",
  },
  gridOption: {
    width: width / 2 - 30,
    justifyContent: "center",
  },
  optionsWrapperGrid: {
    // Grid layout sticks to bottom
    // position: "absolute",
    // bottom: 0,
    // left: 16,
    // right: 16,
  },
  optionsWrapperList: {
    // List layout has normal flow with margin
    marginTop: 10,
  },
  // optionsWrapperMany: {
  //   // When many options, ensure they're scrollable
  //   maxHeight: height * 0.4,
  // },
  optionsContainer: {
    // paddingBottom: moderateScale(140),
  },
});

// Custom Styles for HTML Renderer ✅
const htmlStyles = {
  body: {
    margin: 0,
    padding: 0,
  },
  p: {
    fontSize: 16,
    fontWeight: "600",
    color: "#303C58",
    margin: 5,
    padding: 0,
    marginBottom: 8, // Add only if you want some spacing between paragraphs
  },
  div: {
    margin: 0,
    padding: 0,
  },
  // Add other tags you might encounter
  br: {
    height: 0, // Reduce <br> tag height
  },
};

export default QuizScreen;
