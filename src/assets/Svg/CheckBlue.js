import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const CheckBlue = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="m19 8-8.95 9L6 12.95"
      stroke="#3A86FF"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default CheckBlue
