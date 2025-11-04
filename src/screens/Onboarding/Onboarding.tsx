import { ButtonContainer, TextContainer, WrapperContainer } from "@components/atoms";
import fontFamily from "@constants/fontFamily";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { useNavigation } from "@react-navigation/native";
import { height, moderateScale, scale, verticalScale, width } from "@utils/scaling";
import React, { useRef, useState } from "react";
import {
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import stylesheet from "./styles";
import imagePath from "@constants/imagePath";
import EmailIcon from "@assets/Svg/EmailIcon";
import GoogleIcon from "@assets/Svg/GoogleIcon";
import OnBoardingLogo from "@components/atoms/OnBoardingLogo";
import { SafeAreaView } from "react-native-safe-area-context";
import RightArrow from "@assets/Svg/RightArrow";

const onBoardData = [{ id: 1 }, { id: 2 }, { id: 3 }];

const Onboarding = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [index, setIndex] = useState<number>(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const newIndex = Number((event.nativeEvent.contentOffset.x / (width - 20)).toFixed(0));
    setIndex(newIndex);
  };
  const onPressEmail = () => {
    navigation.navigate("Login");
  };

  return (
    // <SafeAreaView style={styles.container}>
    //   <Image
    //     source={imagePath.icOnboarding} // your full image here
    //     style={styles.topImage}
    //     resizeMode="cover"
    //   />
    //   <Text style={styles.title}>
    //     Welcome to <Text style={styles.highlight}>BlissIQ!</Text>
    //   </Text>
    //   <Text style={styles.description}>
    //     Lorem ipsum dolor sit amet, consectetur adipiscing elit,
    //   </Text>

    //   {/* Button */}
    //   <TouchableOpacity onPress={onPressEmail} style={styles.button}>
    //     <Text style={{ color: "#FFF", fontFamily: fontFamily.medium, fontSize: 14 }}>
    //       Get Started
    //     </Text>
    //   </TouchableOpacity>

    //   {/* Footer */}
    //   <Text style={styles.footerText}>
    //     Already have an account? <Text style={styles.loginText}>Log in</Text>
    //   </Text>
    // </SafeAreaView>

    <SafeAreaView style={styles.container}>
      <Image
        source={imagePath.icOnboarding} // your full image here
        style={styles.topImage}
        resizeMode="cover"
      />
      <View style={styles.welcomeContainer}>
        <Text style={styles.title}>
          Welcome to <Text style={styles.highlight}>BlisIQ!</Text>
        </Text>
        <Text style={styles.description}>
          {/* Lorem ipsum dolor sit amet, consectetur adipiscing elit, */}
        </Text>

        {/* Button */}
        <View style={{ paddingTop: 32 }}>
          <ButtonContainer
            textStyle={styles.buttonText}
            style={[styles.button]}
            label={"Get Started"}
            onPress={onPressEmail}
          />
        </View>
      </View>
      {/* Footer */}
      <Text style={styles.footerText}>
        Already have an account? <Text style={styles.loginText}>Log in</Text>
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { alignItems: "center" },
  slide: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden", // Prevents overlap
  },
  topImage: {
    width: "100%",
    height: "62%",
  },
  welcomeContainer: {
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(32),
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
    fontWeight: "400",
    fontFamily: fontFamily.simple,
    lineHeight: moderateScale(24),
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3A86FF",
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(16),
    justifyContent: "center",
    borderColor: "#624DAE",
    borderWidth: 1,
    borderBottomColor: "#624DAE",
    borderBottomWidth: 3,
    height: moderateScale(52),
  },
  buttonText: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: 20,
    letterSpacing: 0.028,
    color: "#fff",
  },
  footerText: {
    fontSize: moderateScale(14),
    color: "#303C58",
    fontFamily: fontFamily.medium,
    fontWeight: "500",
    lineHeight: 20,
    marginBottom: 32,
  },
  loginText: {
    color: "#8b5cf6",
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    textDecorationLine: "underline",
    textDecorationStyle: "solid",
    lineHeight: 20,
  },
});

export default Onboarding;
