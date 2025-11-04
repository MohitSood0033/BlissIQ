import React from "react";
import Svg, { Path } from "react-native-svg";

const UpArrowIcon = ({ width = 24, height = 25, color = "#4B5563" }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 25" fill="none">
      <Path
        d="M17 14.5L12 9.5L7 14.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default UpArrowIcon;
