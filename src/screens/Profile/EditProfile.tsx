import React, { useState, useEffect, useCallback } from "react";
import {
  ActionSheetIOS,
  Alert,
  BackHandler,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  Linking,
  KeyboardAvoidingView,
} from "react-native";
import * as ImagePicker from "react-native-image-picker";
import { request, PERMISSIONS, RESULTS } from "react-native-permissions";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { moderateScale, verticalScale, width } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { CustomTextInput } from "@components/molecules";
import CustomSelectOption from "@components/molecules/CustomSelectOption";
import EditProfileUserImage from "@assets/Svg/EditProfileUserImage";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";
import ModernSelectOption from "@components/molecules/ModernSelectOption";
import EditProfileModal from "@components/atoms/EditProfileModal";
import apiConfig from "@utils/apiConfig";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import EditIcon from "@assets/Svg/EditIcon";
import DateTimePicker from "@react-native-community/datetimepicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

type EditProfileRequestData = {
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  contact_number: string | null;
  role: string;
  user_id: number;
  org_id: number;
  mentor_id: number | null;
  gender: string | null;
  birthdate: string | null;
  alternative_number: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: number | null;
  class: number | null;
  mother_tongue: any;
  preferred_language: string | null;
  preferred_audio_language: string | null;
};

type ValidationErrors = {
  first_name?: string;
  last_name?: string;
  email?: string;
  contact_number?: string;
  alternative_number?: string;
  birthdate?: string;
  zip_code?: string;
};

const avatarSize = width * 0.3;
const borderRadius = avatarSize / 2;

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const classOptions = [
  { label: "Class - Nursery", value: 1 },
  { label: "Class - LKG", value: 2 },
  { label: "Class - UKG", value: 3 },
  { label: "Class - I", value: 4 },
  { label: "Class - II", value: 5 },
  { label: "Class - III", value: 6 },
  { label: "Class - IV", value: 7 },
  { label: "Class - V", value: 8 },
];

const motherTongueOptions = [
  { label: "Hindi", value: "hindi" },
  { label: "English", value: "english" },
  { label: "Bengali", value: "bengali" },
  { label: "Telugu", value: "telugu" },
  { label: "Marathi", value: "marathi" },
  { label: "Tamil", value: "tamil" },
  { label: "Urdu", value: "urdu" },
  { label: "Gujarati", value: "gujarati" },
  { label: "Kannada", value: "kannada" },
  { label: "Odia", value: "odia" },
  { label: "Punjabi", value: "punjabi" },
  { label: "Malayalam", value: "malayalam" },
  { label: "Assamese", value: "assamese" },
  { label: "Sanskrit", value: "sanskrit" },
  { label: "Other", value: "other" },
];

const formatToDisplay = (date: string | null) => {
  if (!date) return "";
  const [y, m, d] = date.split("-");
  return `${d}-${m}-${y}`;
};

