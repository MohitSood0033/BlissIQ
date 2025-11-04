import { ButtonContainer, TextContainer, WrapperContainer } from "@components/atoms";
import { AuthHeader, CustomTextInput, RememberMe } from "@components/molecules";
import fontFamily from "@constants/fontFamily";
import imagePath from "@constants/imagePath";
import { useCustomPost } from "@hooks/useMutationQuery";
import type { AuthStackParamList } from "@navigations/AuthStack";
import type { NavigationProp } from "@react-navigation/native";
import { CommonActions, useNavigation } from "@react-navigation/native";
import { useDispatch } from "@redux/hooks";
import { saveUserData } from "@redux/reducers/auth";
import { height, moderateScale, verticalScale, width } from "@utils/scaling";
import validate from "@utils/validations";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { createStyleSheet, useStyles } from "react-native-unistyles";
import LoginResponse, { LoginRequestData } from "./types";
import OnBoardingLogo from "@components/atoms/OnBoardingLogo";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";

const stylesheet = createStyleSheet(() => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    // justifyContent: "center",
    padding: 16,
  },
  bottomView: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
  },
  blueSemiCircle: {
    position: "absolute",
    width: width * 1.1,
    height: height * 0.5,
    backgroundColor: "#B0D4FF",
    borderRadius: 500,
    top: -10,
    left: -width * 0.4,
  },
  orangeSemiCircle: {
    position: "absolute",
    width: width * 1.2,
    height: height * 0.5,
    backgroundColor: "#FFE4B5",
    borderBottomRightRadius: width,
    borderBottomLeftRadius: width,
    top: height * -0.2,
    right: -width * 0.5,
  },
  backgroundWrapper: { position: "absolute", width, height },

  logo: { width: 120, height: 40, resizeMode: "contain", marginTop: 50 },
  illustration: { width: 233, height: 156, resizeMode: "contain", marginVertical: 10 },
  signupText: { fontSize: 16, color: "#424242", fontWeight: "400" },
  signupLink: { fontSize: 19, fontWeight: "700", color: "#0C2C44" },
}));

const alertFunction = (title: string, message: string) => {
  Alert.alert(
    title,
    message,
    [
      {
        text: "Cancel",
        onPress: () => {},
        style: "cancel",
      },
      { text: "OK", onPress: () => {} },
    ],
    { cancelable: false },
  );
};

const CreateAccount = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<AuthStackParamList>>();
  const [username, setUsername] = useState<string>("kminchelle");
  const [password, setPassword] = useState<string>("0lelplR");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const { styles } = useStyles(stylesheet);

  const dispatch = useDispatch();

  const onPressLogin = () => {
    navigation.navigate("Login");
  };
  const defaultAvatars = [
    { id: "1", uri: "https://example.com/avatar1.png" },
    { id: "2", uri: "https://example.com/avatar2.png" },
    { id: "3", uri: "https://example.com/avatar3.png" },
  ];

  console.log("response=====>", avatar);
  const pickImageFromGallery = () => {
    launchImageLibrary({ mediaType: "photo" }, (response) => {
      if (response.assets && response.assets.length > 0) {
        setAvatar(response.assets[0].uri);
      }
    });
  };

  const takePhoto = () => {
    launchCamera({ mediaType: "photo" }, (response) => {
      if (response.assets && response.assets.length > 0) {
        setAvatar(response.assets[0].uri);
      }
    });
  };
  return (
    <View style={styles.container}>
      <View style={styles.backgroundWrapper}>
        <View style={styles.orangeSemiCircle} />
        <View style={styles.blueSemiCircle} />
      </View>
      <ScrollView>
        <View style={{ marginVertical: moderateScale(87), alignSelf: "center" }}>
          <OnBoardingLogo />
        </View>
        <TouchableOpacity onPress={() => setModalVisible(true)} style={{ alignItems: "center" }}>
          <Image
            source={avatar ? { uri: avatar } : require("@assets/images/BatchOne.png")}
            style={{
              width: 120,
              height: 120,
              borderRadius: 80,
              marginBottom: 10,
              borderWidth: 1,
              borderColor: "white",
            }}
          />
          <Text style={{ color: "blue" }}>Add your avatar</Text>
        </TouchableOpacity>
        {/* <Image source={imagePath.icLogin} style={styles.illustration} /> */}
        <View style={{ alignContent: "flex-start", alignSelf: "flex-start" }}>
          <Text style={{ fontSize: 32, fontWeight: "700" }}> Add Profile</Text>
          <Text style={{ fontSize: 14, fontWeight: "400", color: "#424242" }}>
            Create your profile so that you will be known & notified on time{" "}
          </Text>
        </View>
        <View style={{ width: "100%", marginTop: 20 }}>
          <CustomTextInput
            value={username}
            // leftImage={imagePath.icUser}
            label="Full Name"
            placeholder="ENTER_YOUR_NAME"
            style={{ marginBottom: verticalScale(16) }}
            onChangeText={setUsername}
          />
          <CustomTextInput
            value={password}
            // leftImage={imagePath.icLock}
            label="Email"
            placeholder="ENTER_YOUR_EMAIL"
            style={{ marginBottom: verticalScale(16) }}
            keyboardType="email-address"
            onChangeText={setPassword}
          />
          <CustomTextInput
            value={password}
            // leftImage={imagePath.icLock}
            label="Phone no"
            placeholder="ENTER_YOUR_PASSWORD"
            style={{ marginBottom: verticalScale(16) }}
            keyboardType="email-address"
            onChangeText={setPassword}
          />
          <CustomTextInput
            value={password}
            // leftImage={imagePath.icLock}
            label="School"
            placeholder="RE-ENTER YOUR PASSWORD"
            style={{ marginBottom: verticalScale(16) }}
            keyboardType="email-address"
            onChangeText={setPassword}
          />
          <CustomTextInput
            value={password}
            // leftImage={imagePath.icLock}
            label="Board"
            placeholder="RE-ENTER YOUR PASSWORD"
            style={{ marginBottom: verticalScale(16) }}
            keyboardType="email-address"
            onChangeText={setPassword}
          />
          <CustomTextInput
            value={password}
            // leftImage={imagePath.icLock}
            label="Standard"
            placeholder="RE-ENTER YOUR PASSWORD"
            style={{}}
            keyboardType="email-address"
            onChangeText={setPassword}
          />
        </View>

        <ButtonContainer
          textStyle={{ color: "#FFF", fontWeight: "700" }}
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#382F8A",
            paddingVertical: 14,
            borderRadius: 8,
            width: "100%",
            justifyContent: "center",
            marginTop: 30,
          }}
          label="Create Account"
          onPress={onPressLogin}
        />

        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 20, alignSelf: "center" }}
        >
          <Text style={styles.signupText}>Already have an account?</Text>
          <TouchableOpacity onPress={onPressLogin}>
            <Text style={styles.signupLink}> Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center" }}>
          <View style={{ backgroundColor: "white", padding: 20, borderRadius: 10 }}>
            <TouchableOpacity onPress={pickImageFromGallery}>
              <Text>Select from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={takePhoto}>
              <Text>Take a Photo</Text>
            </TouchableOpacity>
            <Text style={{ marginTop: 10, fontWeight: "bold" }}>Choose Default Avatar:</Text>
            <FlatList
              horizontal
              data={defaultAvatars}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setAvatar(item.uri);
                    setModalVisible(false);
                  }}
                >
                  <Image
                    source={{ uri: item.uri }}
                    style={{ width: 50, height: 50, margin: 5, borderRadius: 25 }}
                  />
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={{ color: "red", marginTop: 10 }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CreateAccount;
