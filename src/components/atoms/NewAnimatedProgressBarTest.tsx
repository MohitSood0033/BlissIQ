import React, { useEffect, useRef, useState } from "react";
import { View, Animated, StyleSheet, Pressable, Text } from "react-native";
import Cross from "@assets/Svg/Cross";
import FourSquare from "@assets/Svg/FourSquare";

const NewAnimatedProgressBarTest = ({
  currentPage,
  totalPages,
  onPress,
  fourSquare,
  onPressMenu,
  duration, // in minutes
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [timeLeft, setTimeLeft] = useState(duration ? duration * 60 : null); // seconds

  // Animate progress bar
  useEffect(() => {
    const progress = currentPage / totalPages;
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [currentPage, totalPages]);

  // Countdown logic
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);

  const formatTime = (sec) => {
    const min = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(min).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const widthInterpolate = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });
  return (
    <View>
      <View style={styles.headerContainer}>
        <Pressable onPress={onPress} style={styles.iconCircle}>
          <Cross />
        </Pressable>

        <View style={styles.timeBox}>
          <Text style={styles.timeLabel}>Time left:</Text>
          <Text style={styles.timeValue}>{formatTime(timeLeft || 0)}</Text>
        </View>

        <Pressable onPress={onPressMenu} style={styles.iconCircle}>
          <FourSquare />
        </Pressable>
      </View>

      <View style={styles.progressBarContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: widthInterpolate,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  timeBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F2F3F5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  timeLabel: {
    color: "#8C8C8C",
    fontSize: 14,
    marginRight: 4,
  },
  timeValue: {
    color: "#3A86FF",
    fontSize: 16,
    fontWeight: "700",
  },
  progressBarContainer: {
    height: 4,
    width: "100%",
    backgroundColor: "#E5E7EB", // Light gray background bar
    marginTop: 4,
    borderRadius: 2,
    overflow: "hidden",
  },

  progressBar: {
    height: 4,
    backgroundColor: "#3A86FF", // Active progress color
    borderRadius: 2,
  },
});

export default NewAnimatedProgressBarTest;
