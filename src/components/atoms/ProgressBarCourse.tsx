import TrophyIcon from "@assets/Svg/Trophy";
import TrophyHome from "@assets/Svg/TrophyHome";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import React, { useEffect, useRef } from "react";
import { View, Text, Animated, StyleSheet } from "react-native";

const ProgressBarCourse = ({ percentage = 0 }) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Ensure percentage is between 0 and 100
    const clampedPercentage = Math.min(Math.max(percentage, 0), 100);

    Animated.timing(progressAnim, {
      toValue: clampedPercentage,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const widthInterpolate = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.progressText}>
          <Text style={styles.boldText}>{percentage}%</Text>
        </Text>
        <TrophyHome width={24} height={24} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBar}>
        <Animated.View style={[styles.progressFill, { width: widthInterpolate }]}>
          <View style={styles.whiteLineOverlay} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressText: {
    fontSize: 14,
    color: "#596379",
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(0.028),
  },
  boldText: {
    fontFamily: fontFamily.bold,
    color: "#303C58",
  },
  progressBar: {
    width: "100%",
    height: 12,
    backgroundColor: "#E9EBED",
    borderRadius: 31,
    overflow: "hidden",
    position: "relative",
  },
  progressFill: {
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
});

export default ProgressBarCourse;
