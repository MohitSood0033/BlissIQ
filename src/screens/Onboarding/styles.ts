import { height, moderateScale, scale, verticalScale, width } from "@utils/scaling";
import { Platform } from "react-native";
import { createStyleSheet } from "react-native-unistyles";

const stylesheet = createStyleSheet((theme) => ({
  container: {
    flex: 1,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    padding: moderateScale(16),
  },
  backgroundWrapper: { position: "absolute", width, height },
  blueSemiCircle: {
    position: "absolute",
    width: scale(width * 1.1),
    height: moderateScale(height * 0.5),
    backgroundColor: "#B0D4FF",
    borderRadius: 500,
    top: -10,
    left: -width * 0.4,
  },
  orangeSemiCircle: {
    position: "absolute",
    width: scale(width * 1.2),
    height: moderateScale(height * 0.5),
    backgroundColor: "#FFE4B5",
    borderBottomRightRadius: width,
    borderBottomLeftRadius: width,
    top: height * -0.2,
    right: -width * 0.5,
  },
  logo: { width: 120, height: 40, resizeMode: "contain", marginTop: 50 },
  illustration: { width: 248, height: 280, resizeMode: "contain", marginVertical: 10 },
  heading: { fontSize: 32, fontWeight: "700", color: "#0C2C44" },
  subHeading: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    fontWeight: "400",
    lineHeight: 22,
    marginTop: 8,
  },
  emailButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#936EFE",
    paddingVertical: 14,
    borderRadius: 8,
    width: "100%",
    justifyContent: "center",
    marginTop: 47,
    borderColor: "#936EFE",
    borderWidth: 1,
  },
  emailButtonText: { color: "#FFF", fontWeight: "700", marginLeft: 10 },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#936EFE",
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    justifyContent: "center",
    backgroundColor: "#FFF",
    marginTop: 11,
  },
  googleButtonText: { color: "#0A2D67", fontWeight: "700", marginLeft: 10 },
  icon: { width: 20, height: 20, resizeMode: "contain" },
  // signupText: {
  //   fontSize: moderateScale(16), // Scalable font size
  //   color: "#424242",
  //   textAlign: "center",
  //   fontWeight: "400",
  //   marginBottom: Platform.OS === "android" ? verticalScale(20) : verticalScale(20), // Adjust for Android/iOS
  // },\
  signupText: {
    fontSize: moderateScale(16),
    color: "#424242",
    textAlign: "center",
    fontWeight: "400",
  },

  signupLink: { fontSize: 19, fontWeight: "700", color: "#0C2C44" },
}));

export default stylesheet;
