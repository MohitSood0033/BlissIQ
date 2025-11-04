import React, { useState } from "react";
import {
  View,
  Pressable,
  Text,
  FlatList,
  TouchableOpacity,
  ImageSourcePropType,
  Modal,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import { moderateScale, scale } from "@utils/scaling";
import { useTranslation } from "react-i18next";
import { TextContainer } from "@components/atoms";
import fontFamily from "@constants/fontFamily";
import ImageContainer from "../atoms/ImageContainer";
import ArrowDown from "@assets/Svg/ArrowDown";

const stylesheet = createStyleSheet((theme) => ({
  input: {
    height: moderateScale(52),
    borderColor: "#E9EBED",
    borderWidth: moderateScale(2),
    borderRadius: moderateScale(16),
    flexDirection: "row",
    paddingHorizontal: moderateScale(14),
    // paddingVertical: moderateScale(16),
    alignItems: "center",
    backgroundColor: "white",
  },
  labelStyle: {
    fontSize: scale(14),
    marginVertical: moderateScale(8),
    fontFamily: fontFamily.semiBold,
    color: "#303C58",
  },
  textStyle: {
    flex: 1,
    fontSize: scale(16),
    fontFamily: fontFamily.medium,
    marginHorizontal: moderateScale(16),
  },
  modalStyle: {
    backgroundColor: "white",
    borderRadius: 12,
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    marginHorizontal: moderateScale(20),
  },
  itemText: {
    fontSize: scale(16),
    fontFamily: fontFamily.medium,
    color: "#303C58",
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
  },
}));

interface DropdownOption {
  label: string;
  value: string;
}

interface CustomSelectOptionProps {
  label: string;
  options: DropdownOption[];
  selectedValue?: string;
  onValueChange: (value: string) => void;
  leftImage?: ImageSourcePropType | null;
  style?: object;
}

const CustomSelectOption: React.FC<CustomSelectOptionProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  leftImage,
  style,
}) => {
  const { styles } = useStyles(stylesheet);
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useTranslation();

  const selectedLabel = options.find((o) => o.value === selectedValue)?.label ?? t("Select");

  return (
    <>
      {label && <TextContainer text={label} style={styles.labelStyle} />}
      <Pressable style={[styles.input, style]} onPress={() => setIsVisible(true)}>
        {leftImage && (
          <ImageContainer
            source={leftImage}
            resizeMode="contain"
            style={{ width: moderateScale(16), height: moderateScale(16) }}
          />
        )}
        <Text
          style={[
            styles.textStyle,
            {
              color: selectedValue === undefined || selectedValue === null ? "#828A9A" : "#303C58",
            },
          ]}
        >
          {selectedLabel}
        </Text>
        <ArrowDown />
      </Pressable>

      <Modal visible={isVisible}>
        <View style={styles.modalStyle}>
          <FlatList
            data={options}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  onValueChange(item.value);
                  setIsVisible(false);
                }}
              >
                <Text style={styles.itemText}>{item.label}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </>
  );
};

export default React.memo(CustomSelectOption);
