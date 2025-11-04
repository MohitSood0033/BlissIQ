import React from "react";
import { View, StyleSheet } from "react-native";
import LottieView from "lottie-react-native";

const LottieComponent = ({
  sourcePath,
  width = 200,
  height = 200,
  loop = true,
  autoPlay = true,
}) => {
  return (
    <View style={[styles.container, { width, height }]}>
      <LottieView
        source={sourcePath}
        autoPlay={autoPlay}
        loop={loop}
        style={{ width: "100%", height: "100%" }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
  },
});

export default LottieComponent;
