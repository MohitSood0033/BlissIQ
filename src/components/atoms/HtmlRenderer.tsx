// components/HtmlRenderer.tsx
import React, { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import RenderHtml from "react-native-render-html";
import {
  htmlTagsStyles,
  htmlClassStyles,
  customHTMLElementModels,
  htmlBaseStyle,
  htmlSystemFonts,
} from "../../styles/htmlStyles";

const HtmlRenderer: React.FC<{ htmlContent: string }> = ({ htmlContent }) => {
  const { width } = useWindowDimensions();

  // ✅ Memoize the source object to prevent re-renders
  const memoizedSource = useMemo(() => ({ html: htmlContent }), [htmlContent]);

  return (
    <RenderHtml
      contentWidth={width}
      source={memoizedSource}
      classesStyles={htmlClassStyles}
      tagsStyles={htmlTagsStyles}
      systemFonts={htmlSystemFonts}
      baseStyle={{
        ...htmlBaseStyle,
        width: "100%",
      }}
      enableExperimentalGhostLinesPrevention={true}
      defaultTextProps={{
        allowFontScaling: true,
      }}
      computeEmbeddedMaxWidth={() => width}
      ignoredStyles={["width", "height"]}
      ignoredDomTags={["iframe"]}
    />
  );
};

export default React.memo(HtmlRenderer); // ✅ Memoize the component as well
