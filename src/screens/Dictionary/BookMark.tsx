import React, { useState, useEffect } from "react";
import { FlatList, Text, TouchableOpacity, View, Image } from "react-native";
import { MMKV } from "react-native-mmkv";
import { useNavigation } from "@react-navigation/native";
import imagePath from "@constants/imagePath";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";

const storage = new MMKV();

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    const savedBookmarks = storage.getString("bookmarks");
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  const removeBookmark = (index) => {
    const updatedBookmarks = bookmarks.filter((_, i) => i !== index);
    setBookmarks(updatedBookmarks);
    storage.set("bookmarks", JSON.stringify(updatedBookmarks));
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: moderateScale(16) }}>
      {/* Header */}
      <LearningPartHeader onPressBack={navigation.goBack} />
      <View style={{ marginTop: 20, marginBottom: 45 }}>
        {bookmarks.length === 0 ? (
          <Text style={{ fontSize: 18, textAlign: "center", color: "#888" }}>
            No bookmarks added yet.
          </Text>
        ) : (
          <FlatList
            data={bookmarks}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View
                style={{
                  backgroundColor: "#FFF",
                  padding: 20,
                  borderRadius: 15,
                  marginBottom: 15,
                  shadowColor: "#000",
                  shadowOpacity: 0.15,
                  shadowRadius: 6,
                  elevation: 5,
                  borderWidth: 0.5,
                  borderBottomWidth: 4,
                  borderBottomColor: "#E9EBED",
                  borderColor: "#E9EBED",
                }}
              >
                {/* Word & Hindi Meaning */}
                <Text style={{ fontSize: 22, fontWeight: "bold", color: "#2D3E50" }}>
                  {item.word}
                </Text>
                <Text style={{ fontSize: 16, color: "#555", marginBottom: 8 }}>
                  <Text style={{ fontWeight: "bold", color: "#333" }}>हिन्दी: </Text>{" "}
                  {item.hindiMeaning}
                </Text>

                {/* English Definitions */}
                {item.definitions.length > 0 && (
                  <View>
                    <Text style={{ fontSize: 16, fontWeight: "bold", marginTop: 5, color: "#444" }}>
                      English Meaning:
                    </Text>
                    {item.definitions.slice(0, 2).map((meaning, i) => (
                      <Text key={i} style={{ fontSize: 14, color: "#666", marginVertical: 3 }}>
                        🔹 {meaning.definitions[0].definition}
                      </Text>
                    ))}
                  </View>
                )}

                {/* Remove Button */}
                <TouchableOpacity
                  style={{
                    backgroundColor: "#3A86FF",
                    paddingVertical: 12,
                    borderRadius: 12,
                    marginTop: 15,
                    alignItems: "center",
                    flexDirection: "row",
                    justifyContent: "center",
                    shadowColor: "#3A86FF",
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                    elevation: 4,
                    alignContent: "center",
                  }}
                  onPress={() => removeBookmark(index)}
                >
                  <Text style={{ color: "#FFF", fontSize: 16, fontWeight: "bold" }}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
};

export default Bookmarks;
