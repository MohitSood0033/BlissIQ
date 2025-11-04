import React, { useRef, useState } from "react";
import { BottomTabBar, createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Image, Platform, TouchableOpacity, Text, Dimensions, Modal } from "react-native";
import { Home, Dictionary } from "@screens/index";
import MyLearning from "@screens/MyLearning/MyLearning";
import Profile from "@screens/Profile/Profile";
import MylearningImage from "@assets/Svg/MylearningImage";
import DictionaryImage from "@assets/Svg/DictionaryImage";
import ProfileUnfilled from "@assets/Svg/ProfileUnfilled";
import UnfilledHome from "@assets/Svg/UnfilledHome";
import FilledHome from "@assets/Svg/FilledHome";
import FilledMyLearning from "@assets/Svg/FilledMyLearning";
import FilledTranslator from "@assets/Svg/FilledTranslator";
import FilledProfile from "@assets/Svg/FilledProfile";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import CustomTabBarBackground from "@components/atoms/CurvedTabBarBackground";
import LinearGradient from "react-native-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import ChatVoiceComponent from "@components/molecules/ChatVoiceComponent";
import { Modalize } from "react-native-modalize";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const responsiveScale = (size) => (SCREEN_WIDTH / 375) * size;
const Tab = createBottomTabNavigator();

const CustomTabButton = ({ children, accessibilityState, onPress }) => {
  const isSelected = accessibilityState?.selected;
  const insets = useSafeAreaInsets();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flex: 1,
        paddingBottom: insets.bottom > 0 ? moderateScale(8) : 0, // Add bottom padding for safe area
      }}
    >
      <View style={{ alignItems: "center", justifyContent: "center", gap: 6 }}>
        {children}
        {isSelected && <View style={styles.activeIndicator} />}
      </View>
    </TouchableOpacity>
  );
};

