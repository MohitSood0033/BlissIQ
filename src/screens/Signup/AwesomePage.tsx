import React, { useState } from "react";
import { View, Text, SafeAreaView } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { AuthStackParamList } from "@navigations/AuthStack";
import { moderateScale, verticalScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import Awesome from "@assets/Svg/Awesome";
import { ButtonContainer } from "@components/atoms";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const AwesomePage = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<AuthStackParamList, "AwesomePage">>();
  const { email, password } = route.params;
  const [isLoading, setIsLoading] = useState(false);

  const { styles } = useStyles(stylesheet);
  const insets = useSafeAreaInsets();

  const handleAwesome = () => {
    setIsLoading(true);
    setTimeout(() => {
      navigation.navigate("StudentSelectionScreen", { email, password });
      setIsLoading(false);
    }, 1000);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }}>
      {/* Content */}
      <View
        style={{
          flex: 1,
          paddingHorizontal: moderateScale(16),
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Awesome />
        <Text
          style={{
            fontSize: moderateScale(32),
            fontFamily: fontFamily.semiBold,
            color: "#303C58",
            marginTop: verticalScale(16),
          }}
          allowFontScaling
        >
          Awesome!
        </Text>
        <Text
          style={{
            fontSize: moderateScale(16),
            fontFamily: fontFamily.regular,
            color: "#596379",
            textAlign: "center",
            marginTop: verticalScale(8),
          }}
          allowFontScaling
        >
          Now answer some questions to identify your preferences
        </Text>
      </View>

      {/* Bottom Button */}
      <View
        style={{
          paddingHorizontal: moderateScale(16),
          paddingBottom: insets.bottom + verticalScale(20),
        }}
      >
        <ButtonContainer
          textStyle={{ color: "#FFF", fontFamily: fontFamily.medium }}
          style={[styles.button, isLoading && { opacity: 0.7 }]}
          label={isLoading ? "" : "Continue"}
          onPress={handleAwesome}
          disabled={isLoading}
          isLoading={isLoading}
        />
      </View>
    </SafeAreaView>
  );
};

export default AwesomePage;

const stylesheet = createStyleSheet(() => ({
  button: {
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
    width: "100%",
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
    marginVertical: verticalScale(20),
  },
  line: {
    flex: 1,
    height: 2,
    backgroundColor: "#E9EBED",
  },
  text: {
    color: "#FFFFFF",
    fontSize: moderateScale(16),
    fontFamily: fontFamily.semiBold,
  },
  footerText: {
    fontSize: moderateScale(14),
    color: "#303C58",
    marginBottom: moderateScale(10),
    fontFamily: fontFamily.medium,
    alignSelf: "center",
  },
  loginText: {
    color: "#3A86FF",
    fontFamily: fontFamily.semiBold,
    textDecorationLine: "underline",
  },
}));
