import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const ArrowRightIcon = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="m9.5 17.883 5.5-5.5-5.5-5.5"
      stroke="#596379"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default ArrowRightIcon