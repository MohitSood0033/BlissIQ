import GoogleIcon from "@assets/Svg/GoogleIcon";
import { TextContainer } from "@components/atoms";
import { moderateScale } from "@utils/scaling";
import React from "react";
import {
  ActivityIndicator,
  Image,
  ImageSourcePropType,
  Pressable,
  PressableProps,
  View,
  ViewStyle,
} from "react-native";
import { UnistylesRuntime, createStyleSheet, useStyles } from "react-native-unistyles";

const stylesheet = createStyleSheet((theme) => ({
  btnStyle: (isDarkMode: boolean) => ({
    height: moderateScale(52),
    backgroundColor: isDarkMode ? theme.colors.white : theme.colors.black,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: moderateScale(8),
    flexDirection: "row",
    paddingHorizontal: moderateScale(16),
  }),
  contentContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconStyle: {
    width: moderateScale(20),
    height: moderateScale(20),
    marginRight: moderateScale(8),
    resizeMode: "contain",
  },
}));

interface CustomButtonProps extends PressableProps {
  label: string;
  style?: ViewStyle;
  textStyle?: object;
  isLoading?: boolean;
  leftIcon?: any; // <-- image prop
}

const ButtonContainer: React.FC<CustomButtonProps> = ({
  label,
  isLoading,
  style,
  textStyle,
  leftIcon,
  ...props
}) => {
  const { styles, theme } = useStyles(stylesheet);
  const isDarkMode = UnistylesRuntime.themeName === "dark";

  return (
    <Pressable style={[styles.btnStyle(isDarkMode), style]} {...props}>
      {isLoading ? (
        <ActivityIndicator color={isDarkMode ? theme.colors.black : theme.colors.white} />
      ) : (
        <View style={styles.contentContainer}>
          {leftIcon && <GoogleIcon />}
          <TextContainer
            text={label}
            style={{
              color: isDarkMode ? theme.colors.black : theme.colors.white,
              ...textStyle,
            }}
          />
        </View>
      )}
    </Pressable>
  );
};

export default React.memo(ButtonContainer);
