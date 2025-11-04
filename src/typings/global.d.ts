declare module "*.svg" {
  import React from "react";
  import { SvgProps } from "react-native-svg";
  const content: React.FC<SvgProps>;
  export default content;
}

export type ThemeMode = "light" | "dark";
export type Language = "en" | "ar" | "fr";
export type LocalStorage = 
  | "userData" 
  | "defaultTheme" 
  | "defaultLanguage" 
  | "Scores" 
  | "termsAccepted" 
  | "lastUpdateAlert";
