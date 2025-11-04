import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const RightArrow = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="m12 18.883 7-7-7-7m7 7H5"
      stroke="#fff"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default RightArrow;
