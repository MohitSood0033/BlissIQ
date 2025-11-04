import * as React from "react"
import Svg, {
  SvgProps,
  G,
  Rect,
  Circle,
  Path,
  Defs,
  ClipPath,
} from "react-native-svg"
/* SVGR has dropped some elements not supported by react-native-svg: filter */

const EditProfileUserImage = (props: SvgProps) => (
  <Svg
    width={136}
    height={136}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <G clipPath="url(#a)">
      <Rect width={136} height={136} rx={68} fill="#F6F6F6" />
      <Circle
        cx={68.5}
        cy={43.5}
        r={28.5}
        fill="#E9EBED"
        stroke="#D5D7DD"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      <Circle
        cx={68}
        cy={147}
        r={63}
        fill="#E9EBED"
        stroke="#D5D7DD"
        strokeWidth={2}
        strokeDasharray="4 4"
      />
      <G opacity={0.8} filter="url(#b)">
        <Circle cx={70.5} cy={67.5} r={38.5} fill="#fff" />
      </G>
      <G filter="url(#c)">
        <Rect x={44} y={44} width={48} height={48} rx={24} fill="#fff" />
        <Path
          opacity={0.4}
          d="M62.76 78h10.48c2.76 0 3.86-1.69 3.99-3.75l.52-8.26A3.753 3.753 0 0 0 74 62c-.61 0-1.17-.35-1.45-.89l-.72-1.45c-.46-.91-1.66-1.66-2.68-1.66h-2.29c-1.03 0-2.23.75-2.69 1.66l-.72 1.45c-.28.54-.84.89-1.45.89-2.17 0-3.89 1.83-3.75 3.99l.52 8.26C58.89 76.31 60 78 62.76 78Z"
          fill="#9C7BF7"
        />
        <Path
          d="M69.5 64.75h-3c-.41 0-.75-.34-.75-.75s.34-.75.75-.75h3c.41 0 .75.34.75.75s-.34.75-.75.75ZM68 74.13a3.38 3.38 0 1 0 0-6.76 3.38 3.38 0 0 0 0 6.76Z"
          fill="#9C7BF7"
        />
      </G>
    </G>
    <Rect
      x={1}
      y={1}
      width={134}
      height={134}
      rx={67}
      stroke="#D5D7DD"
      strokeWidth={2}
      strokeDasharray="4 4"
    />
    <Defs>
      <ClipPath id="a">
        <Rect width={136} height={136} rx={68} fill="#fff" />
      </ClipPath>
    </Defs>
  </Svg>
)

export default EditProfileUserImage
