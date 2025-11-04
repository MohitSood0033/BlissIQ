import React from "react";
import Svg, { Path } from "react-native-svg";

const ProgressIcon = (props) => (
  <Svg
    width={20}
    height={21}
    viewBox="0 0 20 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M19 19.5H8C4.70017 19.5 3.05025 19.5 2.02513 18.4749C1 17.4497 1 15.7998 1 12.5V1.5"
      stroke="#F2994A"
      strokeWidth={1.5}
      strokeLinecap="round"
    />
    <Path d="M5 2.5H6" stroke="#F2994A" strokeWidth={1.5} strokeLinecap="round" />
    <Path d="M5 5.5H9" stroke="#F2994A" strokeWidth={1.5} strokeLinecap="round" />
    <Path
      d="M3 18.5C4.07093 16.553 5.52279 11.5189 8.30628 11.5189C10.2301 11.5189 10.7283 13.9717 12.6136 13.9717C15.8572 13.9717 15.387 8.5 19 8.5"
      stroke="#F2994A"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ProgressIcon;
