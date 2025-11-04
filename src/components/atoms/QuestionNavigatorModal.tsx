import fontFamily from "@constants/fontFamily";
import { moderateScale } from "@utils/scaling";
import React from "react";
import { View, Text, Modal, TouchableOpacity, FlatList, StyleSheet } from "react-native";

const QuestionNavigatorModal = ({
  visible,
  onClose,
  questions,
  onSelectQuestion,
  currentQuestionIndex,
  onSubmit,
}) => {
  const renderItem = ({ item, index }) => {
    let boxStyle = styles.notAnswered;
    let textStyle = styles.questionText;
    let showDot = false;

    if (item.answered) boxStyle = styles.answered;
    if (item.marked) showDot = true;

    const isCurrent = currentQuestionIndex === index;
    if (isCurrent) boxStyle = { ...boxStyle, ...styles.current };

    return (
      <TouchableOpacity onPress={() => onSelectQuestion(index)}>
        <View style={[styles.questionBox, boxStyle]}>
          <Text style={textStyle}>{index + 1}</Text>
          {showDot && <View style={styles.markedDot} />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalWrapper}>
          <View style={styles.legendSection}>
            {/* Legend */}
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, styles.answered]} />
                <Text style={styles.legendText}>Answered</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: "#E9EBED" }]} />
                <Text style={styles.legendText}>Not answered</Text>
              </View>
            </View>
          </View>
          <View style={{ height: 30, overflow: "hidden" }}></View>
          {/* Question Grid */}
          {/* Approx height for 5 rows */}
          <View style={styles.gridSection}>
            <FlatList
              data={questions}
              keyExtractor={(_, index) => index.toString()}
              numColumns={4}
              renderItem={renderItem}
              contentContainerStyle={styles.grid}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
        {/* Close Button */}
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onSubmit} style={styles.submit}>
            <Text style={styles.closeText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default QuestionNavigatorModal;

const styles = StyleSheet.create({
  modalWrapper: {
    width: "90%",
    maxHeight: moderateScale(500),
    borderRadius: 20,
    overflow: "hidden", // clips inner borders
  },
  submit: {
    marginTop: 15,
    backgroundColor: "#3A86FF",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 10,
    left: 20,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#0063FF",
  },
  legendSection: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    borderColor: "#eee",
    overflow: "hidden",
  },

  gridSection: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 20,
    alignItems: "center",
    maxHeight: moderateScale(400), // Add maxHeight for grid section
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 80, // pulls modal down into view
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    maxHeight: moderateScale(400), // enough for 5 rows + legend + close
    elevation: 5, // Android shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },

  legend: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  legendItem: {
    alignItems: "center",
  },
  legendBox: {
    width: 50,
    height: 20,
    borderRadius: 8,
    marginRight: 6,
  },
  markedDotBox: {
    backgroundColor: "#FEC601",
    borderWidth: 1,
    borderColor: "#FEC601",
    justifyContent: "center",
    alignItems: "center",
  },
  markedDot: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FBC02D",
    top: 2,
    right: 2,
  },
  legendText: {
    fontSize: 14,
    color: "#303C58",
    fontFamily: fontFamily.medium,
  },
  grid: {
    alignItems: "center",
  },
  questionBox: {
    width: 55,
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    margin: 8,
    backgroundColor: "#FFF", // default light gray
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#E9EBED",
  },
  questionText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "black",
  },
  answered: {
    backgroundColor: "#51B209",
    // borderColor: "#42870E",
  },
  notAnswered: {
    backgroundColor: "#FFF",
  },
  current: {
    borderWidth: 2,
    borderColor: "#4FAAFD",
  },
  closeBtn: {
    marginTop: 15,
    backgroundColor: "#3A86FF",
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 10,
    right: 20,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: "#0063FF",
  },
  closeText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: fontFamily.medium,
  },
});
