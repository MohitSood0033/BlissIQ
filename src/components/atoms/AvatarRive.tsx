import React, { useRef } from "react";
import { View, StyleSheet } from "react-native";
import Rive, { RiveRef } from "rive-react-native";

export default function AvatarRive() {
  const riveRef = useRef<RiveRef>(null);

  return (
    <View style={styles.container}>
      <Rive
        ref={riveRef}
        resourceName="avatar"
        artboardName="Avatar 1"
        stateMachineName="avatar"
        autoplay={true}
        style={{ width: 300, height: 300 }}
        onError={(error) => console.error('Rive error:', error)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
