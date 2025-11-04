import React, { useState } from "react";
import {
  View,
  Pressable,
  Text,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Dimensions,
} from "react-native";
import { moderateScale, scale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import ArrowDown from "@assets/Svg/ArrowDown";

const { height } = Dimensions.get("window");

interface DropdownOption {
  label: string;
  value: string;
}

interface ModernSelectOptionProps {
  label: string;
  options: DropdownOption[];
  selectedValue?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  style?: object;
}

const ModernSelectOption: React.FC<ModernSelectOptionProps> = ({
  label,
  options,
  selectedValue,
  onValueChange,
  placeholder = "Select an option",
  style,
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const selectedLabel = options.find((o) => o.value === selectedValue)?.label ?? placeholder;

  return (
    <>
      {label && <Text style={styles.labelStyle}>{label}</Text>}

      <Pressable style={[styles.input, style]} onPress={() => setIsVisible(true)}>
        <Text
          style={[
            styles.textStyle,
            {
              color: selectedValue ? "#303C58" : "#828A9A",
            },
          ]}
        >
          {selectedLabel}
        </Text>
        <ArrowDown />
      </Pressable>

      <Modal
        animationType="slide"
        transparent
        visible={isVisible}
        onRequestClose={() => setIsVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label}</Text>
              <TouchableOpacity onPress={() => setIsVisible(false)}>
                <Text style={styles.closeText}>Close</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              contentContainerStyle={{ paddingVertical: 10 }}
              renderItem={({ item }) => {
                const isSelected = item.value === selectedValue;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onValueChange(item.value);
                      setIsVisible(false);
                    }}
                    style={[styles.optionButton, isSelected && styles.optionButtonSelected]}
                  >
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  labelStyle: {
    fontSize: scale(14),
    marginVertical: moderateScale(8),
    fontFamily: fontFamily.semiBold,
    color: "#303C58",
  },
  input: {
    height: moderateScale(52),
    borderColor: "#E9EBED",
    borderWidth: moderateScale(2),
    borderRadius: moderateScale(16),
    flexDirection: "row",
    paddingHorizontal: moderateScale(14),
    alignItems: "center",
    backgroundColor: "white",
    justifyContent: "space-between",
  },
  textStyle: {
    flex: 1,
    fontSize: scale(16),
    fontFamily: fontFamily.medium,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContainer: {
    backgroundColor: "white",
    height: height * 0.5, // 50% height
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(12),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(8),
  },
  modalTitle: {
    fontSize: scale(16),
    fontFamily: fontFamily.semiBold,
    color: "#303C58",
  },
  closeText: {
    fontSize: scale(14),
    color: "#FF4D4D",
    fontFamily: fontFamily.medium,
  },
  optionButton: {
    paddingVertical: moderateScale(14),
    paddingHorizontal: moderateScale(16),
    borderRadius: 12,
  },
  optionButtonSelected: {
    backgroundColor: "#F0F4FF",
  },
  optionText: {
    fontSize: scale(16),
    fontFamily: fontFamily.medium,
    color: "#303C58",
  },
  optionTextSelected: {
    color: "#4A60E0",
    fontFamily: fontFamily.semiBold,
  },
});

export default ModernSelectOption;
