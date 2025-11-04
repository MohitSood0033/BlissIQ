import React, { useEffect, useRef, useState } from "react";
import { View, Animated, StyleSheet } from "react-native";

const VoiceWaveform = ({ isRecording, isPlaying, playbackPosition, playbackDuration }) => {
  const [bars, setBars] = useState(new Array(30).fill(5));
  const animatedValues = useRef(bars.map(() => new Animated.Value(5))).current;

  // Colors for different states
  const recordingColor = "#3A86FF"; // Orange/red for recording
  const playingColor = "#4CAF50"; // Green for playback
  const idleColor = "#3A86FF"; // Purple for idle

  useEffect(() => {
    let interval;

    if (isRecording || isPlaying) {
      interval = setInterval(() => {
        const newHeights = bars.map(() => {
          // Generate more active animation when recording
          if (isRecording) return Math.floor(Math.random() * 40) + 5;
          // More subtle animation during playback
          if (isPlaying) return Math.floor(Math.random() * 30) + 5;
          return 5;
        });

        setBars(newHeights);
        newHeights.forEach((height, index) => {
          Animated.timing(animatedValues[index], {
            toValue: height,
            duration: 100,
            useNativeDriver: false,
          }).start();
        });
      }, 100);
    } else {
      // Smooth transition to idle state
      animatedValues.forEach((val) =>
        Animated.timing(val, {
          toValue: 5,
          duration: 200,
          useNativeDriver: false,
        }).start(),
      );
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [isRecording, isPlaying]);

  return (
    <View style={styles.container}>
      {animatedValues.map((animVal, idx) => (
        <Animated.View
          key={idx}
          style={[
            styles.bar,
            {
              height: animVal,
              backgroundColor: isRecording ? recordingColor : isPlaying ? playingColor : idleColor,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "center",
    height: 50,
    marginVertical: 10,
    paddingHorizontal: 10,
    flex: 1,
  },
  bar: {
    width: 3,
    minHeight: 5,
    marginHorizontal: 1,
    borderRadius: 2,
  },
});

export default VoiceWaveform;
