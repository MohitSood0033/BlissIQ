import { ButtonContainer } from "@components/atoms";
import { CustomTextInput } from "@components/molecules";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import React, { useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import fontFamily from "@constants/fontFamily";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { enableLayoutAnimations } from "react-native-reanimated";
import CustomUnderlineInput from "@components/molecules/CustomUnderlineInput";
import apiConfig from "@utils/apiConfig";

type AuthStackNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

enableLayoutAnimations(false);

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const ForgotPassword = (): React.JSX.Element => {
  const navigation = useNavigation<AuthStackNavigationProp>();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const { styles } = useStyles(stylesheet);
  console.log("email", email);

  const handleSend = async () => {
    setError(""); // Clear previous errors

    if (!email) {
      setError("Please enter your email");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    console.log("email", email);

    try {
      const checkResponse = await fetch(`${BASE_URL}/check-email-exists`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const checkData = await checkResponse.json();

      // if (!checkResponse.ok || !checkData.exists) {
      //   throw new Error("This email is not registered");
      // }

      const otpResponse = await fetch(`${BASE_URL}/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      if (!otpResponse.ok) {
        console.log("ds", otpResponse);

        throw new Error("Failed to send OTP. Please try again.");
      }

      navigation.navigate("VerifyOTP", { email });
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      setTimeout(() => {
        navigation.goBack();
      }, 100);
      return true;
    }
    return false;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <KeyboardAwareScrollView
          contentContainerStyle={styles.contentContainer}
          enableOnAndroid
          extraScrollHeight={20}
          keyboardShouldPersistTaps="handled"
        >
          <LearningPartHeader
            signIn={true}
            style={{ marginTop: 30 }}
            onPressBack={handleBackPress}
          />
          <Text
            style={{
              fontSize: moderateScale(20),
              fontFamily: fontFamily.bold,
              marginTop: verticalScale(24),
              color: "#303C58",
            }}
          >
            Forgot Password
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontFamily: fontFamily.regular,
              marginTop: verticalScale(8),
              color: "#596379",
            }}
          >
            Enter your email address to get an OTP to reset your password.
          </Text>
          <View style={{ width: "100%", marginTop: verticalScale(32) }}>
            <CustomUnderlineInput
              value={email}
              label="Email address"
              placeholder="Enter Your Email"
              keyboardType="email-address"
              autoCapitalize="none"
              style={{
                color: "#303C58",
                marginBottom: Platform.OS === "android" ? 0 : verticalScale(16),
                fontSize: 16,
                fontFamily: fontFamily.medium,
              }}
              onChangeText={(text) => {
                setEmail(text);
                setError(""); // Clear error when typing
              }}
              error={error} // Pass error to show under input
            />
          </View>

          <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            onPress={handleSend}
            disabled={isLoading}
          >
            <Text style={styles.text}>{isLoading ? "Processing..." : "Continue"}</Text>
          </TouchableOpacity>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPassword;

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: verticalScale(16),
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Platform.OS === "android" ? 0 : moderateScale(16),
  },
  button: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 24,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#0063FF",
    gap: 8,
    borderRadius: 16,
    backgroundColor: "#3A86FF",
    borderBottomWidth: 3,
    borderBottomColor: "#0063FF",
    alignSelf: "center",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: fontFamily.semiBold,
  },
}));
