// // components/MaintenanceRibbon.js
// import React, { useState, useEffect } from "react";
// import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
// import { useSelector } from "react-redux";
// import { useQuery } from "@tanstack/react-query";
// import { moderateScale } from "@utils/scaling";
// import { ImageContainer } from ".";
// import imagePath from "@constants/imagePath";
// import apiConfig from "@utils/apiConfig";

// const BASE_URL = `${apiConfig.BASE_URL}/api`;

// const fetchMaintenanceStatus = async () => {
//   try {
//     const response = await fetch(`${BASE_URL}/get-ribbon", {
//       headers: {
//         "Content-Type": "application/json",
//         // Add any required authentication headers here
//       },
//     });

//     if (!response.ok) {
//       throw new Error("Failed to fetch maintenance status");
//     }

//     return await response.json();
//   } catch (error) {
//     console.error("Maintenance status fetch error:", error);
//     return null;
//   }
// };

// const MaintenanceRibbon = () => {
//   const [isVisible, setIsVisible] = useState(true);
//   const {
//     data: maintenanceData,
//     isLoading,
//     error,
//   } = useQuery({
//     queryKey: ["maintenanceStatus"],
//     queryFn: fetchMaintenanceStatus,
//     refetchInterval: 300000, // Refetch every 5 minutes
//     staleTime: 300000, // Data is considered fresh for 5 minutes
//   });

//   if (!isVisible || isLoading || error || !maintenanceData?.isMaintenanceMode) {
//     return null;
//   }

//   return (
//     <View style={styles.ribbon}>
//       <Text style={styles.message}>{maintenanceData.message}</Text>
//       <TouchableOpacity onPress={() => setIsVisible(false)} style={styles.closeButton}>
//         <ImageContainer source={imagePath.icClose} tintColor={"black"} />
//       </TouchableOpacity>
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   ribbon: {
//     backgroundColor: "#FF9500",
//     padding: moderateScale(10),
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   message: {
//     color: "#fff",
//     fontSize: moderateScale(14),
//     fontWeight: "500",
//     flex: 1,
//     textAlign: "center",
//     marginRight: moderateScale(10),
//   },
//   closeButton: {
//     padding: moderateScale(4),
//   },
// });

// export default MaintenanceRibbon;
