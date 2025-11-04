import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Bulb = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M2 12h1.111M12 2v1.111M20.889 12H22M4.889 4.889l.778.778m13.444-.778-.778.778M9.444 17.556h5.112m-5.89-1.112a5.555 5.555 0 1 1 6.667 0 3.89 3.89 0 0 0-1.11 3.334 2.222 2.222 0 1 1-4.445 0 3.889 3.889 0 0 0-1.111-3.334Z"
      stroke="#FD6D3B"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
)

export default Bulb;