const BottomTabs = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const chatRef = useRef();
  const modalizeRef = useRef(null);
  const insets = useSafeAreaInsets();

  const openModal = () => {
    if (!isModalOpen) {
      setIsModalOpen(true);
      modalizeRef.current?.open();
    }
  };

  const closeModal = () => {
    chatRef.current?.cleanup?.();
    modalizeRef.current?.close();
    setIsModalOpen(false);
  };

  const [isModalOpen, setIsModalOpen] = useState(false);

  const BlissAIDummyScreen = () => {
    return null;
  };

  return (
    <>
      <Tab.Navigator
        tabBar={(props) => (
          <>
            {/* <CustomTabBarBackground /> */}
            <BottomTabBar {...props} />
          </>
        )}
        screenOptions={({ route }) => ({
          tabBarIcon: ({ color, focused }) => {
            const renderIcon = () => {
              switch (route.name) {
                case "Home":
                  return focused ? <FilledHome /> : <UnfilledHome />;
                case "Library":
                  return focused ? <FilledMyLearning /> : <MylearningImage stroke={color} />;
                case "Translator":
                  return focused ? <FilledTranslator /> : <DictionaryImage stroke={color} />;
                case "Profile":
                  return focused ? <FilledProfile /> : <ProfileUnfilled />;
                default:
                  return null;
              }
            };

            return (
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                <View
                  style={
                    focused
                      ? {
                          backgroundColor: "#E9F1FF",
                          paddingHorizontal: moderateScale(20),
                          paddingVertical: moderateScale(4),
                          borderRadius: moderateScale(25),
                        }
                      : null
                  }
                >
                  {renderIcon()}
                </View>
              </View>
            );
          },

          tabBarLabel: ({ color }) => (
            <Text
              style={{
                color,
                fontFamily: fontFamily.medium,
                fontSize: responsiveScale(12),
                fontWeight: "500",
                lineHeight: responsiveScale(16),
                letterSpacing: responsiveScale(0.024),
                textAlign: "center",
                marginBottom: insets.bottom > 0 ? moderateScale(8) : 0, // Adjust label position for safe area
              }}
            >
              {route.name === "BlissAI" ? "" : route.name}
            </Text>
          ),
          tabBarStyle: {
            height: responsiveScale(60) + insets.bottom, // Increased base height for better spacing
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            borderTopWidth: 0,
            zIndex: 0,
            paddingTop: moderateScale(12),
            paddingBottom: moderateScale(16),
            paddingVertical: moderateScale(8),
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.2,
            shadowRadius: 4,
            elevation: 5,
          },
          // tabBarItemStyle: {
          //   paddingBottom: Platform.select({
          //     ios: moderateScale(16),
          //     android: moderateScale(16)
          //   }),
          // },
          tabBarActiveTintColor: "#3A86FF",
          tabBarInactiveTintColor: "#596379",
          headerShown: false,
          tabBarShowLabel: true,
        })}
      >
        <Tab.Screen
          name="Home"
          component={Home}
          options={{ tabBarButton: (props) => <CustomTabButton {...props} /> }}
        />
        <Tab.Screen
          name="Library"
          component={MyLearning}
          options={{ tabBarButton: (props) => <CustomTabButton {...props} /> }}
        />
        <Tab.Screen
          name="BlissAI"
          component={BlissAIDummyScreen}
          options={{
            tabBarButton: ({ accessibilityState }) => {
              const focused = accessibilityState?.selected;
              return (
                <TouchableOpacity
                  onPress={openModal}
                  style={{
                    bottom: responsiveScale(25),
                    justifyContent: "center",
                    alignItems: "center",
                    zIndex: 2,
                    right: 4,
                    width: responsiveScale(80),
                    marginBottom: insets.bottom > 0 ? moderateScale(8) : 0, // Add bottom margin for safe area
                  }}
                >
                  <View
                    style={{
                      width: moderateScale(52),
                      height: moderateScale(52),
                      borderRadius: moderateScale(36),
                      backgroundColor: "#fff",
                      justifyContent: "center",
                      alignItems: "center",
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 2 },
                      shadowOpacity: 0.2,
                      shadowRadius: 4,
                      elevation: 5,
                    }}
                  >
                    <View
                      style={{
                        width: moderateScale(44),
                        height: moderateScale(44),
                        borderRadius: moderateScale(36),
                        backgroundColor: "#E9F1FF",
                        justifyContent: "center",
                        alignItems: "center",
                        shadowColor: "#fff",
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.2,
                        shadowRadius: 4,
                        elevation: 5,
                      }}
                    >
                      <Image
                        source={imagePath.icChatbotTab}
                        resizeMode="contain"
                        style={{
                          width: moderateScale(48),
                          height: moderateScale(48),
                          transform: [{ scale: focused ? 1.1 : 1 }],
                        }}
                      />
                    </View>
                  </View>
                  <MaskedView
                    maskElement={
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{
                          fontSize: responsiveScale(12),
                          fontFamily: fontFamily.bold,
                          textAlign: "center",
                          width: 60,
                          marginTop: moderateScale(10),
                          color: "black",
                        }}
                      >
                        Ask
                      </Text>
                    }
                  >
                    <LinearGradient
                      colors={["#3A86FF", "#235199"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    >
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={{
                          fontSize: responsiveScale(12),
                          fontFamily: fontFamily.bold,
                          textAlign: "center",
                          width: 60,
                          marginTop: moderateScale(10),
                          opacity: 0,
                        }}
                      >
                        Bliss.AI
                      </Text>
                    </LinearGradient>
                  </MaskedView>
                </TouchableOpacity>
              );
            },
          }}
        />
        <Tab.Screen
          name="Translator"
          component={Dictionary}
          options={{ tabBarButton: (props) => <CustomTabButton {...props} /> }}
        />
        <Tab.Screen
          name="Profile"
          component={Profile}
          options={{ tabBarButton: (props) => <CustomTabButton {...props} /> }}
        />
      </Tab.Navigator>
      <Modalize
        ref={modalizeRef}
        adjustToContentHeight={false}
        modalHeight={Dimensions.get("window").height * 0.9}
        withHandle={true}
        onClosed={() => setIsModalOpen(false)}
        onOpened={() => setIsModalOpen(true)}
        panGestureComponentEnabled
        modalStyle={{
          borderTopLeftRadius: moderateScale(30),
          borderTopRightRadius: moderateScale(30),
          backgroundColor: "#fff",
          overflow: "hidden",
        }}
        handlePosition="inside"
        handleStyle={{
          backgroundColor: "#ccc",
          width: moderateScale(40),
          top: moderateScale(12),
        }}
        childrenStyle={{
          paddingBottom: insets.bottom + moderateScale(20),
          paddingTop: moderateScale(20),
        }}
      >
        <ChatVoiceComponent ref={chatRef} onClose={() => modalizeRef.current?.close()} />
      </Modalize>
    </>
  );
};

const styles = {
  activeIndicator: {
    borderRadius: 3,
    backgroundColor: "#4FAAFD",
    // marginBottom: moderateScale(4), // Added margin for better spacing
  },
};

export default BottomTabs;
