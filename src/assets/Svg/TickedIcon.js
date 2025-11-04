import React from "react";
import Svg, { Path } from "react-native-svg";

const TickedIcon = (props) => (
  <Svg width={22} height={22} viewBox="0 0 22 22" fill="none" {...props}>
    <Path
      d="M20.4477 7.2C20.5 8.25014 20.5 9.49936 20.5 11C20.5 15.4783 20.5 17.7175 19.1088 19.1088C17.7175 20.5 15.4783 20.5 11 20.5C6.52166 20.5 4.28249 20.5 2.89124 19.1088C1.5 17.7175 1.5 15.4783 1.5 11C1.5 6.52166 1.5 4.28249 2.89124 2.89124C4.28249 1.5 6.52166 1.5 11 1.5C12.0719 1.5 13.0156 1.5 13.85 1.51908"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <Path
      d="M7 10.5C7 10.5 8.5 10.5 10.5 14C10.5 14 15.5588 4.83333 20.5 3"
      stroke="#4B5563"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default TickedIcon;
