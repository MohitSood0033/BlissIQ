import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const BackBlueArrow = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M8.72 8.5 5 12l3.72 3.5M19 12H5"
      stroke="#303C58"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default BackBlueArrow
