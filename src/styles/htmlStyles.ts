// utils/htmlStyles.ts
import { TextStyle, StyleSheet } from "react-native";
import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import { HTMLContentModel, HTMLElementModel } from "react-native-render-html";

// Base font style
export const baseFontStyle: TextStyle = {
  fontFamily: fontFamily.regular,
  includeFontPadding: false,
  textAlignVertical: "center",
};

// HTML class styles
export const htmlClassStyles = StyleSheet.create({
  // Size classes (you had these correct)
  qlSizeSmall: {
    ...baseFontStyle,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(18),
    paddingVertical: moderateScale(2),
  },
  qlSizeNormal: {
    ...baseFontStyle,
    fontSize: moderateScale(16),
    lineHeight: moderateScale(20),
  },
  qlSizeLarge: {
    ...baseFontStyle,
    fontSize: moderateScale(18),
    lineHeight: moderateScale(24),
    fontFamily: fontFamily.bold,
  },
  qlSizeHuge: {
    ...baseFontStyle,
    fontSize: moderateScale(22),
    lineHeight: moderateScale(28),
  },

  // Alignment classes - CORRECTED to match Quill's class names
  "ql-align-center": {
    ...baseFontStyle,
    textAlign: "center",
    width: "100%",
  },
  "ql-align-right": {
    ...baseFontStyle,
    textAlign: "right",
    width: "100%",
  },
  "ql-align-justify": {
    ...baseFontStyle,
    textAlign: "justify",
    width: "100%",
  },

  // Additional Quill classes you might want to support
  "ql-indent-1": {
    marginLeft: moderateScale(20),
  },
  "ql-indent-2": {
    marginLeft: moderateScale(40),
  },
  // ... up to ql-indent-8

  "ql-direction-rtl": {
    writingDirection: "rtl",
  },
});

// Tags styles
export const htmlTagsStyles = {
  p: {
    ...baseFontStyle,
    fontSize: moderateScale(16),
    lineHeight: moderateScale(22),
    color: "#333",
    marginBottom: moderateScale(2),
  },
  strong: {
    ...baseFontStyle,
    fontFamily: fontFamily.bold,
    fontWeight: "normal",
  },
  span: {
    ...baseFontStyle,
    fontSize: moderateScale(14),
  },
  em: {
    ...baseFontStyle,
    fontStyle: "italic",
  },
  u: {
    ...baseFontStyle,
    textDecorationLine: "underline",
  },
  s: {
    ...baseFontStyle,
    textDecorationLine: "line-through",
  },
  ul: {
    marginLeft: moderateScale(12),
    marginBottom: moderateScale(8),
  },
  ol: {
    marginLeft: moderateScale(12),
    marginBottom: moderateScale(8),
  },
  li: {
    ...baseFontStyle,
    marginBottom: moderateScale(6),
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
  },
  h1: {
    ...baseFontStyle,
    fontSize: moderateScale(22),
    fontFamily: fontFamily.bold,
    marginBottom: moderateScale(8),
    marginTop: moderateScale(8),
    lineHeight: moderateScale(28),
  },
  h2: {
    ...baseFontStyle,
    fontSize: moderateScale(18),
    fontFamily: fontFamily.bold,
    marginBottom: moderateScale(6),
    marginTop: moderateScale(6),
    lineHeight: moderateScale(24),
  },
  h3: {
    ...baseFontStyle,
    fontSize: moderateScale(16),
    fontFamily: fontFamily.bold,
    marginBottom: moderateScale(6),
    marginTop: moderateScale(6),
    lineHeight: moderateScale(22),
  },
  blockquote: {
    ...baseFontStyle,
    paddingLeft: moderateScale(8),
    borderLeftWidth: moderateScale(2),
    borderLeftColor: "#ccc",
    marginBottom: moderateScale(8),
    marginTop: moderateScale(8),
    fontStyle: "italic",
    color: "#555",
    lineHeight: moderateScale(22),
  },
};

// Custom HTML element models
export const customHTMLElementModels = {
  br: HTMLElementModel.fromCustomModel({
    tagName: "br",
    contentModel: HTMLContentModel.block,
  }),
};

// Base style for RenderHtml
export const htmlBaseStyle = {
  fontFamily: fontFamily.regular,
  fontSize: moderateScale(14),
  lineHeight: moderateScale(22),
  color: "#333",
};
export const containsHTML = (str: string): boolean => {
  return /<[a-z][\s\S]*>/i.test(str);
};
// System fonts
export const htmlSystemFonts = [fontFamily.regular, fontFamily.bold];
