import React from "react";
import Svg, { Path } from "react-native-svg";

const StoreImage = (props) => {
  return (
    <Svg width={22} height={22} viewBox="0 0 22 22" fill="none" {...props}>
      <Path
        d="M2 9.5V14.5C2 17.3284 2 18.7426 2.87868 19.6213C3.75736 20.5 5.17157 20.5 8 20.5H14C16.8284 20.5 18.2426 20.5 19.1213 19.6213C20 18.7426 20 17.3284 20 14.5V9.5"
        stroke={props.stroke}
        strokeWidth={1.5}
      />
      <Path d="M6 17H10" stroke="#4B5563" strokeWidth={1.5} strokeLinecap="round" />
    </Svg>
  );
};

export default StoreImage;
