import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated } from "react-native";

const DotLoading = () => {
  const bounceAnim1 = useRef(new Animated.Value(0)).current;
  const bounceAnim2 = useRef(new Animated.Value(0)).current;
  const bounceAnim3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = () => {
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(bounceAnim1, {
              toValue: -8,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim2, {
              toValue: -8,
              duration: 300,
              delay: 100,
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim3, {
              toValue: -8,
              duration: 300,
              delay: 200,
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(bounceAnim1, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim2, {
              toValue: 0,
              duration: 300,
              delay: 100,
              useNativeDriver: true,
            }),
            Animated.timing(bounceAnim3, {
              toValue: 0,
              duration: 300,
              delay: 200,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ).start();
    };

    animate();

    return () => {
      bounceAnim1.stopAnimation();
      bounceAnim2.stopAnimation();
      bounceAnim3.stopAnimation();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.dot, { transform: [{ translateY: bounceAnim1 }] }]} />
      <Animated.View style={[styles.dot, { transform: [{ translateY: bounceAnim2 }] }]} />
      <Animated.View style={[styles.dot, { transform: [{ translateY: bounceAnim3 }] }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    height: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#3A86FF",
  },
});

export default DotLoading;
