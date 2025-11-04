import BookMarkIcon from "@assets/Svg/BookmarkIcon";
import FavIcon from "@assets/Svg/FavIcon";
import MyLearningImage from "@assets/Svg/MylearningImage";
import NotificationIcon from "@assets/Svg/NotificationIcon";
import ProfileUserIcon from "@assets/Svg/ProfileUserIcon";
import SearchIcon from "@assets/Svg/SearchIcon";
import Star from "@assets/Svg/Star";
import TranslatorIcon from "@assets/Svg/TranslatorIcon";
import { ImageContainer, TextContainer } from "@components/atoms";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import { moderateScale, scale, verticalScale } from "@utils/scaling";
import React from "react";
import type { PropsWithChildren } from "react";
import { Image, Pressable, Text, TouchableOpacity, View, ViewStyle } from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";

const stylesheet = createStyleSheet(() => ({
  headerStyle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    // marginTop: 10,
  },
  titleStyle: {
    fontSize: scale(18),
    lineHeight: scale(26),
    color: "#303C58",
    fontFamily: fontFamily.bold,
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
    height: moderateScale(50),
    width: moderateScale(50),
    borderRadius: moderateScale(25),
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
    backgroundColor: "#FFF",
    shadowColor: "rgba(24, 39, 75, 0.2)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 5,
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
  iconsContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pointsContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFCFB",
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 4,
    borderWidth: 2,
    borderColor: "#FEC601",
  },
  starIcon: {
    width: 20,
    height: 20,
    marginRight: 5,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
    textAlign: "center",
    marginTop: 2,
  },
  iconBox: {
    display: "flex",
    padding: 8,
    justifyContent: "center",
    alignContent: "center",
    borderRadius: 16,
  },
}));

type SectionProps = PropsWithChildren<{
  title?: string;
  style?: ViewStyle;
  onPress?: () => void;
  bookMark?: boolean;
  fav?: boolean;
  search?: boolean;
  notification?: boolean;
  translator?: boolean;
  coins?: any;
  onPressCoins?: any;
  coinsValue?: boolean;
  profileImage?: boolean;
  translatorIcon?: boolean;
  onPressNotification?: any;
  handleSearchPress?: any;
}>;

const MyLearningHeader = ({
  title,
  onPress,
  style,
  bookMark,
  fav,
  search,
  notification,
  coins,
  translator,
  onPressCoins,
  coinsValue,
  profileImage,
  translatorIcon,
  onPressNotification,
  handleSearchPress,
}: SectionProps): React.JSX.Element => {
  const { styles } = useStyles(stylesheet);
  return (
    <View key="header" style={{ ...styles.headerStyle, ...style }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        {profileImage ? (
          <ProfileUserIcon />
        ) : translatorIcon ? (
          <TranslatorIcon width={24} height={24} stroke={"#303C58"} />
        ) : (
          <MyLearningImage width={24} height={24} stroke={"#303C58"} />
        )}

        <TextContainer key="title" style={styles.titleStyle} text={`${title}`} />
      </View>
      <View style={[styles.iconsContainer, { gap: 8 }]}>
        {search && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              handleSearchPress();
            }}
          >
            <SearchIcon />
          </Pressable>
        )}
        {bookMark && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={onPress}
          >
            <BookMarkIcon fill={"none"} stroke={"#828A9A"} />
          </Pressable>
        )}
        {fav && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={onPress}
          >
            <FavIcon />
          </Pressable>
        )}
        {notification && (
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
        )}
        {translator && (
          <Pressable
            style={({ pressed }) => [
              styles.iconBox,
              { backgroundColor: pressed ? "#F6F6F6" : "transparent" },
            ]}
            onPress={() => {
              // handle press
            }}
          >
            <TranslatorIcon />
          </Pressable>
        )}
        {coinsValue && (
          <View style={styles.pointsContainer}>
            <Star />
            <Pressable onPress={onPressCoins}>
              <Text style={styles.pointsText}>{coins}</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
};

export default React.memo(MyLearningHeader);
