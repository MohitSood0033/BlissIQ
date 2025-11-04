import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Modal,
  Platform,
  Alert,
} from "react-native";
import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { clearAllItem } from "src/services/apiService";
import apiConfig, { removeItem } from "@utils/apiConfig";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import { RootState } from "@redux/reducers";
import { useDispatch, useSelector } from "react-redux";
import { clearUserData } from "@redux/reducers/auth";
import { clearCourse } from "@redux/reducers/courseSlice";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const DeleteProfile = () => {
  const { userData } = useSelector((state: RootState) => state.auth);
  const [loading, setLoading] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const navigation = useNavigation();
  const token = userData;
  const dispatch = useDispatch();

  const handleDelete = async () => {
    try {
      setLoading(true);

      await axios.delete(`${BASE_URL}/mobile/delete-user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setConfirmVisible(false);
      setLoading(false);

      // Simple fix - delay the navigation
      setTimeout(() => {
        clearAllItem();
        removeItem("userData");
        dispatch(clearUserData());
        dispatch(clearCourse());

        Alert.alert("Account Deleted", "Your account has been permanently removed.", [
          {
            text: "OK",
            onPress: () => {
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            },
          },
        ]);
      }, 300);

    } catch (error) {
      setLoading(false);
      setConfirmVisible(false);
      Alert.alert("Error", "Something went wrong while deleting your account.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Delete Account</Text>
        <Text style={styles.warning}>
          Deleting your account will permanently remove all your data.
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.deleteButton]}
            onPress={() => setConfirmVisible(true)}
            disabled={loading}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Confirmation Modal */}
      <Modal
        visible={confirmVisible}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setConfirmVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Confirm Deletion</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete your account?{"\n"}
              This action is permanent and cannot be undone.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancel]}
                onPress={() => setConfirmVisible(false)}
                disabled={loading}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, styles.modalDelete]}
                onPress={handleDelete}
                disabled={loading}
              >
                <Text style={styles.deleteText}>Yes, Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Deleting...</Text>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    padding: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: {
    fontSize: moderateScale(24),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(15),
    textAlign: "center",
  },
  warning: {
    fontSize: moderateScale(16),
    fontFamily: fontFamily.medium,
    color: "#555",
    textAlign: "center",
    marginBottom: moderateScale(40),
    lineHeight: moderateScale(22),
    paddingHorizontal: moderateScale(10),
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: moderateScale(12),
  },
  button: {
    flex: 1,
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(10),
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: Platform.OS === "ios" ? 2 : 4 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: "#F2F2F2",
  },
  deleteButton: {
    backgroundColor: "#E63946",
  },
  cancelText: {
    fontSize: moderateScale(15),
    color: "#333",
    fontFamily: fontFamily.medium,
  },
  deleteText: {
    fontSize: moderateScale(15),
    color: "#fff",
    fontFamily: fontFamily.medium,
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: moderateScale(20),
  },
  modalBox: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(20),
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontFamily: fontFamily.bold,
    color: "#303C58",
    marginBottom: moderateScale(10),
    textAlign: "center",
  },
  modalMessage: {
    fontSize: moderateScale(15),
    fontFamily: fontFamily.medium,
    color: "#555",
    textAlign: "center",
    marginBottom: moderateScale(25),
    lineHeight: moderateScale(20),
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: moderateScale(12),
  },
  modalBtn: {
    flex: 1,
    paddingVertical: moderateScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  modalCancel: {
    backgroundColor: "#F2F2F2",
  },
  modalDelete: {
    backgroundColor: "#E63946",
  },

  // Loading overlay
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: moderateScale(10),
    fontSize: moderateScale(16),
    color: "#fff",
    fontFamily: fontFamily.medium,
  },
});

export default DeleteProfile;