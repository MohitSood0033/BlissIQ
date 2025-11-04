import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Help = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M12 16.8v.042M9.6 9.045C9.6 7.695 10.675 6.6 12 6.6c1.326 0 2.4 1.095 2.4 2.445 0 1.35-1.074 2.446-2.4 2.446v1.63M21.6 12a9.6 9.6 0 1 1-19.2 0 9.6 9.6 0 0 1 19.2 0Z"
      stroke="#303C58"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Help;
