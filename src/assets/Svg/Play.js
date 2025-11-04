import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Play = (props: SvgProps) => (
  <Svg
    width={20}
    height={21}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M4.895 1.407c-.388 0-.77.1-1.11.288a2.161 2.161 0 0 0-1.18 1.888v13.731a2.161 2.161 0 0 0 1.18 1.888 2.29 2.29 0 0 0 2.26-.023l11.095-6.862a2.121 2.121 0 0 0-.001-3.79L6.044 1.717a2.29 2.29 0 0 0-1.148-.309Z"
      fill="#3A86FF"
    />
  </Svg>
)

export default Play;
