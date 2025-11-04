import React, { useEffect, useRef } from "react";
import { Animated, Image, StyleSheet, Text, View, Easing } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NavigationProp } from "@react-navigation/native";
import type { AuthStackParamList } from "@navigations/AuthStack";
import { moderateScale, width, height } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { ButtonContainer } from "@components/atoms";
import LinearGradient from "react-native-linear-gradient";
import imagePath from "@constants/imagePath";

// Replace with actual import path if needed
const onboardingLogo = imagePath.iclogo;

const OnboardingScreen = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const bounceAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -10,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
        Animated.timing(bounceAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
          easing: Easing.inOut(Easing.quad),
        }),
      ]),
    ).start();
  }, []);

  const onPressGetStarted = () => {
    navigation.navigate("Signup");
  };

  const onPressLogin = () => {
    navigation.navigate("Login");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Background Gradient */}
      <LinearGradient colors={["#E0F7FA", "#FFF3E0"]} style={StyleSheet.absoluteFillObject} />

      {/* Animated Logo */}
      <Animated.Image
        source={onboardingLogo}
        style={[
          styles.logo,
          {
            transform: [{ translateY: bounceAnim }],
          },
        ]}
        resizeMode="contain"
      />

      {/* Overlay Content */}
      <View style={styles.overlay}>
        <Text style={styles.title}>
          Welcome to <Text style={styles.highlight}>BlisIQ!</Text>
        </Text>
        <Text style={styles.description}>The Joy of Learning!</Text>

        <View style={styles.buttonContainer}>
          <ButtonContainer
            textStyle={styles.buttonText}
            style={styles.button}
            label={"Get Started"}
            onPress={onPressGetStarted}
          />
        </View>

        <Text style={styles.footerText}>
          Already have an account?{" "}
          <Text style={styles.loginText} onPress={onPressLogin}>
            Log in
          </Text>
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  logo: {
    width: width * 0.6,
    height: height * 0.35,
    marginTop: moderateScale(90),
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingVertical: moderateScale(32),
    paddingHorizontal: moderateScale(16),
  },
  title: {
    fontSize: moderateScale(24),
    fontFamily: fontFamily.bold,
    textAlign: "center",
    color: "#303C58",
    lineHeight: moderateScale(32),
  },
  highlight: {
    color: "#3A86FF",
  },
  description: {
    fontSize: moderateScale(16),
    color: "#596379",
    textAlign: "center",
    marginTop: moderateScale(16),
    fontFamily: fontFamily.regular,
    lineHeight: moderateScale(24),
  },
  buttonContainer: {
    paddingTop: moderateScale(32),
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#0063FF",
    borderBottomWidth: 3,
    height: moderateScale(52),
    width: width * 0.9,
    borderWidth: 0.1,

    // shadowColor: "#0063FF",
    // shadowOffset: { width: 0, height: 5 },
    // shadowOpacity: 0.5,
    // shadowRadius: 10,
    // elevation: 8,
  },
  buttonText: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#fff",
  },
  footerText: {
    fontSize: moderateScale(14),
    color: "#303C58",
    fontFamily: fontFamily.medium,
    marginTop: moderateScale(38),
  },
  loginText: {
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
    textDecorationLine: "underline",
  },
});

export default OnboardingScreen;
