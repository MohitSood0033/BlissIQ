import React, { useState, useEffect, useCallback, useRef } from "react";
import { FlatList, Text, TouchableOpacity, View, Image } from "react-native";
import { MMKV } from "react-native-mmkv";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import imagePath from "@constants/imagePath";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import ChatVoiceComponent from "@components/molecules/ChatVoiceComponent";

const storage = new MMKV();

const ChatBot = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const navigation = useNavigation();

  const chatVoiceRef = useRef<{ cleanup: () => Promise<void> }>(null);

  useEffect(() => {
    const savedBookmarks = storage.getString("bookmarks");
    if (savedBookmarks) {
      setBookmarks(JSON.parse(savedBookmarks));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        // Cleanup when screen loses focus
        if (chatVoiceRef.current) {
          chatVoiceRef.current.cleanup().catch(console.error);
        }
      };
    }, []),
  );

  const handleBackPress = useCallback(async () => {
    try {
      if (chatVoiceRef.current) {
        await chatVoiceRef.current.cleanup();
      }
      navigation.goBack();
    } catch (error) {
      console.error("Back press error:", error);
      navigation.goBack();
    }
  }, [navigation]);

  return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: moderateScale(16), marginTop: 24 }}>
      <LearningPartHeader onPressBack={handleBackPress} />
      <ChatVoiceComponent ref={chatVoiceRef} />
    </View>
  );
};

export default ChatBot;
