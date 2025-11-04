import React from "react";
import {
  View,
  StyleSheet,
  BackHandler,
  Text,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import fontFamily from "@constants/fontFamily";

const HelpCenter = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  const handleEmailPress = async () => {
    const email = "notifications@blissiq.in";
    const subject = "Help Center Support";
    const body = "Hello BlisIQ Team,\n\nI need assistance with:";

    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    try {
      await Linking.openURL(mailtoUrl);
    } catch (error) {
      Alert.alert("Error", "Could not open email app");
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LearningPartHeader title={"Help Center"} onPressBack={handleBackPress} />

      <TouchableOpacity onPress={handleEmailPress} activeOpacity={0.7}>
        <View style={styles.card}>
          <Text style={styles.label}>Email us at:</Text>
          <Text style={styles.email}>notifications@blissiq.in</Text>
          <Text style={styles.hint}>Tap to contact our support team</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginTop: moderateScale(30),
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
    color: "#828A9A",
    marginBottom: moderateScale(4),
  },
  email: {
    fontFamily: fontFamily.bold,
    fontSize: moderateScale(16),
    color: "#3A86FF",
    marginBottom: moderateScale(4),
  },
  hint: {
    fontFamily: fontFamily.regular,
    fontSize: moderateScale(12),
    color: "#828A9A",
    fontStyle: "italic",
  },
});

export default HelpCenter;