const formatToApi = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatToDisplayFromDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${day}-${month}-${year}`;
};

const EditProfile = (): React.JSX.Element => {
  const navigation = useNavigation();
  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;
  const insets = useSafeAreaInsets();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isModalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [isSuccessModalVisible, setIsSuccessModalVisible] = useState(false);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [displayBirthdate, setDisplayBirthdate] = useState("");
  const [tempDate, setTempDate] = useState<Date | null>(null);
  const [editProfileData, setEditProfileData] = useState<EditProfileRequestData>({
    first_name: "",
    middle_name: "",
    last_name: "",
    email: "",
    contact_number: "",
    role: "",
    user_id: 0,
    org_id: 0,
    mentor_id: null,
    gender: null,
    birthdate: null,
    alternative_number: null,
    address: null,
    city: null,
    state: null,
    zip_code: null,
    class: null,
    mother_tongue: null,
    preferred_language: null,
    preferred_audio_language: null,
  });

  useEffect(() => {
    const fetchData = async () => {
      await fetchUserDetails();
      if (!imageUri) {
        try {
          const imageResponse = await axios.get(`${BASE_URL}/retrieve-profile-image`, {
            headers: {
              authorization: `Bearer ${token}`,
            },
          });
          if (imageResponse.data?.dataUrl) {
            setImageUri(imageResponse.data.dataUrl);
          }
        } catch (err) {
          console.error("Failed to fetch profile image", err);
        }
      }
    };
    if (token) {
      fetchData();
    }
  }, [token]);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    // Always hide the picker first
    setShowDatePicker(false);

    if (event.type === "dismissed") {
      return;
    }

    if (event.type === "set" && selectedDate) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");

      const apiDate = `${year}-${month}-${day}`;
      const displayDate = `${day}-${month}-${year}`;

      handleInputChange("birthdate", apiDate);
      setDisplayBirthdate(displayDate);
    }
  };

  const validateEmail = (email: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePhone = (phone: string): boolean => /^[0-9]{10}$/.test(phone.replace(/\D/g, ""));

  const validateBirthdate = (date: string): boolean => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(date)) return false;
    const inputDate = new Date(date);
    return inputDate <= new Date();
  };

  const validateZipCode = (zip: string): boolean => /^[0-9]{5,6}$/.test(zip);

  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    if (!editProfileData.first_name?.trim()) {
      errors.first_name = "First name is required";
    } else if (editProfileData.first_name.trim().length < 2) {
      errors.first_name = "First name must be at least 2 characters";
    }

    if (!editProfileData.last_name?.trim()) {
      errors.last_name = "Last name is required";
    } else if (editProfileData.last_name.trim().length < 2) {
      errors.last_name = "Last name must be at least 2 characters";
    }

    if (!editProfileData.email) {
      errors.email = "Email is required";
    } else if (!validateEmail(editProfileData.email)) {
      errors.email = "Please enter a valid email address";
    }

    if (editProfileData.contact_number && !validatePhone(editProfileData.contact_number)) {
      errors.contact_number = "Please enter a valid 10-digit phone number";
    }

    if (editProfileData.alternative_number && !validatePhone(editProfileData.alternative_number)) {
      errors.alternative_number = "Please enter a valid 10-digit phone number";
    }

    if (editProfileData.birthdate && !validateBirthdate(editProfileData.birthdate)) {
      errors.birthdate = "Please enter a valid date in DD-MM-YYYY format";
    }

    if (editProfileData.zip_code && !validateZipCode(editProfileData.zip_code.toString())) {
      errors.zip_code = "Please enter a valid 5 or 6 digit zip code";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const fetchUserDetails = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${BASE_URL}/my-details`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.data.success && response.data.data?.length > 0) {
        const userDetails = response.data.data[0];
        setEditProfileData({
          first_name: userDetails.first_name || "",
          middle_name: userDetails.middle_name || "",
          last_name: userDetails.last_name || "",
          email: userDetails.email || "",
          contact_number: userDetails.contact_number || "",
          role: userDetails.role || "",
          user_id: userDetails.id || 0,
          org_id: userDetails.org_id || 0,
          mentor_id: userDetails.mentor_id || null,
          gender: userDetails.gender || null,
          birthdate: userDetails.birthdate || null,
          alternative_number: userDetails.alternative_number || null,
          address: userDetails.address || null,
          city: userDetails.city || null,
          state: userDetails.state || null,
          zip_code: userDetails.zip_code || null,
          class: userDetails.class || null,
          mother_tongue: userDetails.mother_tongue || null,
          preferred_language: userDetails.preferred_language || null,
          preferred_audio_language: userDetails.preferred_audio_language || null,
        });
        setDisplayBirthdate(formatToDisplay(userDetails.birthdate));
      }
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      Alert.alert("Error", "Failed to load user details");
    }
  };

  const handleImagePick = async () => {
    try {
      if (Platform.OS === "ios") {
        ActionSheetIOS.showActionSheetWithOptions(
          {
            options: ["Take Photo", "Choose from Gallery", "Cancel"],
            cancelButtonIndex: 2,
          },
          async (buttonIndex) => {
            if (buttonIndex === 0) {
              openCamera();
            } else if (buttonIndex === 1) {
              openGallery();
            }
          },
        );
      } else {
        setModalVisible(true);
      }
    } catch (error) {
      console.error("Error handling image pick:", error);
      Alert.alert("Error", "Failed to access image options");
    }
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === "ios") {
        return true;
      } else {
        const result = await request(PERMISSIONS.ANDROID.CAMERA);
        return result === RESULTS.GRANTED;
      }
    } catch (error) {
      console.error("Camera permission error:", error);
      return false;
    }
  };

  const requestStoragePermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === "ios") {
        return true;
      } else {
        if (Platform.Version >= 33) {
          const result = await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
          return result === RESULTS.GRANTED;
        } else {
          const readResult = await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
          return readResult === RESULTS.GRANTED;
        }
      }
    } catch (error) {
      console.error("Storage permission error:", error);
      return false;
    }
  };

  const openCamera = () => {
    console.log("Opening camera...");
    ImagePicker.launchCamera(
      {
        mediaType: "photo",
        quality: 0.7,
        includeBase64: false,
        maxWidth: 800,
        maxHeight: 800,
        saveToPhotos: false,
        cameraType: "front",
      },
      (response) => {
        console.log("Camera response:", response);
        if (response.didCancel) {
          console.log("User cancelled camera");
        } else if (response.errorCode) {
          console.log("Camera error:", response.errorCode, response.errorMessage);
          if (response.errorCode === "permission") {
            Alert.alert(
              "Permission Required",
              "Camera permission is required to take photos. Please enable it in Settings.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Open Settings",
                  onPress: () => {
                    if (Platform.OS === "ios") {
                      Linking.openURL("app-settings:");
                    } else {
                      Linking.openSettings();
                    }
                  },
                },
              ],
            );
          } else {
            Alert.alert("Error", response.errorMessage || "Camera error");
          }
        } else if (response.assets?.[0]?.uri) {
          handleImageSelected(response.assets[0]);
        } else {
          console.log("Unexpected camera response:", response);
        }
      },
    );
  };

  const openGallery = () => {
    console.log("Opening gallery...");
    ImagePicker.launchImageLibrary(
      {
        mediaType: "photo",
        quality: 0.7,
        includeBase64: false,
        maxWidth: 800,
        maxHeight: 800,
        selectionLimit: 1,
      },
      (response) => {
        console.log("Gallery response:", response);
        if (response.didCancel) {
          console.log("User cancelled gallery");
        } else if (response.errorCode) {
          console.log("Gallery error:", response.errorCode, response.errorMessage);
          if (response.errorCode === "permission") {
            Alert.alert(
              "Permission Required",
              "Photo library access is required to choose photos. Please enable it in Settings.",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Open Settings",
                  onPress: () => {
                    if (Platform.OS === "ios") {
                      Linking.openURL("app-settings:");
                    } else {
                      Linking.openSettings();
                    }
                  },
                },
              ],
            );
          } else {
            Alert.alert("Error", response.errorMessage || "Gallery error");
          }
        } else if (response.assets?.[0]?.uri) {
          handleImageSelected(response.assets[0]);
        } else {
          console.log("Unexpected gallery response:", response);
        }
      },
    );
  };

  const handleImageSelected = (imageAsset) => {
    setImageUri(imageAsset.uri);
    uploadImage(imageAsset);
  };

  const uploadImage = async (imageAsset) => {
    if (!token || !imageAsset) return;

    setIsImageLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", {
        uri: imageAsset.uri,
        type: imageAsset.type || "image/jpeg",
        name: imageAsset.fileName || `profile-${Date.now()}.jpg`,
      });

      const response = await axios.put(`${BASE_URL}/update-profile-image`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data) {
        Alert.alert("Success", "Profile image updated successfully");
      } else {
        throw new Error(response.data.message || "Failed to update profile image");
      }
    } catch (error) {
      console.error("Image upload error:", error);
      Alert.alert("Error", "Failed to update profile image");
      setImageUri(null);
    } finally {
      setIsImageLoading(false);
    }
  };

  const handleBackPress = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else if (Platform.OS === "android") {
      BackHandler.exitApp();
    }
    return true;
  }, [navigation]);

  const handleInputChange = (field: keyof EditProfileRequestData, value: string) => {
    setEditProfileData((prev) => ({ ...prev, [field]: value }));
    if (validationErrors[field as keyof ValidationErrors]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field as keyof ValidationErrors];
        return newErrors;
      });
    }
  };

  const handleSaveProfile = async () => {
    if (!token) return;
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fix the errors in the form");
      return;
    }

    try {
      setIsLoading(true);

      const payload = {
        first_name: editProfileData?.first_name || null,
        last_name: editProfileData?.last_name || null,
        contact_number: editProfileData?.contact_number || null,
        gender: editProfileData?.gender || null,
        birthdate: editProfileData?.birthdate || null,
        address: editProfileData?.address || null,
        city: editProfileData?.city || null,
        state: editProfileData?.state || null,
        user_id: editProfileData?.user_id || null,
        class: editProfileData?.class !== null ? Number(editProfileData.class) : null,
        mother_tongue: editProfileData?.mother_tongue || null,
        zip_code: editProfileData?.zip_code !== null ? Number(editProfileData.zip_code) : null,
      };

      const response = await axios.put(`${BASE_URL}/update-mydetails`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.data.success) {
        setIsSuccessModalVisible(true);
      } else {
        throw new Error(response.data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Profile update error:", error);
      Alert.alert("Error", error.message || "Failed to update profile");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <LearningPartHeader title={"Edit Profile"} onPressBack={handleBackPress} />

      <View style={styles.avatarWrapper}>
        <TouchableOpacity onPress={handleImagePick} activeOpacity={0.7} disabled={isImageLoading}>
          <View
            style={[
              styles.avatarContainer,
              { width: avatarSize, height: avatarSize, borderRadius },
            ]}
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{ width: avatarSize, height: avatarSize, borderRadius }}
                resizeMode="cover"
              />
            ) : (
              <EditProfileUserImage />
            )}
            {isImageLoading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#FFFFFF" />
              </View>
            )}

            {/* Pencil Icon Overlay */}
            <View style={styles.pencilIconContainer}>
              <EditIcon />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      <KeyboardAwareScrollView
        enableOnAndroid
        style={{ marginBottom: moderateScale(60) }}
        keyboardOpeningTime={0}
        keyboardShouldPersistTaps="handled"
        extraScrollHeight={Platform.OS === "ios" ? 20 : 0}
      >
        <CustomTextInput
          value={editProfileData.first_name}
          label="First Name"
          placeholder="Enter Your First Name"
          autoCapitalize="words"
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("first_name", text)}
          error={validationErrors.first_name}
        />

        <CustomTextInput
          value={editProfileData.last_name}
          label="Last Name"
          placeholder="Enter Your Last Name"
          autoCapitalize="words"
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("last_name", text)}
          error={validationErrors.last_name}
        />

        <CustomTextInput
          value={editProfileData.email}
          label="Email"
          placeholder="Enter Your Email"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={false}
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("email", text)}
          error={validationErrors.email}
        />

        <CustomTextInput
          value={editProfileData.contact_number}
          label="Contact Number"
          placeholder="Enter Your Contact Number"
          keyboardType="phone-pad"
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("contact_number", text)}
          error={validationErrors.contact_number}
          maxLength={10}
        />

        <CustomTextInput
          value={editProfileData.alternative_number}
          label="Alternate Contact"
          placeholder="Enter Alternate Contact Number"
          keyboardType="phone-pad"
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("alternative_number", text)}
          error={validationErrors.alternative_number}
          maxLength={10}
        />

        <CustomSelectOption
          label="Gender"
          placeholder="Select Gender"
          options={[
            { label: "Male", value: "male" },
            { label: "Female", value: "female" },
            { label: "Other", value: "other" },
          ]}
          selectedValue={editProfileData.gender}
          onValueChange={(value) => handleInputChange("gender", value)}
          style={{ marginBottom: verticalScale(16) }}
        />

        <TouchableOpacity onPress={() => setShowDatePicker(true)} activeOpacity={0.7}>
          <CustomTextInput
            value={displayBirthdate || ""}
            label="Date of Birth"
            placeholder="DD-MM-YYYY"
            editable={false}
            pointerEvents="none"
            error={validationErrors.birthdate}
          />
        </TouchableOpacity>

        {/* iOS vs Android handling */}
        {showDatePicker && Platform.OS === "ios" ? (
          <Modal transparent={true} animationType="slide">
            <View
              style={{ flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.3)" }}
            >
              <View
                style={{
                  backgroundColor: "#fff",
                  borderTopLeftRadius: 16,
                  borderTopRightRadius: 16,
                }}
              >
                {/* Header Buttons */}
                <View
                  style={{ flexDirection: "row", justifyContent: "space-between", padding: 12 }}
                >
                  <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                    <Text style={{ color: "#007AFF", fontSize: 16 }}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      if (tempDate) {
                        const year = tempDate.getFullYear();
                        const month = String(tempDate.getMonth() + 1).padStart(2, "0");
                        const day = String(tempDate.getDate()).padStart(2, "0");

                        const apiDate = `${year}-${month}-${day}`;
                        const displayDate = `${day}-${month}-${year}`;

                        handleInputChange("birthdate", apiDate);
                        setDisplayBirthdate(displayDate);
                      }
                      setShowDatePicker(false);
                    }}
                  >
                    <Text style={{ color: "#007AFF", fontSize: 16, fontWeight: "600" }}>Done</Text>
                  </TouchableOpacity>
                </View>

                <DateTimePicker
                  value={
                    editProfileData.birthdate ? new Date(editProfileData.birthdate) : new Date()
                  }
                  mode="date"
                  display="spinner"
                  maximumDate={new Date()}
                  onChange={(event, date) => {
                    if (date) setTempDate(date);
                  }}
                />
              </View>
            </View>
          </Modal>
        ) : null}

        {showDatePicker && Platform.OS === "android" && (
          <DateTimePicker
            value={editProfileData.birthdate ? new Date(editProfileData.birthdate) : new Date()}
            mode="date"
            display="calendar"
            maximumDate={new Date()}
            onChange={handleDateChange}
          />
        )}

        <CustomTextInput
          value={editProfileData.role}
          label="Role"
          placeholder="Your Role"
          editable={false}
          style={{ marginBottom: verticalScale(16) }}
        />

        <CustomTextInput
          value={editProfileData.address}
          label="Address"
          placeholder="Enter Your Address"
          numberOfLines={3}
          style={{ marginBottom: verticalScale(16) }}
          onChangeText={(text) => handleInputChange("address", text)}
        />

        <CustomTextInput
          value={editProfileData.city}
          label="City"
          placeholder="Enter Your City"
          style={{ marginBottom: verticalScale(16) }}
          onChangeText={(text) => handleInputChange("city", text)}
        />

        <CustomTextInput
          value={editProfileData.state}
          label="State"
          placeholder="Enter Your State"
          style={{ marginBottom: verticalScale(16) }}
          onChangeText={(text) => handleInputChange("state", text)}
        />

        {/* <CustomTextInput
          value={editProfileData.zip_code ? editProfileData.zip_code.toString() : ""}
          label="Zip Code"
          placeholder="Enter Zip Code"
          keyboardType="number-pad"
          style={{ marginBottom: verticalScale(8) }}
          onChangeText={(text) => handleInputChange("zip_code", text)}
          error={validationErrors.zip_code}
          maxLength={6}
        /> */}
      </KeyboardAwareScrollView>

      <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>Save</Text>
        )}
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              onPress={async () => {
                setModalVisible(false);
                setTimeout(async () => {
                  if (Platform.OS === "android") {
                    const hasCameraPermission = await requestCameraPermission();
                    if (hasCameraPermission) {
                      openCamera();
                    } else {
                      Alert.alert(
                        "Permission Required",
                        "Camera permission is needed to take photos",
                        [
                          { text: "Cancel", style: "cancel" },
                          { text: "Open Settings", onPress: () => Linking.openSettings() },
                        ],
                      );
                    }
                  } else {
                    openCamera();
                  }
                }, 300);
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={async () => {
                setModalVisible(false);
                setTimeout(async () => {
                  if (Platform.OS === "android") {
                    const hasStoragePermission = await requestStoragePermission();
                    if (hasStoragePermission) {
                      openGallery();
                    } else {
                      Alert.alert(
                        "Permission Required",
                        "Storage permission is needed to access your photos",
                        [
                          { text: "Cancel", style: "cancel" },
                          { text: "Open Settings", onPress: () => Linking.openSettings() },
                        ],
                      );
                    }
                  } else {
                    openGallery();
                  }
                }, 300);
              }}
              style={styles.optionButton}
            >
              <Text style={styles.optionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={[styles.optionButton, { backgroundColor: "#EEE" }]}
            >
              <Text style={[styles.optionText, { color: "red" }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <EditProfileModal
        visible={isSuccessModalVisible}
        onClose={() => {
          setIsSuccessModalVisible(false);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFF",
    flex: 1,
    padding: moderateScale(16),
  },
  avatarWrapper: {
    alignItems: "center",
    marginTop: 24,
  },
  avatarContainer: {
    backgroundColor: "#FABCA6",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  loadingOverlay: {
    position: "absolute",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: borderRadius,
    justifyContent: "center",
    alignItems: "center",
  },
  pencilIconContainer: {
    position: "absolute",
    right: 0,
    bottom: 0,
    backgroundColor: "#3A86FF",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    padding: moderateScale(16),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  optionButton: {
    backgroundColor: "#F5F5F5",
    borderRadius: 16,
    paddingVertical: moderateScale(12),
    alignItems: "center",
    marginBottom: moderateScale(10),
  },
  optionText: {
    fontSize: moderateScale(16),
    color: "#596379",
    fontFamily: fontFamily.medium,
  },
  saveButton: {
    backgroundColor: "#3A86FF",
    borderRadius: 16,
    paddingVertical: moderateScale(12),
    alignItems: "center",
    marginHorizontal: moderateScale(16),
    position: "absolute",
    bottom: 20,
    width: "100%",
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#0063FF",
  },
  saveButtonText: {
    color: "#FFFFFF",
    fontFamily: fontFamily.medium,
    fontSize: moderateScale(16),
  },
});
export default EditProfile;
