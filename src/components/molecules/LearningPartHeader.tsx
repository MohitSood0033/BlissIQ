import BackBlueArrow from "@assets/Svg/BackBlueArrow";
import FilterIcon from "@assets/Svg/FilterIcon";
import FourSquare from "@assets/Svg/FourSquare";
import GoBack from "@assets/Svg/GoBack";
import MenuIcon from "@assets/Svg/MenuIcon";
import NotificationIcon from "@assets/Svg/NotificationIcon";
import SearchIcon from "@assets/Svg/SearchIcon";
import ThreeDotIcon from "@assets/Svg/ThreeDotIcon";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import { moderateScale, scale, verticalScale } from "@utils/scaling";
import React from "react";
import type { PropsWithChildren } from "react";
import { Image, Pressable, Text, View, ViewStyle } from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";

const stylesheet = createStyleSheet(() => ({
  headerStyle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: moderateScale(16),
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
  icon: {
    width: moderateScale(44),
    height: moderateScale(44),
    paddingVertical: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
    borderColor: "#F3F4F6",
    borderWidth: 0.1,
    backgroundColor: "#FFF", // Background color enhances shadow visibility

    // iOS Shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,

    // Android Shadow
    elevation: 8, // Increase elevation for better visibility
  },
  subTitleStyle: {
    fontSize: 14,
    fontWeight: "500",
    lineHeight: 19,
    alignSelf: "stretch",
    color: "#6B7280",
  },
  iconBox: {
    display: "flex",
    padding: 8,
    justifyContent: "center",
    alignContent: "center",
    borderRadius: 16,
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
  onPressMenu?: () => void;
  onPressBack?: () => void;
  notification?: boolean;
  threeDots?: boolean;
  fourSquare?: boolean;
  menuIcon?: boolean;
  name?: string;
  search?: boolean;
  onPressNotification?: () => void;
  onPressSearch?: any;
  signIn?: any;
  filter?: boolean;
  onPressFilter?: () => void;
  reportIcon?: boolean;
  onPressReport?: () => void;
}>;

const LearningPartHeader = ({
  title,
  onPress,
  style,
  subtitle,
  onPressBack,
  onPressMenu,
  notification,
  threeDots,
  fourSquare,
  menuIcon,
  onPressNotification,
  name,
  search,
  onPressSearch,
  signIn,
  filter,
  onPressFilter,
  reportIcon,
  onPressReport,
}: SectionProps): React.JSX.Element => {
  const { styles } = useStyles(stylesheet);
  return (
    <View key="header" style={{ ...styles.headerStyle, ...style }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
        <Pressable key="setting" onPress={onPressBack}>
          {signIn ? <BackBlueArrow /> : <GoBack stroke="black" width={30} height={30} />}
        </Pressable>

        <Text
          style={{
            fontSize: 20,
            color: "black",
            marginLeft: 16,
            alignSelf: "center",
            fontFamily: fontFamily.semiBold,
          }}
        >
          {title}
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {search && (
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
        )}
        {filter && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              onPressFilter();
            }}
          >
            <FilterIcon />
          </Pressable>
        )}
        {notification && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={onPressNotification}
          >
            <View style={{ position: "relative" }}>
              <NotificationIcon />
              {/* <View style={styles.notificationDot} /> */}
            </View>
          </Pressable>
        )}

        {threeDots && (
          <Pressable style={styles.icon} key="setting" onPress={onPressMenu}>
            <ThreeDotIcon />
          </Pressable>
        )}
        {fourSquare && (
          <Pressable style={styles.icon} key="setting" onPress={onPressMenu}>
            <FourSquare />
          </Pressable>
        )}
        {menuIcon && (
          <Pressable style={styles.icon} key="setting" onPress={onPressMenu}>
            <MenuIcon />
          </Pressable>
        )}
        {reportIcon && (
          <Pressable style={styles.icon} key="setting" onPress={onPressReport}>
            <Image
              source={imagePath.icReport}
              style={{ width: moderateScale(24), height: moderateScale(24), resizeMode: "contain" }}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default React.memo(LearningPartHeader);
