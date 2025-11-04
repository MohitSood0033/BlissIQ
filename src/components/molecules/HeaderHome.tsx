import Heart from "@assets/Svg/Heart";
import NotificationIcon from "@assets/Svg/NotificationIcon";
import SearchIcon from "@assets/Svg/SearchIcon";
import Star from "@assets/Svg/Star";
import fontFamily from "@constants/fontFamily";
import { moderateScale, scale, verticalScale } from "@utils/scaling";
import React from "react";
import type { PropsWithChildren } from "react";
import { Image, Platform, Pressable, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createStyleSheet, useStyles } from "react-native-unistyles";

const stylesheet = createStyleSheet(() => ({
  headerStyle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleStyle: {
    fontSize: 20,
    lineHeight: scale(27),
    fontFamily: fontFamily.semiBold,
  },
  descStyle: {
    fontSize: scale(14),
    lineHeight: scale(27),
    marginTop: verticalScale(8),
    opacity: 0.5,
    marginBottom: verticalScale(24),
    fontFamily: fontFamily.regular,
  },
  profileImage: {
    height: moderateScale(48),
    width: moderateScale(48),
    borderRadius: moderateScale(48),
  },
  // icon: {
  //   width: moderateScale(44),
  //   height: moderateScale(44),
  //   paddingVertical: 10,
  //   paddingHorizontal: 16,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   borderRadius: 12,
  //   borderColor: "#F3F4F6",
  //   borderWidth: 0.1,
  //   backgroundColor: "#FFF",
  //   shadowColor: "rgba(24, 39, 75, 0.2)",
  //   shadowOffset: { width: 0, height: 2 },
  //   shadowOpacity: 1,
  //   shadowRadius: 15,
  //   elevation: 5,
  // },
  // icon1: {
  //   width: moderateScale(44),
  //   height: moderateScale(44),
  //   // paddingVertical: 10,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   borderRadius: 12,
  //   borderColor: "#F3F4F6",
  //   borderWidth: 0.1,
  //   backgroundColor: "#FFF",
  //   shadowColor: "rgba(24, 39, 75, 0.2)",
  //   shadowOffset: { width: 0, height: 2 },
  //   shadowOpacity: 1,
  //   shadowRadius: 15,
  //   elevation: 5,
  //   marginLeft: 50,
  // },
  subTitleStyle: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 19,
    alignSelf: "stretch",
    color: "#6B7280",
  },
  pointsContainer: {
    justifyContent: "center",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFDF5",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
    borderWidth: 2,
    borderColor: "#FEC601",
    display: "flex",
  },
  starIcon: {
    // width: 20,
    // height: 20,
    // marginRight: 5,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
    textAlign: "center",
    lineHeight: 20,
    top: 1,
  },
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    display: "flex",
    padding: 8,
    justifyContent: "center",
    alignContent: "center",
    borderRadius: 16,
  },
  icon: {
    width: 24,
    height: 24,
    marginLeft: 15,
  },
  notificationDot: {
    position: "absolute",
    top: 0,
    right: 2,
    width: 8,
    height: 8,
    backgroundColor: "#FEC601",
    borderRadius: 4,
  },
}));

type SectionProps = PropsWithChildren<{
  title?: string;
  style?: ViewStyle;
  onPress?: () => void;
  subtitle?: string;
  onPressTranslator?: () => void;
  coins?: any;
  onPressCoins?: any;
  onPressNotification?: any;
  onPressSearch?: any;
  onPressFav?: any;
}>;

const HeaderHome = ({
  title,
  onPress,
  style,
  subtitle,
  onPressTranslator,
  coins,
  onPressCoins,
  onPressNotification,
  onPressSearch,
  onPressFav,
}: SectionProps): React.JSX.Element => {
  const { styles } = useStyles(stylesheet);
  console.log("coins", coins);

  return (
    <SafeAreaView
      edges={["top"]} // ensures only the top safe area is applied
      style={{
        backgroundColor: "#fff", // match your header background
        paddingTop: Platform.OS === "android" ? 0 : 0, // Android already has padding
      }}
    >
      <View key="header" style={{ ...styles.headerStyle, ...style }}>
        <View style={[styles.pointsContainer, { gap: 4 }]}>
          <Star style={{ height: 20, width: 20 }} />
          <Pressable onPress={onPressCoins}>
            <Text style={styles.pointsText}>{coins}</Text>
          </Pressable>
        </View>

        {/* Icons */}
        <View style={[styles.iconsContainer, { gap: 0 }]}>
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              onPressSearch();
            }}
          >
            <SearchIcon />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              onPressFav();
            }}
          >
            <Heart />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              onPressNotification();
            }}
          >
            <View style={{ position: "relative" }}>
              <NotificationIcon />
              {/* <View style={styles.notificationDot} /> */}
            </View>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default React.memo(HeaderHome);
