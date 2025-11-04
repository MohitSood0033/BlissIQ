import * as React from "react"
import Svg, { SvgProps, G, Path } from "react-native-svg"

const DictionaryImage = (props: SvgProps) => (
  <Svg
    width={24}
    height={24}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G
      stroke={props?.stroke}
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M16.99 8.96H7.01M12 7.28v1.68M14.5 8.94c0 4.3-3.36 7.78-7.5 7.78" />
      <Path d="M17 16.72c-1.8 0-3.4-.96-4.55-2.47" />
      <Path d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z" />
    </G>
  </Svg>
)

export default DictionaryImage
