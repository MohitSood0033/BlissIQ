import ModalSheet, { ModalSheetRef } from "@components/molecules/ModalSheet";
import { useCustomQuery } from "@hooks/useMutationQuery";
import { HomeData } from "@models/HomeData";
import { HomeStackParamList } from "@navigations/MainStack";
import {
  NavigationContainer,
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native";
import { moderateScale, width } from "@utils/scaling";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import KeyValueRow from "@components/atoms/KeyValueRow";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@redux/store";
import Podium from "@components/molecules/Podium";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import MyLearningHeader from "@components/molecules/MyLearningHeader";
import ProfileComponent from "@components/atoms/ProfileComponent";
import { blissIq } from "src/services/configureAxios";
import fontFamily from "@constants/fontFamily";
import ProfileEdit from "@assets/Svg/ProfileEdit";
import ProfileCertification from "@assets/Svg/ProfileCertification";
import ProfileSettings from "@assets/Svg/ProfileSettings";
import Logout from "@assets/Svg/Logout";
import ArrowRightIcon from "@assets/Svg/ArrowRightIcon";
import { jwtDecode } from "jwt-decode";
import { removeItem } from "src/services/apiService";
import { clearCourse } from "@redux/reducers/courseSlice";
import { clearUserData } from "@redux/reducers/auth";
import ProfileUserImage from "@assets/Svg/ProfileUserImage";
import EditProfile from "./EditProfile";
import Heart from "@assets/Svg/Heart";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);

const MenuItem = ({ title, Icon, onPress, color = "#1E1E1E" }) => {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuContent}>
        <Icon />
        <Text style={[styles.menuText, { color }]}>{title}</Text>
      </View>
      <ArrowRightIcon color={title === "Logout" ? "red" : undefined} />
    </TouchableOpacity>
  );
};

