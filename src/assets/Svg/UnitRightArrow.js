import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const UnitRightArrow = (props: SvgProps) => (
  <Svg
    width={20}
    height={20}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M7.917 14.902 12.5 10.32 7.917 5.736"
      stroke="#C0C4CC"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default UnitRightArrow;
