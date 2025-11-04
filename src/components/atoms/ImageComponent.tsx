import { RootState } from "@redux/store";
import apiConfig from "@utils/apiConfig";
import React, { useEffect, useState } from "react";
import { View, Image, ActivityIndicator, StyleSheet, Dimensions } from "react-native";
import { useSelector } from "react-redux";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

const ImageComponent = ({ data, id }) => {
  const [imageUrl, setImageUrl] = useState(data?.imgData || null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageSize, setImageSize] = useState({ width: 300, height: 180 }); // Reduced default height
  const { userData } = useSelector((state: RootState) => state.auth);

  const token = userData || "";
  const screenWidth = Dimensions.get("window").width;
  const maxWidth = screenWidth * 0.9; // 90% of screen width
  const maxHeight = 180; // Reduced from 300 to 220
  const minHeight = 150; // Reduced from 150 to 120

  useEffect(() => {
    const fetchImage = async () => {
      if (!id) return;

      try {
        setLoadingImage(true);
        const response = await fetch(`${BASE_URL}/get-image?imageId=${id}`, {
          method: "GET",
          headers: {
            authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const result = await response.json();
        if (result?.dataUrl) {
          setImageUrl(result.dataUrl);

          Image.getSize(result.dataUrl, (originalWidth, originalHeight) => {
            const targetHeight = Math.min(
              Math.max(minHeight, originalHeight * 0.7), // Reduce height by 30%
              maxHeight,
            );
            const targetWidth = targetHeight * (originalWidth / originalHeight);

            setImageSize({
              width: Math.min(targetWidth, maxWidth),
              height: targetHeight,
            });
          });
        }
      } catch (error) {
        console.error("Error fetching image:", error);
      } finally {
        setLoadingImage(false);
      }
    };

    fetchImage();
  }, [id]);

  return (
    <View style={[styles.container, { maxWidth }]}>
      {loadingImage ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={[
            styles.image,
            {
              width: imageSize.width,
              height: imageSize.height,
              maxHeight: maxHeight, // Enforce maximum height
            },
          ]}
          resizeMode="contain"
          onError={() => {
            if (data?.imgData && imageUrl !== data.imgData) {
              setImageUrl(data.imgData);
            }
          }}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 8, // Reduced margin
  },
  image: {
    borderRadius: 8,
    resizeMode: "contain",
  },
});

export default ImageComponent;
