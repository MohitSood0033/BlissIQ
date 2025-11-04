import * as React from "react"
import Svg, { SvgProps, G, Path, Defs } from "react-native-svg"
/* SVGR has dropped some elements not supported by react-native-svg: filter */

const FirstPlace = (props: SvgProps) => (
  <Svg
    width={38}
    height={39}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G filter="url(#a)">
      <Path
        d="M17.885.701a2.443 2.443 0 0 1 2.437 0l6.895 3.967 6.858 4.095a2.443 2.443 0 0 1 1.191 2.078l.063 8.093-.063 8.093a2.443 2.443 0 0 1-1.19 2.078l-6.86 4.095-6.894 3.967a2.443 2.443 0 0 1-2.437 0L10.991 33.2l-6.86-4.095a2.443 2.443 0 0 1-1.19-2.078l-.063-8.093.063-8.093a2.443 2.443 0 0 1 1.19-2.078l6.86-4.095L17.885.701Z"
        fill="#fff"
      />
    </G>
    <Path
      d="M16.12 16.105v-2.862h4.987v13.14h-3.204V16.105H16.12Z"
      fill="#3A86FF"
    />
    <Defs></Defs>
  </Svg>
)

export default FirstPlace;
