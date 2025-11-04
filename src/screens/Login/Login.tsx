import { ButtonContainer } from "@components/atoms";
import { useCustomPost } from "@hooks/useMutationQuery";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Text,
  TouchableOpacity,
  View,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  ActivityIndicator,
  StatusBar,
  Linking,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { LoginResponse, LoginRequestData } from "./types";
import { setItem } from "src/services/apiService";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import fontFamily from "@constants/fontFamily";
import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import GoogleIcon from "@assets/Svg/GoogleIcon";
import apiConfig from "@utils/apiConfig";
import axios from "axios";
import appleAuth, { AppleButton } from "@invertase/react-native-apple-authentication";
import DeviceInfo from "react-native-device-info";

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    padding: verticalScale(16),
    paddingTop: Platform.OS === "android" ? verticalScale(24) : verticalScale(16),
  },
  googleButton: {
    borderWidth: 2,
    borderColor: "#E9EBED",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: moderateScale(16),
    width: "100%",
    justifyContent: "center",
    height: moderateScale(52),
    marginTop: verticalScale(16),
  },
  buttonText: {
    color: "#FFF",
    fontFamily: fontFamily.bold,
  },
  googleButtonText: {
    color: "#3A86FF",
    fontSize: moderateScale(18),
    fontFamily: fontFamily.medium,
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: Platform.OS === "android" ? 0 : moderateScale(16),
  },
  loadingIndicator: {
    marginRight: 8,
  },
  title: {
    fontSize: moderateScale(32),
    fontFamily: fontFamily.bold,
    marginTop: verticalScale(82),
    color: "#303C58",
  },
  inputLabel: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#596379",
    marginBottom: verticalScale(8),
  },
  emailInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: moderateScale(56),
    marginTop: verticalScale(8),
  },
  emailInput: {
    flex: 1,
    fontSize: moderateScale(16),
    color: "#303C58",
    height: "100%",
  },
  getOtpText: {
    color: "#3A86FF",
    fontWeight: "500",
    fontSize: moderateScale(14),
  },
  disabledOtpText: {
    color: "#A0A3BD",
    fontWeight: "500",
    fontSize: moderateScale(14),
  },
  otpLabel: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#596379",
    marginTop: verticalScale(24),
    marginBottom: verticalScale(8),
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(8),
  },
  otpBox: {
    width: moderateScale(46),
    height: moderateScale(46),
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: moderateScale(12),
    textAlign: "center",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    backgroundColor: "#F8F9FA",
  },
  containerLine: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: verticalScale(28),
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: "#E9EBED",
  },
  orText: {
    marginHorizontal: 10,
    color: "#828A9A",
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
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
    height: moderateScale(56),
    marginTop: verticalScale(24),
    width: "100%",
  },
  buttonContainer: {
    marginTop: verticalScale(40),
    width: "100%",
  },
  resendContainer: {
    alignItems: "center",
    marginTop: verticalScale(16),
  },
  resendText: {
    color: "#3A86FF",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
  },
  disabledResendText: {
    color: "#A0A3BD",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(14),
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: verticalScale(24),
    marginBottom: verticalScale(16),
  },
  checkbox: {
    width: moderateScale(20),
    height: moderateScale(20),
    borderWidth: 2,
    borderColor: '#3A86FF',
    borderRadius: moderateScale(4),
    marginRight: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#3A86FF',
  },
  checkmark: {
    color: 'white',
    fontSize: moderateScale(14),
    fontWeight: 'bold',
  },
  termsText: {
    flex: 1,
    fontSize: moderateScale(14),
    fontFamily: fontFamily.regular,
    color: '#596379',
    lineHeight: moderateScale(20),
  },
  termsLink: {
    color: '#3A86FF',
    fontFamily: fontFamily.medium,
    textDecorationLine: 'underline',
  },
}));

