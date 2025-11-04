import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Cancel = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="m19 4.883-14 14m14 0-14-14"
      stroke="#596379"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
)

export default Cancel;
