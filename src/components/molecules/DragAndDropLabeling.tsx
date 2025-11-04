import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import Svg, { Line } from "react-native-svg";
import Draggable from "react-native-draggable";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import apiConfig from "@utils/apiConfig";
const { width, height } = Dimensions.get("window");
const IMAGE_WIDTH = width * 0.9;
const IMAGE_HEIGHT = height * 0.5;

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const DragAndDropLabeling = ({ data, onAllCorrect }) => {
  const { heading, image, annotations, imageKey } = data || {};

  const [loadedImage, setLoadedImage] = useState(null);
  const [placements, setPlacements] = useState({});
  const [imageUrl, setImageUrl] = useState("");
  const [draggableOptions, setDraggableOptions] = useState([]);
  const [isCorrect, setIsCorrect] = useState(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [originalDimensions, setOriginalDimensions] = useState({ width: 0, height: 0 });
  const [imageContainerLayout, setImageContainerLayout] = useState({ x: 0, y: 0 });

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  console.log("AllData", data);
  const DROP_ZONE_RADIUS = 50; // Increased from 40 to make dropping easier
  const DROP_ZONE_VERTICAL_OFFSET = 50; // New constant for the downward adjustment
  useEffect(() => {
    const fetchImage = async () => {
      if (imageKey) {
        try {
          setLoadingImage(true);
          const response = await fetch(`${BASE_URL}/get-image?imageId=${imageKey}`, {
            method: "GET",
            headers: {
              authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          const result = await response.json();
          if (result?.dataUrl) {
            setImageUrl(result.dataUrl);
            setLoadedImage(result.dataUrl);
          }
        } catch (error) {
          console.error("Error fetching image:", error);
        } finally {
          setLoadingImage(false);
        }
      }
    };

    fetchImage();

    if (annotations && Array.isArray(annotations)) {
      setDraggableOptions(annotations.map((ann) => ann.text));
    }
  }, [imageKey, annotations]);

  const scaleX = (x) => {
    if (!originalDimensions.width) return x;
    return (x / originalDimensions.width) * IMAGE_WIDTH;
  };

  const scaleY = (y) => {
    if (!originalDimensions.height) return y;
    return (y / originalDimensions.height) * IMAGE_HEIGHT;
  };
  const DROP_ADJUSTMENT = 0; // Increase to lower the drop detection area
  const resetPlacements = () => {
    setPlacements({});
    setDraggableOptions(annotations.map((ann) => ann.text));
    setIsCorrect(null);
  };
  const handleDrop = (x, y, text) => {
    // Adjust coordinates relative to image container
    const adjustedX = x - imageContainerLayout.x - 50;
    const adjustedY = y - imageContainerLayout.y - 50; // Shift drop detection downward

    let closestDropZone = null;
    let minDistance = Infinity;

    annotations.forEach((blank) => {
      const dropX = scaleX(blank.endX);
      const dropY = scaleY(blank.endY);

      // Calculate distance between drop point and drop zone
      const distance = Math.sqrt(Math.pow(adjustedX - dropX, 2) + Math.pow(adjustedY - dropY, 2));

      // If within DROP_ZONE_RADIUS and closest so far
      if (distance < DROP_ZONE_RADIUS && distance < minDistance) {
        minDistance = distance;
        closestDropZone = blank;
      }
    });

    if (closestDropZone && !placements[closestDropZone.id]) {
      setPlacements((prev) => ({ ...prev, [closestDropZone.id]: text }));
      setDraggableOptions((prevOptions) => prevOptions.filter((item) => item !== text));

      // Check if all inputs are correct
      const updatedInputs = { ...placements, [closestDropZone.id]: text };
      const allCorrect = annotations.every((ann) => updatedInputs[ann.id] === ann.text);
      if (Object.keys(updatedInputs).length === annotations.length) {
        setIsCorrect(allCorrect);

        // ✅ Call the parent function when all are correct
        if (allCorrect && onAllCorrect) {
          onAllCorrect();
        }
      }
    }
  };

  const screenWidth = Dimensions.get("window").width;
  const spacing = 80;
  const totalWidth = draggableOptions.length * spacing;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{heading}</Text>

      {/* Image & Drop Area */}
      <View
        style={styles.imageContainer}
        onLayout={(event) => {
          const { x, y } = event.nativeEvent.layout;
          setImageContainerLayout({ x, y });
        }}
      >
        {loadingImage ? (
          <ActivityIndicator size="large" color="#007BFF" />
        ) : loadedImage ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="contain"
            onLoad={(e) => {
              const { width, height } = e.nativeEvent.source;
              console.log("Image loaded with dimensions:", width, height);
              setOriginalDimensions({ width, height });
            }}
          />
        ) : (
          <Text style={styles.noImageText}>No image available</Text>
        )}

        {/* SVG Lines for Matches */}
        <Svg height="100%" width="100%" style={styles.svg}>
          {annotations?.map((blank) => {
            if (placements[blank.id]) {
              return (
                <Line
                  key={blank.id}
                  x1={scaleX(blank.startX)}
                  y1={scaleY(blank.startY)}
                  x2={scaleX(blank.endX)}
                  y2={scaleY(blank.endY)}
                  stroke="black"
                  strokeWidth="2"
                />
              );
            }
            return null;
          })}
        </Svg>

        {/* Drop Zones - Now properly centered on target points */}
        {annotations?.map((blank) => {
          const scaledEndX = scaleX(blank.endX);
          const scaledEndY = scaleY(blank.endY);

          // Only render drop zone if it's within image bounds
          if (
            scaledEndX >= 0 &&
            scaledEndX <= IMAGE_WIDTH &&
            scaledEndY >= 0 &&
            scaledEndY <= IMAGE_HEIGHT
          ) {
            return (
              <View
                key={blank.id}
                style={[
                  styles.dropZone,
                  {
                    top: scaledEndY - 20, // Reduced offset for better positioning
                    left: scaledEndX - 40, // Center the drop zone horizontally
                    backgroundColor: placements[blank.id]
                      ? "transparent"
                      : "rgba(221, 221, 221, 0.7)",
                  },
                ]}
              >
                <Text style={styles.dropText}>{placements[blank.id] || "Drop Here"}</Text>
              </View>
            );
          }
          return null;
        })}
      </View>

      {/* Draggable Words */}
      <View style={styles.draggableContainer}>
        {draggableOptions.map((word, index) => {
          const itemsPerRow = Math.floor(screenWidth / 100); // Adjust spacing
          const row = Math.floor(index / itemsPerRow);
          const col = index % itemsPerRow;

          return (
            <Draggable
              key={word}
              x={col * 100} // Adjust X position
              y={row * 60} // Adjust Y position for new rows
              shouldReverse={true}
              renderSize={0}
              onDragRelease={(event, gestureState) =>
                handleDrop(gestureState.moveX, gestureState.moveY, word)
              }
            >
              <View style={[styles.wordBox]}>
                <Text style={{ color: "black", fontFamily: fontFamily.medium }}>{word}</Text>
              </View>
            </Draggable>
          );
        })}
      </View>

      {/* Feedback Message */}
      {/* {isCorrect !== null && (
        <View style={[styles.feedbackBox, isCorrect ? styles.correct : styles.incorrect]}>
          <Text style={styles.feedbackText}>
            {isCorrect ? "✅ Correct! Well done!" : "❌ Incorrect. Try again!"}
          </Text>
        </View>
      )}
      {!isCorrect && isCorrect !== null && (
        <TouchableOpacity style={styles.resetButton} onPress={resetPlacements}>
          <Text style={styles.resetButtonText}>Reset</Text>
        </TouchableOpacity>
      )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#303C58",
    textAlign: "center",
  },
  imageContainer: {
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    position: "relative",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 20,
  },
  wordBox: {
    backgroundColor: "#FFF",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#E9EBED",
    borderBottomWidth: 4,
    width: moderateScale(80),
  },

  wordBoxSecondRow: {
    backgroundColor: "#28a745", // Make it green for second row
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  noImageText: {
    color: "red",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
  },
  svg: {
    position: "absolute",
    top: 60,
    left: 0,
    zIndex: 15, // Increased to ensure lines appear above drop zones
  },
  dropZone: {
    position: "absolute",
    width: 80,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#888",
    zIndex: 10, // Lower than SVG zIndex
  },
  dropText: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#333",
  },
  draggableContainer: {
    width: "100%",
    minHeight: height * 0.2,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 10,
  },
  draggableWrapper: {
    flexDirection: "row",
    flexWrap: "wrap", // ✅ Wrap words to new rows
    justifyContent: "center", // ✅ Center align items
    width: "100%",
  },
  draggableItem: {
    margin: 5, // ✅ Add spacing between items
  },
  feedbackBox: {
    marginTop: 20,
    padding: 10,
    borderRadius: 5,
    width: width * 0.8,
    alignItems: "center",
  },
  correct: { backgroundColor: "lightgreen" },
  incorrect: { backgroundColor: "lightcoral" },
  feedbackText: { fontSize: 16, fontWeight: "bold" },
  resetButton: {
    marginTop: 20,
    padding: 10,
    backgroundColor: "#ff4d4d",
    borderRadius: 5,
  },
  resetButtonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default DragAndDropLabeling;
