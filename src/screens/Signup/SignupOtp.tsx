import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp, RouteProp } from "@react-navigation/native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import fontFamily from "@constants/fontFamily";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { enableLayoutAnimations } from "react-native-reanimated";
import Toast from "react-native-toast-message";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import RoundedProgressBar from "@components/molecules/RoundedProgressBar";
import { ButtonContainer } from "@components/atoms";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { setItem } from "src/services/apiService";
import apiConfig from "@utils/apiConfig";

enableLayoutAnimations(false);

const BASE_URL = `${apiConfig.BASE_URL}`;

const SignupOtp = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, "SignupOtp">>();
  const { email } = route.params;
  const [otp, setOtp] = useState<string[]>(new Array(5).fill(""));
  const otpInputs = React.useRef<Array<TextInput | null>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { styles } = useStyles(stylesheet);
  const [timer, setTimer] = useState(30);
  const dispatch = useDispatch();

  const showToast = (type: string, text1: string, text2?: string) => {
    Toast.show({
      type: type,
      text1: text1,
      text2: text2,
      visibilityTime: 3000,
      autoHide: true,
      position: "bottom",
      topOffset: 40,
    });
  };
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [timer]);

  // In SignupOtp.tsx
  const handleVerify = async () => {
    const otpCode = otp.join("");

    if (otpCode.length !== 5) {
      showToast("error", "Error", "Please enter the complete 5-digit OTP");
      return;
    }

    setIsLoading(true);

    try {
      const loginData = {
        email,
        otp: otpCode,
        role: "learner",
        deviceId: "",
        isMobileLogin: true,
      };

      const response = await fetch(`${BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }
      console.log("response", data);

      // Check if it's first time login
      if (data.isFirsttimeLogin === true) {
        // Navigate to AwesomePage for first-time users
        navigation.navigate("AwesomePage", {
          email,
          password: data.token,
        });
      } else {
        // Save to storage & Redux store for returning users
        await setItem("userData", data.token);
        dispatch(saveUserData(data.token));

        showToast("success", "Success", "Login successful!");

        // Navigate to home screen
        navigation.navigate("Home");
      }
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      showToast("error", "Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  const handleResendOTP = async () => {
    if (timer > 0) return; // prevent clicking before timeout

    setIsLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/api/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to resend OTP");
      }

      showToast("success", "Success", "New OTP has been sent to your email");
      setOtp(new Array(5).fill(""));
      setTimer(30); // Restart timer
      otpInputs.current[0]?.focus();
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      showToast("error", "Error", errorMessage);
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

  const handleOtpChange = (value: string, index: number) => {
    if (isNaN(Number(value))) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 4 && otpInputs.current[index + 1]) {
      otpInputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (
      e.nativeEvent.key === "Backspace" &&
      !otp[index] &&
      index > 0 &&
      otpInputs.current[index - 1]
    ) {
      otpInputs.current[index - 1]?.focus();
    }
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
          <TouchableOpacity
            style={{ gap: 16, flexDirection: "row", alignItems: "center" }}
            onPress={handleBackPress}
          >
            <BackBlueArrow />

            <RoundedProgressBar progress={0.7} />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: moderateScale(20),
              fontFamily: fontFamily.bold,
              marginTop: verticalScale(24),
              color: "#303C58",
            }}
          >
            You’ve got mail
          </Text>
          <Text
            style={{
              fontSize: 16,
              fontFamily: fontFamily.regular,
              marginTop: verticalScale(8),
              color: "#596379",
            }}
          >
            We have sent the OTP verification code to your email address. Check your email and enter
            the code below.
          </Text>

          <View style={{ width: "100%", marginTop: verticalScale(32) }}>
            <View style={styles.otpContainer}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  style={styles.otpBox}
                  keyboardType="numeric"
                  maxLength={1}
                  value={digit}
                  onChangeText={(value) => handleOtpChange(value, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  ref={(ref) => (otpInputs.current[index] = ref)}
                  autoFocus={index === 0}
                />
              ))}
            </View>
          </View>

          {/* <ButtonContainer
            textStyle={{ color: "#FFF", fontFamily: fontFamily.bold }}
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            label={"Verify OTP"}
            onPress={handleVerify}
            disabled={isLoading}
            isLoading={isLoading}
          /> */}
          <Text
            style={{
              color: "#596379",
              fontFamily: fontFamily.regular,
              fontSize: 16,
              alignSelf: "center",
              marginTop: 8,
            }}
          >
            Didn’t recieve email?
          </Text>
          <TouchableOpacity
            style={{ alignItems: "center", flex: 1, top: moderateScale(20) }}
            onPress={handleResendOTP}
            disabled={timer > 0 || isLoading}
          >
            <Text style={[styles.resendOtp, { color: timer > 0 ? "#A0A3BD" : "#3A86FF" }]}>
              {timer > 0 ? `You can resend code in ${timer}s` : "Resend OTP"}
            </Text>
          </TouchableOpacity>
          {/* <TouchableOpacity
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            onPress={handleVerify}
            disabled={isLoading}
          >
            <Text style={styles.text}>{isLoading ? "Processing..." : "Confirm"}</Text>
          </TouchableOpacity> */}
          <ButtonContainer
            textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
            style={[styles.button, isLoading && { opacity: 0.7 }]}
            label={"Create account"}
            onPress={handleVerify}
            disabled={isLoading}
            isLoading={isLoading}
          />
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
      <Toast />
    </SafeAreaView>
  );
};

export default SignupOtp;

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
  backgroundWrapper: {
    position: "absolute",
    width,
    height,
  },
  logo: {
    width: moderateScale(120),
    height: moderateScale(40),
    resizeMode: "contain",
    marginTop: verticalScale(30),
  },
  illustration: {
    width: moderateScale(233),
    height: moderateScale(156),
    resizeMode: "contain",
    marginVertical: verticalScale(10),
  },
  signupContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: verticalScale(10),
    flexDirection: "row",
  },
  signupText: {
    fontSize: moderateScale(16),
    color: "#424242",
    fontWeight: "400",
  },
  signupLink: {
    fontSize: moderateScale(14),
    fontWeight: "700",
    color: "#3A86FF",
  },
  resendOtp: {
    fontSize: moderateScale(14),
    color: "#3A86FF",
    fontFamily: fontFamily.medium,
  },
  button: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#0063FF",
    borderWidth: 1,
    borderBottomColor: "#0063FF",
    borderBottomWidth: 3,
    height: moderateScale(52),
    position: "absolute",
    bottom: 40,
    width: "100%",
  },
  text: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: fontFamily.semiBold,
  },
  newButton: {
    borderWidth: 2,
    borderColor: "#E9EBED",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    height: moderateScale(52),
    paddingHorizontal: verticalScale(40),
  },
  highlight: {
    color: "#3A86FF",
  },
  lowerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: "#E9EBED",
  },

  footerText: {
    fontSize: 14,
    color: "#303C58",
    marginTop: 20,
    fontFamily: fontFamily.medium,
    alignSelf: "center",
  },
  loginText: {
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
    textDecorationLine: "underline",
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(8),
  },
  otpBox: {
    width: moderateScale(48),
    height: moderateScale(48),
    borderWidth: 1,
    borderColor: "#E9EBED",
    borderRadius: moderateScale(8),
    textAlign: "center",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    backgroundColor: "#F8F9FA",
  },
  otpLabel: {
    fontSize: moderateScale(14),
    color: "#596379",
    fontFamily: fontFamily.medium,
    marginBottom: verticalScale(4),
  },
}));
