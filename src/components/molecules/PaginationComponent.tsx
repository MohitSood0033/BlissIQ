import ArrowRightIcon from "@assets/Svg/ArrowRightIcon";
import DoneIcon from "@assets/Svg/DoneIcon";
import GoBack from "@assets/Svg/GoBack";
import TickIcon from "@assets/Svg/TickIcon";
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from "react-native";

const PaginationComponent = ({ currentPage, totalPages, onPageChange }) => {
  return (
    <View style={styles.container}>
      {/* Pagination */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.paginationScroll}
      >
        <TouchableOpacity
          onPress={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          style={styles.navButton}
        >
          <GoBack />
        </TouchableOpacity>

        <View style={styles.paginationContainer}>
          {[...Array(totalPages)].map((_, index) => {
            const page = index + 1;
            return (
              <TouchableOpacity
                key={page}
                style={[styles.pageNumber, currentPage === page ? styles.selectedPage : null]}
                onPress={() => onPageChange(page)}
              >
                {currentPage > page ? (
                  <TickIcon />
                ) : (
                  <Text style={currentPage === page ? styles.selectedText : styles.pageText}>
                    {page}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          style={styles.navButton}
        >
          <ArrowRightIcon />
        </TouchableOpacity>
      </ScrollView>

      {/* Mark as Complete Button */}
      <TouchableOpacity style={styles.completeButton}>
        <DoneIcon />
        <Text style={styles.buttonText}>Mark as complete</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 10,
  },
  paginationScroll: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
  },
  paginationContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
  },
  navButton: {
    paddingHorizontal: 10,
  },
  pageNumber: {
    width: 35,
    height: 35,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    marginHorizontal: 4,
  },
  selectedPage: {
    backgroundColor: "#382A78",
  },
  pageText: {
    fontSize: 14,
    color: "#999",
  },
  selectedText: {
    color: "#fff",
    fontWeight: "bold",
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#382A78",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginTop: 10,
    width: "90%",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 10,
  },
});

export default PaginationComponent;
