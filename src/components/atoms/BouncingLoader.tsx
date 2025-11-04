import React, { useEffect, useRef } from "react";
import { View, Animated, Easing, StyleSheet } from "react-native";

const BouncingLoader = () => {
  const animatedValues = useRef([
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
    new Animated.Value(0),
  ]).current;

  useEffect(() => {
    const animations = animatedValues.map((value, index) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(value, {
            toValue: 1,
            duration: 500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
          Animated.timing(value, {
            toValue: 0,
            duration: 500,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: false,
          }),
        ]),
      ),
    );

    Animated.stagger(200, animations).start();
  }, []);

  return (
    <View style={styles.container}>
      {animatedValues.map((animatedValue, index) => {
        const translateY = animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: [0, -20], // Move up and down
        });

        const backgroundColor = animatedValue.interpolate({
          inputRange: [0, 1],
          outputRange: ["#A8E6CF", "#37718E"], // Change colors
        });

        return (
          <Animated.View
            key={index}
            style={[
              styles.ball,
              {
                transform: [{ translateY }],
                backgroundColor,
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  ball: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginHorizontal: 5,
  },
});

export default BouncingLoader;
