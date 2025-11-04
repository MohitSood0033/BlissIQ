import React from "react";
import { Text, View } from "react-native";

const TextComponent = ({ data }) => {
  return (
    <View>
      <Text>{data}</Text>
    </View>
  );
};

export default TextComponent;
