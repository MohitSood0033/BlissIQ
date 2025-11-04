import React, { useState } from "react";
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ImageSourcePropType,
  Pressable,
} from "react-native";
import { moderateScale, scale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import EyeOpen from "@assets/Svg/EyeOpen";
import EyeClose from "@assets/Svg/EyeClose";

interface Props extends TextInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  rightImage?: boolean;
  leftImage?: ImageSourcePropType | null;
  style?: object;
  onPressRight?: () => void;
  secureTextEntry?: boolean;
}

const CustomUnderlineInput: React.FC<Props> = ({
  label,
  value,
  onChangeText,
  rightImage,
  leftImage,
  onPressRight,
  secureTextEntry = false,
  error,
  ...rest
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
    if (onPressRight) {
      onPressRight();
    }
  };

  const styles = StyleSheet.create({
    container: {
      width: "100%",
      marginBottom: moderateScale(24),
    },
    labelContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
    },
    label: {
      fontSize: scale(12),
      fontFamily: fontFamily.semiBold,
      color: "#303C58",
      marginBottom: moderateScale(4),
      flexShrink: 1,
    },
    inputWrapper: {
      position: "relative",
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      width: "100%",
    },
    input: {
      flex: 1,
      fontSize: scale(14),
      fontFamily: fontFamily.medium,
      paddingVertical: moderateScale(12),
      paddingRight: rightImage && secureTextEntry ? moderateScale(30) : 0,
      paddingHorizontal: 0,
      backgroundColor: "transparent",
      minHeight: moderateScale(40),
      color: "#303C58", // Force text color
    },
    underline: {
      height: 1,
      backgroundColor: "#3A86FF",
      marginTop: 4,
    },
    errorText: {
      marginTop: 4,
      fontSize: scale(12),
      color: "#FF3B30",
      fontFamily: fontFamily.medium,
      flexShrink: 1,
    },
    iconContainer: {
      position: "absolute",
      right: 0,
      height: "100%",
      justifyContent: "center",
      paddingHorizontal: moderateScale(8),
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={styles.label} numberOfLines={2}>
          {label}
        </Text>
      </View>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[styles.input, rest.style]} // Merge custom styles
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#A0A3BD"
          selectionColor="#3A86FF"
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          {...rest}
        />
        {rightImage && secureTextEntry && (
          <Pressable style={styles.iconContainer} onPress={togglePasswordVisibility}>
            {isPasswordVisible ? <EyeOpen /> : <EyeClose />}
          </Pressable>
        )}
      </View>
      <View style={[styles.underline, error && { backgroundColor: "#FF3B30" }]} />

      {error && (
        <Text style={styles.errorText} numberOfLines={2}>
          {error}
        </Text>
      )}
    </View>
  );
};

export default CustomUnderlineInput;
