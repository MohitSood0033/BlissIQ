import { ButtonContainer } from "@components/atoms";
import { CustomTextInput } from "@components/molecules";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import React, { useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import fontFamily from "@constants/fontFamily";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { enableLayoutAnimations } from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import apiConfig from "@utils/apiConfig";

type AuthStackNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

enableLayoutAnimations(false);

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const ForgotPassword = (): React.JSX.Element => {
  const navigation = useNavigation<AuthStackNavigationProp>();
  const route = useRoute<RouteProp<AuthStackParamList, 'ResetPassword'>>();
  const { email } = route.params;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { styles } = useStyles(stylesheet);

  const showToast = (type: string, text1: string, text2?: string) => {
    Toast.show({
      type: type,
      text1: text1,
      text2: text2,
      visibilityTime: 3000,
      autoHide: true,
      position: 'bottom',
      topOffset: 40,
  });
  };

  const handleSend = async () => {
    if (password !== confirmPassword) {
      showToast('error', 'Error', 'Passwords do not match');
      return;
    }
    if (!password) {
      showToast('error', 'Error', 'Please enter a password');
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          newPassword: password
        }),
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.message || "Password reset failed");
      }

      showToast('success', 'Success', 'Password has been reset successfully!');
      navigation.navigate('Login');

    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      showToast('error', 'Error', errorMessage);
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
          {/* <LearningPartHeader style={{ marginTop: 30 }} onPressBack={handleBackPress} /> */}
          <Text
            style={{
              fontSize: 32,
              fontFamily: fontFamily.bold,
              marginTop: verticalScale(82),
              color: "#303C58",
            }}
          >
            Reset <Text style={styles.highlight}>Password</Text>
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontFamily: fontFamily.simple,
              marginTop: verticalScale(8),
              color: "#596379",
            }}
          >
            Don't worry! We're here to help you regain control of your account.
          </Text>
          <View style={{ width: "100%", marginTop: verticalScale(32) }}>
            <CustomTextInput
              value={password}
              label="New Password"
              placeholder="Set New Password"
              secureTextEntry
              onChangeText={setPassword}
              rightImage={true}
            />
            <CustomTextInput
              value={confirmPassword}
              label="Confirm Password"
              placeholder="Confirm New Password"
              secureTextEntry
              onChangeText={setConfirmPassword}
              rightImage={true}
            />
          </View>

          <ButtonContainer
            textStyle={{ color: "#FFF", fontFamily: fontFamily.bold }}
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            label={"Reset Password"}
            onPress={handleSend}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
      <Toast />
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
  buttonContainer: {
    position: "absolute",
    bottom: 30,
    alignItems: "center",
    alignSelf: "center",
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Platform.OS === "android" ? 0 : moderateScale(16),
  },
  blueSemiCircle: {
    position: "absolute",
    width: width * 1.1,
    height: height * 0.5,
    backgroundColor: "#B0D4FF",
    borderRadius: 500,
    top: -10,
    left: -width * 0.4,
  },
  orangeSemiCircle: {
    position: "absolute",
    width: width * 1.2,
    height: height * 0.5,
    backgroundColor: "#FFE4B5",
    borderBottomRightRadius: width,
    borderBottomLeftRadius: width,
    top: height * -0.2,
    right: -width * 0.5,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    marginTop: verticalScale(24),
  },
  highlight: {
    color: "#3A86FF",
  },
}));