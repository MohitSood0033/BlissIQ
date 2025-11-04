import * as React from "react"
import Svg, { SvgProps, G, Path } from "react-native-svg"

const RightLeftArrow = (props: SvgProps) => (
  <Svg
    width={20}
    height={20}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G
      stroke="#3A86FF"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="m14.398 8.708 3.1-3.1-3.1-3.1M2.5 5.608h15M5.6 11.292l-3.1 3.1 3.1 3.1M17.5 14.392h-15" />
    </G>
  </Svg>
)

export default RightLeftArrow
