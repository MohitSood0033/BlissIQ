import * as React from "react"
import Svg, { SvgProps, G, Rect, Path, Defs } from "react-native-svg"
/* SVGR has dropped some elements not supported by react-native-svg: filter */

const ScrollToTop = (props: SvgProps) => (
  <Svg
    width={52}
    height={54}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G filter="url(#a)">
      <Rect width={52} height={52} rx={16} fill="#fff" />
      <Rect
        x={1}
        y={1}
        width={50}
        height={50}
        rx={15}
        stroke="#E9EBED"
        strokeWidth={2}
      />
      <Path
        d="m33 25.883-7-7-7 7m7-7v14"
        stroke="#3A86FF"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
    <Defs></Defs>
  </Svg>
)

export default ScrollToTop
