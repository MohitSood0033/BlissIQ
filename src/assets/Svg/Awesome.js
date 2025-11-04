import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"

const Awesome = (props: SvgProps) => (
  <Svg
    width={138}
    height={163}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <Path
      d="M69.996 2a66.285 66.285 0 0 0-36.522 121.585L7.309 157l41.646-25.92A66.256 66.256 0 1 0 69.995 2Z"
      fill="#fff"
      stroke="#596379"
      strokeWidth={3.058}
      strokeMiterlimit={10}
    />
    <Path
      d="M63.59 48.28s-16.762-20.306-30.253-9.458c-13.491 10.847.763 32.025 8.858 41.346 8.095 9.321 31.589 27.255 31.589 27.255s30.226-32.706 36.822-50.313c6.595-17.607-8.94-30.362-20.469-22.022a69.092 69.092 0 0 0-18.043 20.087l-8.504-6.896Z"
      fill="#3A86FF"
      stroke="#596379"
      strokeWidth={3.058}
      strokeMiterlimit={10}
    />
  </Svg>
)

export default Awesome
