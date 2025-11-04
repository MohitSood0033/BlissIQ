import React, { useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { Svg, Rect } from "react-native-svg";

const CourseProgressCardHome = ({ totalCourses = 10, completedCourses = 4 }) => {
  const progress = totalCourses > 0 ? completedCourses / totalCourses : 0;

  // Animated progress bar
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(progress, { duration: 1000 });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  return (
    <Animated.View style={[styles.card, styles.shadow]}>
      <Text style={styles.title}>📚 My Courses</Text>
      <View style={styles.statsContainer}>
        <Text style={styles.stats}>Total: {totalCourses}</Text>
        <Text style={styles.stats}>Completed: {completedCourses}</Text>
        <Text style={styles.stats}>In Progress: {totalCourses - completedCourses}</Text>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <Svg height="10" width="100%">
          <Rect x="0" y="0" width="100%" height="10" fill="#e0e0e0" rx="5" />
          <Animated.View style={[styles.progressBar, animatedStyle]} />
        </Svg>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    alignItems: "center",
    marginVertical: 16,
  },
  shadow: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 10,
  },
  stats: {
    fontSize: 14,
    color: "#555",
  },
  progressBarContainer: {
    width: "100%",
    height: 10,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#e0e0e0",
  },
  progressBar: {
    height: 10,
    backgroundColor: "#4CAF50",
    position: "absolute",
    left: 0,
    top: 0,
    borderRadius: 5,
  },
});

export default CourseProgressCardHome;
