import { ButtonContainer, TextContainer, WrapperContainer } from "@components/atoms";
import { AuthHeader, CustomTextInput, RememberMe } from "@components/molecules";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import { useCustomPost } from "@hooks/useMutationQuery";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import validate from "@utils/validations";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import LoginResponse, { LoginRequestData } from "./types";
import OnBoardingLogo from "@components/atoms/OnBoardingLogo";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    padding: 16,
  },
  bottomView: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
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
  backgroundWrapper: { position: "absolute", width, height },

  logo: { width: 120, height: 40, resizeMode: "contain", marginTop: 50 },
  illustration: { width: 233, height: 156, resizeMode: "contain", marginVertical: 10 },
  signupText: { fontSize: 16, color: "#424242", bottom: 25, position: "absolute", fontWeight: 400 },
  signupLink: { fontSize: 19, fontWeight: "700", color: "#0C2C44" },
}));

const alertFunction = (title: string, message: string) => {
  Alert.alert(
    title,
    message,
    [
      {
        text: "Cancel",
        onPress: () => {},
        style: "cancel",
      },
      { text: "OK", onPress: () => {} },
    ],
    { cancelable: false },
  );
};

const CheckYourMail = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [username, setUsername] = useState<string>("kminchelle");
  const [password, setPassword] = useState<string>("0lelplR");

  const { styles } = useStyles(stylesheet);

  const dispatch = useDispatch();

  // const { mutate, isPending } = useCustomPost<LoginResponse, Error, LoginRequestData>(
  //   "/auth/login",
  //   {
  //     onSuccess: ({ data }) => {
  //       // @ts-expect-error : will fix later
  //       dispatch(saveUserData(data));
  //     },
  //     onError: () => {
  //       alertFunction("Error", "An error occurred");
  //     },
  //   },
  // );

  // const onLogin = async () => {
  //   // const isValid = validate({
  //   //   name: username,
  //   //   password,
  //   // });

  //   // if (isValid === true) {
  //   //   mutate({ username, password });
  //   // }
  //   navigation.navigate("Home");
  // };

  const onLogin = () => {
    navigation.navigate("ResetPassword"); // Navigate to Bottom Tabs after login
  };

  const onPressForgotPass = () => {
    navigation.navigate("");
  };

  return (
    <KeyboardAwareScrollView
      contentContainerStyle={{ flexGrow: 1 }}
      enableOnAndroid={true}
      extraScrollHeight={20} // Adjust scroll height if needed
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <View style={styles.backgroundWrapper}>
          <View style={styles.orangeSemiCircle} />
          <View style={styles.blueSemiCircle} />
        </View>
        <View
          style={{
            width: "100%",
            alignItems: "center",
            zIndex: 10,
            marginVertical: moderateScale(160),
          }}
        >
          <OnBoardingLogo />
        </View>
        <View
          style={{ width: "100%", marginTop: 20, alignItems: "center", justifyContent: "center" }}
        >
          <Image
            source={imagePath.icMessaging}
            style={{ height: 54, width: 54 }}
            tintColor={"black"}
          />
          <Text style={{ fontSize: 32, fontWeight: "700" }}>Check Your Mail</Text>
          <Text style={{ textAlign: "center", fontSize: 14, fontWeight: "400", marginTop: 16 }}>
            We have sent an instruction to recover your password to your Email.{" "}
          </Text>
        </View>

        <ButtonContainer
          textStyle={{ color: "#FFF", fontWeight: "700" }}
          style={{
            position: "absolute",
            bottom: 20,
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#382F8A",
            paddingVertical: 14,
            borderRadius: 8,
            width: "100%",
            justifyContent: "center",
          }}
          label="Done"
          onPress={onLogin}
        />
      </View>
    </KeyboardAwareScrollView>
  );
};

export default CheckYourMail;