const Login = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [isLoading, setIsLoading] = useState(false);
  const [otp, setOtp] = useState<string[]>(new Array(5).fill(""));
  const otpInputs = useRef<Array<TextInput | null>>([]);
  const [otpSent, setOtpSent] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const BASE_URL = `${apiConfig.BASE_URL}`;

  const { styles } = useStyles(stylesheet);
  const dispatch = useDispatch();

  const { mutate, isPending } = useCustomPost<LoginResponse, Error, LoginRequestData>("/login", {
    onSuccess: ({ data }) => {
      setItem("userData", data.token);
      dispatch(saveUserData(data.token));
      navigation.navigate("Home");
    },
    onError: (error) => {
      Alert.alert("Login Failed", "Invalid OTP or email");
    },
  });

  useEffect(() => {
    const getDeviceId = async () => {
      try {
        const id = await DeviceInfo.getUniqueId();
        setDeviceId(id);
        console.log("Device ID:", id);
      } catch (error) {
        setDeviceId("");
      }
    };

    getDeviceId();
  }, []);

  useEffect(() => {
    GoogleSignin.configure({
      iosClientId: "442559006081-bni55vi4o5915kimq8dbs2ro89t37e00.apps.googleusercontent.com",
      forceCodeForRefreshToken: true,
    });
  }, []);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleGetOtpWithConsent = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to continue",
        [{ text: "OK" }]
      );
      return;
    }
    await setItem("termsAccepted", "true");

    handleGetOtp();
  };

  const handleGoogleSignIn = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to continue",
        [{ text: "OK" }]
      );
      return;
    }
    setIsGoogleLoading(true);
    try {
      try {
        await GoogleSignin.signOut();
      } catch (signOutError) {
        console.log("Sign out error (may be expected):", signOutError);
      }
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      const {
        data: { idToken, user },
      } = await GoogleSignin.signIn();

      const response = await axios.post(`${BASE_URL}/api/mobile/google-login`, {
        googleUserId: user.id,
        email: user.email,
        name: user.givenName || "",
        deviceId: deviceId,
      });

      if (response.data) {
        await setItem("termsAccepted", "true");
        if (response?.data?.isFirsttimeLogin === true) {
          navigation.navigate("AwesomePage", {
            email,
            password: response?.data?.token,
          });
        } else {
          setItem("userData", response.data.token);
          dispatch(saveUserData(response.data.token));
          navigation.navigate("Home");
        }
      } else {
        throw new Error(response.data.message || "Authentication failed");
      }
    } catch (error: any) {
      console.error("Google Sign-In Error:", error);
      let errorMessage = "Google sign-in failed";

      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        errorMessage = "Sign-in cancelled";
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        errorMessage = "Google Play Services not available";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const onAppleButtonPress = async () => {
    if (!acceptedTerms) {
      Alert.alert(
        "Terms & Conditions",
        "Please accept the Terms & Conditions to continue",
        [{ text: "OK" }]
      );
      return;
    }
    try {
      if (!appleAuth.isSupported) {
        Alert.alert("Error", "Apple Sign-In is not supported on this device");
        return;
      }

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });

      const { identityToken, email, fullName, user, authorizationCode } = appleAuthRequestResponse;
      const credentialState = await appleAuth.getCredentialStateForUser(
        appleAuthRequestResponse.user,
      );
      if (credentialState === appleAuth.State.AUTHORIZED) {
      }
      if (!identityToken) {
        throw new Error("Apple Sign-In failed - no identity token returned");
      }

      const response = await axios.post(`${BASE_URL}/api/mobile/apple-login`, {
        identityToken,
        authorizationCode,
        email,
        fullName,
        user,
        deviceId: deviceId,
      });

      if (response.data) {
        await setItem("termsAccepted", "true");
        if (response?.data?.isFirsttimeLogin === true) {
          navigation.navigate("AwesomePage", {
            email: email || "",
            password: response?.data?.token,
          });
        } else {
          setItem("userData", response.data.token);
          dispatch(saveUserData(response.data.token));
          navigation.navigate("Home");
        }
      } else {
        throw new Error(response.data.message || "Authentication failed");
      }
    } catch (error: any) {
      console.error("Apple Sign-In Error:", error);

      if (error.code === appleAuth.Error.CANCELED) {
        Alert.alert("Cancelled", "Apple sign-in was cancelled");
      } else {
        Alert.alert("Error", error.message || "Apple sign-in failed");
      }
    }
  };

  const handleLogin = () => {
    const otpCode = otp.join("");
    if (!email || !otpCode) {
      Alert.alert("Validation Error", "Please enter email and OTP");
      return;
    }
    if (otpCode.length !== 5) {
      Alert.alert("Validation Error", "Please enter complete 5-digit OTP");
      return;
    }

    mutate({
      email,
      otp: otpCode,
      role: "learner",
      deviceId: "",
    });
  };

  const handleGetOtp = async () => {
    if (!email) {
      Alert.alert("Error", "Please enter your email first");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`${apiConfig.BASE_URL}/api/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to send OTP");
      }
      navigation.navigate("LoginOtp", { email });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Something went wrong";
      Alert.alert("Error", errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return true;
    }
    return false;
  };

  return (
    <SafeAreaView style={styles.container}>
      {Platform.OS === "android" && <StatusBar backgroundColor="white" barStyle="dark-content" />}
      {Platform.OS === "ios" && <StatusBar barStyle="dark-content" />}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
      >
        <KeyboardAwareScrollView
          contentContainerStyle={styles.contentContainer}
          enableOnAndroid
          keyboardShouldPersistTaps="handled"
          extraScrollHeight={Platform.OS === "ios" ? 20 : 0}
        >
          <TouchableOpacity
            style={[
              { gap: 16, flexDirection: "row", alignItems: "center" },
              Platform.OS === "android" && { marginTop: verticalScale(8) },
            ]}
            onPress={handleBackPress}
          >
            <BackBlueArrow />
          </TouchableOpacity>

          <Text style={styles.title}>Please Log In</Text>

          <TouchableOpacity
            style={styles.googleButton}
            onPress={handleGoogleSignIn}
            disabled={isGoogleLoading}
          >
            {isGoogleLoading && (
              <ActivityIndicator style={styles.loadingIndicator} color="#3A86FF" size="small" />
            )}
            <View style={{ flexDirection: "row", gap: moderateScale(6) }}>
              {!isGoogleLoading && (
                <View style={{ marginTop: moderateScale(2) }}>
                  <GoogleIcon />
                </View>
              )}
              <Text style={styles.googleButtonText}>
                {isGoogleLoading ? "Signing in..." : "Sign in with Google"}
              </Text>
            </View>
          </TouchableOpacity>

          {Platform.OS === "ios" && (
            <AppleButton
              buttonStyle={AppleButton.Style.WHITE}
              buttonType={AppleButton.Type.SIGN_IN}
              style={styles.googleButton}
              onPress={onAppleButtonPress}
            />
          )}

          <View style={styles.containerLine}>
            <View style={styles.line} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.line} />
          </View>

          <Text style={styles.inputLabel}>Email Address</Text>
          <View style={styles.emailInputContainer}>
            <TextInput
              placeholder="Enter your email"
              placeholderTextColor="#A0A0A0"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.emailInput}
            />
          </View>

          <View style={styles.termsContainer}>
            <TouchableOpacity
              style={[styles.checkbox, acceptedTerms && styles.checkboxChecked]}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
            >
              {acceptedTerms && <Text style={styles.checkmark}>✓</Text>}
            </TouchableOpacity>
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text
                style={styles.termsLink}
                onPress={() => Linking.openURL(`${BASE_URL}/terms-condition`)}
              >
                Terms & Conditions
              </Text>{' '}
              and{' '}
              <Text
                style={styles.termsLink}
                onPress={() => Linking.openURL(`${BASE_URL}/privacy-policy`)}
              >
                Privacy Policy
              </Text>
            </Text>
          </View>

          <View style={styles.buttonContainer}>
            <ButtonContainer
              textStyle={styles.buttonText}
              style={[styles.button]}
              label="Get Otp"
              onPress={handleGetOtpWithConsent}
              isLoading={isLoading}
            />
          </View>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Login;
