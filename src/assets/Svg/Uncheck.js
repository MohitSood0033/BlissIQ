import * as React from "react";
import Svg, { SvgProps, Rect } from "react-native-svg";

const Uncheck = ({ stroke = "#E9EBED", width = 24, height = 24, ...props }: SvgProps) => (
  <Svg width={width} height={height} fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <Rect x={0.5} y={0.5} width={23} height={23} rx={7.5} fill="#fff" stroke={stroke} />
  </Svg>
);

export default Uncheck;
