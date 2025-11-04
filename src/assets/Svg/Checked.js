import * as React from "react";
import Svg, { SvgProps, Rect, Path } from "react-native-svg";

const Checked = ({ fill = "#4FAAFD", width = 24, height = 24, ...props }: SvgProps) => (
  <Svg width={width} height={height} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <Rect x={0.5} y={0.5} width={23} height={23} rx={7.5} fill={fill} stroke={fill} />
    <Path
      d="m8 12 2.5 2.5L16 9"
      stroke="#fff"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default Checked;
