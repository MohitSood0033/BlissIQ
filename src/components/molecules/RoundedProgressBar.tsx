import React from "react";
import { View, StyleSheet } from "react-native";

const RoundedProgressBar = ({ progress = 0.5, height = 12 }) => {
  return (
    <View style={[styles.container, { height }]}>
      <View style={[styles.progress, { width: `${progress * 100}%`, height }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#E9ECEF", // Light gray background
    borderRadius: 999,
    width: "85%",
    overflow: "hidden",
  },
  progress: {
    backgroundColor: "#3A86FF", // Blue
    borderRadius: 999,
  },
});

export default RoundedProgressBar;
