import React, { useEffect, useState } from "react";
import { Animated, Text, StyleSheet, View } from "react-native";

interface PointsAnimationProps {
  points: number;
}

const PointsAnimation: React.FC<PointsAnimationProps> = ({ points }) => {
  const [animations] = useState({
    opacity: new Animated.Value(1),
    translateY: new Animated.Value(0),
  });

  useEffect(() => {
    // Start the animation when component mounts
    Animated.parallel([
      Animated.timing(animations.opacity, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(animations.translateY, {
        toValue: -50,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Determine color and sign based on points value
  const isPositive = points > 0;
  // Always show the sign (+ or -) based on the points value
  const displayText = points > 0 ? `+${points}` : `${points}`;
  const textColor = isPositive ? "#FEC601" : "#FF3B30"; // Yellow for positive, red for negative
  const textShadowColor = isPositive ? "rgba(0,0,0,0.2)" : "rgba(0,0,0,0.1)";

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: animations.opacity,
          transform: [{ translateY: animations.translateY }],
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: textColor,
            textShadowColor: textShadowColor,
          },
        ]}
      >
        {displayText}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -25 }],
    zIndex: 1000,
  },
  text: {
    fontSize: 30,
    fontWeight: "bold",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default PointsAnimation;
