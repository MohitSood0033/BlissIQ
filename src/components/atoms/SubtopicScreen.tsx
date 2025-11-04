import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import QuillEditor from "react-native-cn-quill";
import QuizComponent from "@components/molecules/QuizComponent";

const SubtopicScreen = ({ route }) => {
  const { subtopicData } = route.params;

  return (
    <ScrollView style={styles.container}>
      {subtopicData.map((item, index) => {
        if (item.type === "Quiz") {
          return <QuizComponent key={index} data={item.data} />;
        } else {
          return (
            <QuillEditor
              key={index}
              style={{ height: 500 }}
              initialHtml={item.data || ""}
              readOnly
            />
          );
        }
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },
});

export default SubtopicScreen;
