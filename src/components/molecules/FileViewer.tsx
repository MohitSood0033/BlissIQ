import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from "react-native";
import RNFetchBlob from "react-native-blob-util";
import { moderateScale } from "@utils/scaling";
import DownArrowIcon from "@assets/Svg/DownArrowIcon";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

interface FileViewerProps {
  data: {
    fileKey: string;
    fileName: string;
    fileType: string;
  };
}

const FileViewer: React.FC<FileViewerProps> = ({ data }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const fileUrl = `https://app-dev.blissiq.in/api/get-file/${data.fileKey}?fileType=${encodeURIComponent(
    data.fileType,
  )}`;

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;

  const requestStoragePermission = async () => {
    if (Platform.OS === "android") {
      try {
        // For Android 10+ (API 29+), we need to request different permissions
        if (Platform.Version >= 29) {
          // Android 10+ uses scoped storage, so we don't need WRITE_EXTERNAL_STORAGE
          // The DownloadManager will handle saving to public Downloads folder
          return true;
        } else {
          // For older Android versions
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
            {
              title: "Storage Permission",
              message: "App needs access to your storage to download files.",
              buttonNeutral: "Ask Me Later",
              buttonNegative: "Cancel",
              buttonPositive: "OK",
            },
          );

          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn("Permission request error:", err);
        return false;
      }
    }
    return true; // iOS handles permissions differently
  };

  const downloadFile = async () => {
    setIsDownloading(true);

    try {
      if (Platform.OS === "android") {
        // For Android, use a simpler approach with DownloadManager
        const config = {
          addAndroidDownloads: {
            useDownloadManager: true,
            notification: true,
            title: data.fileName,
            description: "Downloading file...",
            mime: data.fileType,
          },
        };

        const res = await RNFetchBlob.config(config).fetch("GET", fileUrl, {
          Authorization: `Bearer ${token}`,
          "Content-Type": data.fileType,
        });

        console.log("File downloaded with DownloadManager:", res.path());
        Alert.alert("Download Complete", "File saved to Downloads folder.");
      } else {
        // iOS approach
        const { dirs } = RNFetchBlob.fs;
        const filePath = `${dirs.DocumentDir}/${data.fileName}`;

        const res = await RNFetchBlob.config({
          fileCache: true,
          path: filePath,
        }).fetch("GET", fileUrl, {
          Authorization: `Bearer ${token}`,
          "Content-Type": data.fileType,
        });

        console.log("File saved to:", res.path());
        Alert.alert("Download Complete", `File saved successfully.`);
      }
    } catch (error) {
      console.error("Download error:", error);
      Alert.alert("Download Failed", "Something went wrong while downloading the file.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.fileContainer}>
        <Text style={styles.fileName} numberOfLines={1}>
          {data.fileName}
        </Text>

        <TouchableOpacity
          onPress={downloadFile}
          style={styles.downloadButton}
          disabled={isDownloading}
        >
          {isDownloading ? <ActivityIndicator size="small" color="#007AFF" /> : <DownArrowIcon />}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: moderateScale(8),
  },
  fileContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F7F7F8",
    padding: moderateScale(12),
    borderRadius: 8,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    color: "#303C58",
    marginRight: moderateScale(10),
  },
  downloadButton: {
    padding: moderateScale(8),
  },
});

export default FileViewer;
