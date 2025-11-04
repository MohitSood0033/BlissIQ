// FilterIcon.tsx
import * as React from "react";
import Svg, { Path } from "react-native-svg";

const FilterIcon = (props) => (
  <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" {...props}>
    <Path d="M4 6h16M6 12h12M8 18h8" stroke="#000" strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export default FilterIcon;
