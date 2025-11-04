import HalfStarSvgComponent from "@assets/Svg/HalfStarSvgComponent";
import RatingStar from "@assets/Svg/RatingStar";
import React from "react";
import { View, Text } from "react-native";

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  starSize?: number;
  showRatingText?: boolean;
  ratingCount?: number;
}

const StarRating: React.FC<StarRatingProps> = ({
  rating,
  maxStars = 5,
  starSize = 20,
  showRatingText = true,
  ratingCount = 0,
}) => {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxStars - fullStars - (hasHalfStar ? 1 : 0);

  const formatRatingCount = (count: number): string => {
    if (count >= 1000 && count < 1000000) {
      return (count / 1000).toFixed(1) + "k";
    } else if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + "M";
    }
    return count.toString();
  };

  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      {/* Stars */}
      <View style={{ flexDirection: "row", marginRight: 8 }}>
        {/* Full stars */}
        {Array.from({ length: fullStars }).map((_, index) => (
          <RatingStar
            key={`full-${index}`}
            width={starSize}
            height={starSize}
            style={{ marginRight: 2 }}
          />
        ))}

        {/* Half star */}
        {hasHalfStar && (
          <HalfStarSvgComponent width={starSize} height={starSize} style={{ marginRight: 2 }} />
        )}

        {/* Empty stars */}
        {Array.from({ length: emptyStars }).map((_, index) => (
          <RatingStar
            key={`empty-${index}`}
            width={starSize}
            height={starSize}
            style={{ marginRight: 2, opacity: 0.3 }}
          />
        ))}
      </View>

      {/* Rating text */}
      {showRatingText && (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ fontSize: 12, color: "#666", marginRight: 4 }}>{rating.toFixed(1)}</Text>
          <Text style={{ fontSize: 12, color: "#999" }}>
            ({formatRatingCount(ratingCount)} ratings)
          </Text>
        </View>
      )}
    </View>
  );
};

export default StarRating;
