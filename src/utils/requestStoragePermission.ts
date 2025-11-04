import { Platform } from "react-native";
import { PERMISSIONS, request, check, RESULTS } from "react-native-permissions";

const requestStoragePermission = async () => {
  if (Platform.OS === "ios") {
    const result = await request(PERMISSIONS.IOS.MEDIA_LIBRARY);
    return result === RESULTS.GRANTED;
  } else {
    const result = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
    return result === RESULTS.GRANTED;
  }
};

export default requestStoragePermission;
