import Cross from "@assets/Svg/Cross";
import FourSquare from "@assets/Svg/FourSquare";
import React, { useEffect, useRef, useState } from "react";
import { View, Animated, StyleSheet, Pressable, Text } from "react-native";

const AnimatedProgressBar = ({
  currentPage,
  totalPages,
  onPress,
  fourSquare,
  onPressMenu,
  duration, // ⬅️ Passing duration from parent
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [timeLeft, setTimeLeft] = useState(duration ? duration * 60 : null); // Convert minutes to seconds

  // Progress animation effect
  useEffect(() => {
    const progress = currentPage / totalPages;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentPage, totalPages]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft === null) return; // If duration is not provided, skip the timer

    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [timeLeft]);

  // Convert seconds to MM:SS format
  const formatTime = (sec) => {
    const minutes = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const widthInterpolate = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.wrapper}>
      {/* Cross Icon */}
      <Pressable onPress={onPress} style={styles.crossContainer}>
        <Cross />
      </Pressable>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Animated.View style={[styles.progress, { width: widthInterpolate }]}>
          <View style={styles.whiteLineOverlay} />
        </Animated.View>
      </View>

      {/* Timer (Shown only if duration is provided) */}
      {timeLeft !== null && <Text style={styles.timer}>{formatTime(timeLeft)}</Text>}

      {/* FourSquare Icon */}
      {fourSquare && (
        <Pressable style={styles.icon} key="setting" onPress={onPressMenu}>
          <FourSquare />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 10,
  },
  crossContainer: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F2F3F5",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  progressContainer: {
    flex: 1,
    height: 12,
    backgroundColor: "#E9EBED",
    borderRadius: 31,
    overflow: "hidden",
    position: "relative",
  },
  progress: {
    height: "100%",
    backgroundColor: "#51B209",
    borderRadius: 31,
  },
  whiteLineOverlay: {
    position: "absolute",
    top: 2,
    left: 9,
    right: 9,
    height: 4,
    backgroundColor: "white",
    opacity: 0.2,
    borderRadius: 32,
  },
  timer: {
    marginLeft: 10,
    color: "#3A86FF",
    fontSize: 16,
    fontWeight: "bold",
  },
  icon: {
    marginLeft: 10,
    padding: 8,
  },
});

export default AnimatedProgressBar;
