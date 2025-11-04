import { WrapperContainer } from "@components/atoms";
import FilterButton from "@components/atoms/FilterButton";
import { SearchBar } from "@components/molecules";
import ContinueLearning from "@components/molecules/ContinueLearningCard";
import ModalSheet, { ModalSheetRef } from "@components/molecules/ModalSheet";
import MyLearningHeader from "@components/molecules/MyLearningHeader";
import { useCustomQuery } from "@hooks/useMutationQuery";
import { HomeData } from "@models/HomeData";
import { HomeStackParamList } from "@navigations/MainStack";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import { moderateScale } from "@utils/scaling";
import React, { useCallback, useMemo, useRef, useState } from "react";
import { FlatList, Text, View } from "react-native";

const ItemSeparatorComponent = (): React.JSX.Element => (
  <View style={{ height: moderateScale(20) }} />
);

const Store = (): React.JSX.Element => {
  const navigation = useNavigation<NavigationProp<HomeStackParamList>>();
  const modalSheetRef = useRef<ModalSheetRef>(null);

  const [selectedFilter, setSelectedFilter] = useState("All");

  const { data: posts, isLoading, isError } = useCustomQuery<HomeData>("/products", "?limit=150");

  const memoizedPosts = useMemo(() => posts, [posts]);

  const handleToggleSheet = useCallback(() => {
    if (modalSheetRef.current) {
      modalSheetRef.current.toggleSheet();
    }
  }, []);

  const FILTERS = ["All", "My organization", "External"];
  const courses = [
    {
      id: "1",
      title: "Figma for Beginners: Fundamentals of Figma App",
      author: "Sachin Patidar",
      progress: 0.28, // Use decimal for progress (28% = 0.28)
      topics: "4/30",
      tags: ["Marketing", "Sales", "Branding"],
      image: "https://via.placeholder.com/150",
      students: 263,
      buttonTitle: "Add to library",
      color: "primary",
    },
    {
      id: "2",
      title: "React Native Basics: Build Your First App",
      author: "John Doe",
      progress: 0.5, // 50%
      topics: "15/30",
      tags: ["Development", "Mobile", "UI/UX"],
      image: "https://via.placeholder.com/150",
      students: 180,
      buttonTitle: "Request access",
      color: "secondary",
    },
    {
      id: "3",
      title: "Figma for Beginners: Fundamentals of Figma App",
      author: "Sachin Patidar",
      progress: 0.28, // Use decimal for progress (28% = 0.28)
      topics: "4/30",
      tags: ["Marketing", "Sales", "Branding"],
      image: "https://via.placeholder.com/150",
      students: 263,
      buttonTitle: "Add to library",
      color: "secondary",
    },
  ];

  return (
    <View style={{ padding: moderateScale(16) }}>
      {/* <HomeHeader title="BLOGS_POT" onPress={handleToggleSheet} /> */}
      <MyLearningHeader title="Dictionary" />
      <SearchBar
        title={"Search"}
        style={{
          height: 48,
          padding: 10,
          borderRadius: 12,
          borderWidth: 0.5,
          backgroundColor: "#FAFAFA",
          alignItems: "center",
          gap: 4,
          shadowColor: "rgba(24, 39, 75, 1)",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 3,
          borderColor: "#9CA3AF",
          marginTop: 24,
        }}
        textStyle={{ fontSize: 14, fontWeight: "400", lineHeight: 19, color: "#9CA3AF" }}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginVertical: 10,
        }}
      >
        {FILTERS.map((filter) => (
          <FilterButton
            key={filter}
            label={filter}
            isActive={selectedFilter === filter}
            onPress={() => setSelectedFilter(filter)}
          />
        ))}
      </View>
      <ContinueLearning
        isHorizontal={false}
        courses={courses}
        width={"100%"}
        marginTop={16}
        onPress={() => navigation.navigate("LearningPart")}
      />
      {/* Bottom Modal Sheet */}
      <ModalSheet ref={modalSheetRef} />
    </View>
  );
};

export default Store;
