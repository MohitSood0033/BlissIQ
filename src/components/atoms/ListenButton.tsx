import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import VolumeHigh from "@assets/Svg/VolumeHigh";
import Pause from "@assets/Svg/Pause";
import DotLoading from "@components/molecules/DotLoading";

const ListenButton = ({ isSpeaking, isLoading, onPress }) => {
  console.log("ListenButton render - isSpeaking:", isSpeaking, "isLoading:", isLoading);
  return (
    <TouchableOpacity style={styles.button} onPress={onPress} disabled={isLoading}>
      {isLoading ? (
        <DotLoading />
      ) : isSpeaking ? (
        <Pause />
      ) : (
        <VolumeHigh color="#3A86FF" fill="#3A86FF" />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: "#E9F1FF",
    alignItems: "center",
    gap: 8,
  },
  text: {
    color: "#2A2B2F",
    fontSize: 16,
    fontWeight: "500",
  },
});

export default ListenButton;
