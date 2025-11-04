import React from "react";
import Svg, { Path } from "react-native-svg";

const DownArrowIcon = ({ width = 24, height = 25, color = "#4B5563" }) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 25" fill="none">
      <Path
        d="M7 10.5L12 15.5L17 10.5"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default DownArrowIcon;
