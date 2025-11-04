import React from "react";
import { View, StyleSheet, Dimensions, TouchableOpacity } from "react-native";
import YoutubePlayer from "react-native-youtube-iframe";

const FullscreenPlayer = ({ videoId, isPlaying, onClose }) => {
  const { width, height } = Dimensions.get("window");

  return (
    <View style={styles.fullscreenContainer}>
      <TouchableOpacity style={styles.closeButton} onPress={onClose}>
        {/* <Icon name="close" size={30} color="white" /> */}
      </TouchableOpacity>
      <YoutubePlayer height={height} width={width} play={isPlaying} videoId={videoId} />
    </View>
  );
};

const styles = StyleSheet.create({
  fullscreenContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "black",
    zIndex: 1000,
  },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 1001,
  },
});

export default FullscreenPlayer;