const Profile = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const modalSheetRef = useRef<ModalSheetRef>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const { data: posts, isLoading, isError } = useCustomQuery<HomeData>("/products", "?limit=150");
  const { userData } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState<boolean>(false);
  const [coins, setCoins] = useState("");
  const [decodedData, setDecodedData] = useState("");
  const [dashboardData, setDashboardData] = useState(null);
  const token = userData;
  const avatarSize = width * 0.3;
  const borderRadius = avatarSize / 2;
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();

  const fetchData = useCallback(async () => {
    if (!token) {
      console.warn("No token found, API request skipped.");
      return;
    }

    setLoading(true);

    try {
      const [coinsResponse, dashboardResponse] = await Promise.all([
        blissIq.get(`/api/get-total-coins`, {
          headers: { authorization: `Bearer ${token}` },
        }),
        blissIq.get(`/api/fetch-students-dashboradDetails`, {
          headers: { authorization: `Bearer ${token}` },
        }),
      ]);

      setCoins(coinsResponse.data.total_coins);
      setDashboardData(dashboardResponse.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const fetchProfileImage = useCallback(async () => {
    if (!token) return;

    try {
      const response = await blissIq.get("/api/retrieve-profile-image", {
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      const imageUrl = response.data?.dataUrl;
      if (imageUrl) {
        setAvatar(imageUrl);
      } else {
        setAvatar(null);
      }
    } catch (err) {
      console.error("Failed to fetch profile image", err);
      setAvatar(null);
    }
  }, [token]);

  const fetchDecodeToken = useCallback((token) => {
    if (!token) {
      console.warn("No token found, decoding skipped.");
      return;
    }

    try {
      const decodedToken = jwtDecode(token);
      setDecodedData(decodedToken);
    } catch (error) {
      console.error("Invalid Token", error);
    }
  }, []);

  useEffect(() => {
    fetchDecodeToken(token);
    fetchData();
    fetchProfileImage();
  }, [token, fetchDecodeToken, fetchData, fetchProfileImage]);

  useFocusEffect(
    useCallback(() => {
      fetchProfileImage();
      fetchDecodeToken(token);
      fetchData();
    }, [token, fetchProfileImage, fetchDecodeToken, fetchData]),
  );

  const pickImageFromGallery = useCallback(() => {
    launchImageLibrary({ mediaType: "photo" }, async (response) => {
      if (response.assets && response.assets.length > 0) {
        const uri = response.assets[0].uri;
        setAvatar(uri);
        await uploadProfileImage(uri);
      }
    });
  }, [token]);

  const takePhoto = useCallback(() => {
    launchCamera({ mediaType: "photo" }, async (response) => {
      if (response.assets && response.assets.length > 0) {
        const uri = response.assets[0].uri;
        setAvatar(uri);
        await uploadProfileImage(uri);
      }
    });
  }, [token]);

  const uploadProfileImage = async (uri: string) => {
    try {
      const formData = new FormData();
      formData.append("profileImage", {
        uri,
        type: "image/jpeg",
        name: "profile.jpg",
      });

      await blissIq.post("/api/upload-profile-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          authorization: `Bearer ${token}`,
        },
      });

      fetchProfileImage();
    } catch (error) {
      console.error("Error uploading profile image:", error);
      Alert.alert("Error", "Failed to upload profile image");
    }
  };

  const onPressEditProfile = useCallback(() => {
    navigation.navigate("EditProfile");
  }, [navigation]);

  const onPressSettings = useCallback(() => {
    navigation.navigate("Settings");
  }, [navigation]);

  const onPressLogout = useCallback(() => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: async () => {
          try {
            removeItem("userData");
            dispatch(clearUserData());
            dispatch(clearCourse());
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          } catch (error) {
            console.error("Logout failed:", error);
          }
        },
        style: "destructive",
      },
    ]);
  }, [dispatch, navigation]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#FFF" }}>
      <View style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{
            padding: moderateScale(16),
            paddingBottom: 50,
          }}
          style={{ backgroundColor: "#FFF" }}
          showsVerticalScrollIndicator={false}
        >
          <MyLearningHeader
            title={"Profile"}
            profileImage={true}
            coins={coins}
            coinsValue={true}
            onPressCoins={() => navigation.navigate("LeaderBoard")}
          />

          <View style={styles.container}>
            <TouchableOpacity
              style={[
                styles.avatarContainer,
                { width: avatarSize, height: avatarSize, borderRadius },
              ]}
            >
              {avatar ? (
                <Image
                  source={{ uri: avatar }}
                  style={{ width: avatarSize, height: avatarSize, borderRadius }}
                  resizeMode="cover"
                  onError={(e) => {
                    console.error("Image load failed:", e.nativeEvent.error);
                    setAvatar(null);
                  }}
                />
              ) : (
                <ProfileUserImage />
              )}
            </TouchableOpacity>

            <Text style={styles.name}>
              {decodedData?.first_name} {decodedData?.last_name}
            </Text>
            <Text style={styles.email}>{decodedData?.email}</Text>
          </View>

          <ProfileComponent
            enrolled={dashboardData?.studentsData[0]?.total_enrolled_courses}
            inProgress={dashboardData?.studentsData[0]?.total_in_progress_courses}
            finished={dashboardData?.studentsData[0]?.total_finished_courses}
            onPressEnrolled={() => navigation.navigate("Library", { initialFilter: "My Courses" })}
            onPressInProgress={() =>
              navigation.navigate("Library", { initialFilter: "In progress" })
            }
            onPressFinished={() => navigation.navigate("Library", { initialFilter: "Completed" })}
          />

          <View style={styles.buttonContainer}>
            <MenuItem title="Edit Profile" Icon={ProfileEdit} onPress={onPressEditProfile} />
            {/* <View style={styles.divider} />
           <MenuItem title="My Certifications" Icon={ProfileCertification} onPress={() => {}} /> */}
            <View style={styles.divider} />
            <MenuItem
              title="Favorites"
              Icon={Heart}
              onPress={() => navigation.navigate("FavoritesScreen")}
            />
            <View style={styles.divider} />
            <MenuItem title="Settings" Icon={ProfileSettings} onPress={onPressSettings} />
            <View style={styles.divider} />
            <MenuItem title="Logout" Icon={Logout} onPress={onPressLogout} color="#FF3B30" />
          </View>
        </ScrollView>

        <Modal
          visible={modalVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setModalVisible(false);
                  pickImageFromGallery();
                }}
              >
                <Text style={styles.modalButtonText}>Choose from Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  setModalVisible(false);
                  takePhoto();
                }}
              >
                <Text style={styles.modalButtonText}>Take Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    marginTop: 10,
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingVertical: 10,
  },
  container: {
    alignItems: "center",
    marginTop: 24,
  },
  avatarContainer: {
    backgroundColor: "#FABCA6",
    justifyContent: "center",
    alignItems: "center",
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#303C58",
    marginTop: moderateScale(16),
    fontFamily: fontFamily.bold,
  },
  email: {
    fontSize: 14,
    color: "#828A9A",
    marginTop: 8,
    fontFamily: fontFamily.medium,
    fontWeight: "500",
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  menuContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  menuText: {
    fontSize: 14,
    textAlign: "center",
    fontWeight: "500",
    marginLeft: 16,
    color: "#303C58",
    fontFamily: fontFamily.medium,
  },
  divider: {
    height: 2,
    backgroundColor: "#E9EBED",
    marginVertical: 5,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#FFF",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  modalButton: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E9EBED",
  },
  modalButtonText: {
    fontSize: 16,
    color: "#303C58",
    textAlign: "center",
  },
  cancelButton: {
    padding: 16,
    marginTop: 10,
  },
  cancelButtonText: {
    fontSize: 16,
    color: "#FF3B30",
    textAlign: "center",
    fontWeight: "bold",
  },
});

export default Profile;
