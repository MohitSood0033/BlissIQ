// components/SmartTextRenderer.tsx
import React from "react";
import { Text, TextStyle } from "react-native";
import HtmlRenderer from "./HtmlRenderer";
import { containsHTML } from "../../styles/htmlStyles";

interface SmartTextRendererProps {
  content?: string;
  textStyle?: TextStyle;
}

const SmartTextRenderer: React.FC<SmartTextRendererProps> = ({ content, textStyle }) => {
  if (!content) return null;

  return containsHTML(content) ? (
    <HtmlRenderer htmlContent={content} />
  ) : (
    <Text style={textStyle}>{content}</Text>
  );
};

export default SmartTextRenderer;
