import { TextContainer } from "@components/atoms";
import fontFamily from "@constants/fontFamily";
import { moderateScale, scale } from "@utils/scaling";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import type { TextInputProps } from "react-native";
import { ImageSourcePropType, Pressable, TextInput, View, Text } from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import ImageContainer from "../atoms/ImageContainer";
import EyeClose from "@assets/Svg/EyeClose";
import EyeOpen from "@assets/Svg/EyeOpen";

const stylesheet = createStyleSheet((theme) => ({
  input: {
    height: moderateScale(52),
    borderColor: "#E9EBED",
    borderWidth: moderateScale(2),
    borderRadius: moderateScale(16),
    flexDirection: "row",
    paddingHorizontal: moderateScale(14),
    paddingVertical: moderateScale(16),
    alignItems: "center",
    backgroundColor: "white",
  },
  inputError: {
    borderColor: "#FF3B30", // Red color for error state
  },
  textInputStyle: {
    flex: 1,
    marginHorizontal: moderateScale(8),
    height: moderateScale(52),
    color: "black",
    fontFamily: fontFamily.medium,
    fontSize: scale(16),
  },
  labelStyle: {
    fontSize: scale(14),
    marginVertical: moderateScale(8),
    fontFamily: fontFamily.semiBold,
    color: "#303C58",
  },
  errorText: {
    fontSize: scale(12),
    color: "#FF3B30",
    marginTop: moderateScale(4),
    fontFamily: fontFamily.medium,
  },
}));

interface CustomTextInputProps extends TextInputProps {
  placeholder: string;
  onChangeText: (text: string) => void;
  label: string;
  rightImage?: boolean;
  leftImage?: ImageSourcePropType | null;
  style?: object;
  onPressRight?: () => void;
  secureTextEntry?: boolean;
  error?: string; // Add error prop
}

const CustomTextInput: React.FC<CustomTextInputProps> = ({
  placeholder,
  onChangeText,
  label,
  rightImage,
  leftImage,
  style,
  onPressRight,
  secureTextEntry = false,
  error, // Destructure error prop
  ...rest
}) => {
  const [text, setText] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const { styles, theme } = useStyles(stylesheet);
  const { t } = useTranslation();

  const handleTextChange = (inputText: string) => {
    setText(inputText);
    if (onChangeText) {
      onChangeText(inputText);
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
    if (onPressRight) {
      onPressRight();
    }
  };

  return (
    <>
      {label ? <TextContainer text={label} style={styles.labelStyle} /> : null}
      <View
        style={[
          styles.input,
          error ? styles.inputError : {}, // Apply error style if error exists
          style,
        ]}
      >
        {leftImage ? (
          <ImageContainer
            resizeMode="contain"
            style={{ height: moderateScale(16), width: moderateScale(16) }}
            source={leftImage}
          />
        ) : null}
        <TextInput
          style={styles.textInputStyle}
          placeholder={t(`${placeholder}`)}
          onChangeText={handleTextChange}
          value={text}
          placeholderTextColor={"grey"}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          {...rest}
        />
        {rightImage && secureTextEntry ? (
          <Pressable onPress={togglePasswordVisibility}>
            {isPasswordVisible ? <EyeOpen /> : <EyeClose />}
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </>
  );
};

export default React.memo(CustomTextInput);
