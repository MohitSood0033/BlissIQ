import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Text,
  ActivityIndicator,
} from "react-native";
import LearningPartHeader from "@components/molecules/LearningPartHeader";
import { moderateScale } from "@utils/scaling";
import fontFamily from "@constants/fontFamily";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dropdown } from "react-native-element-dropdown";
import apiConfig from "@utils/apiConfig";
import { useSelector } from "react-redux";
import { RootState } from "@redux/store";

const BASE_URL = `${apiConfig.BASE_URL}/api`;

// User type options
const userTypeOptions = [
  { value: "STUDENT", label: "Student" },
  { value: "PROFESSIONAL", label: "Professional" },
];

interface Organisation {
  id: string;
  organisation_name: string;
  is_primary?: boolean;
}

// Updated interface to match actual API response
interface UserTypeResponse {
  userType: string;
}

const OrganisationSettings = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);

  // Primary Organisation
  const [organisations, setOrganisations] = useState<Organisation[]>([]);
  const [selectedOrg, setSelectedOrg] = useState("");

  // User Type
  const [userType, setUserType] = useState("");
  const [canChangeUserType, setCanChangeUserType] = useState(true);

  const { userData } = useSelector((state: RootState) => state.auth);
  const token = userData;

  const handleBackPress = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      BackHandler.exitApp();
    }
    return true;
  };

  // 🔹 Fetch Organisations & Primary Organisation
  const fetchOrganisations = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${BASE_URL}/fetch-user-organisations`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const resJson = await response.json();
      console.log("Organisations:", resJson);

      if (Array.isArray(resJson)) {
        // Find primary organisation
        const primaryOrg = resJson.find((org: any) => org.is_primary);

        // 🔹 map API response to match Dropdown format
        const mappedData = resJson.map((org: any) => ({
          value: org.id.toString(),
          label: org.organisation_name,
          is_primary: org.is_primary || false,
        }));

        setOrganisations(mappedData);

        // Set selected org to primary organisation
        if (primaryOrg) {
          setSelectedOrg(primaryOrg.id.toString());
        } else if (mappedData.length > 0) {
          // Fallback to first organisation if no primary found
          setSelectedOrg(mappedData[0].value);
        }
      }
    } catch (error) {
      console.log("Fetch Organisations Error:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Fetch User Type - UPDATED for correct API response structure
  const fetchUserType = async () => {
    try {
      const response = await fetch(`${BASE_URL}/get-user-type`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      const text = await response.text();
      console.log("Raw response:", text);

      let resJson: UserTypeResponse;
      try {
        resJson = JSON.parse(text);
      } catch {
        console.log("❌ Response is not JSON — check API route or token");
        return;
      }

      console.log("Parsed user type response:", resJson);

      // UPDATED: Directly access userType from response
      if (resJson?.userType) {
        const fetchedUserType = resJson.userType;
        console.log("Fetched User Type:", fetchedUserType);

        // Set the user type value directly
        setUserType(fetchedUserType);

        console.log("User Type set to:", fetchedUserType);
      } else {
        console.log("No userType found in response");
      }
    } catch (error) {
      console.log("Fetch User Type Error:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchOrganisations(), fetchUserType()]);
      setLoading(false);
    };
    loadData();
  }, []);

  // 🔹 NEW: Switch Organization API
  const switchOrganization = async (orgId: string) => {
    try {
      const response = await fetch(`${BASE_URL}/switch-organization`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orgId: parseInt(orgId),
          isMobileLogin: true,
        }),
      });

      const resJson = await response.json();
      console.log("Switch Organization Response:", resJson);

      if (response.ok) {
        console.log("✅ Organization switched successfully");
      } else {
        console.log("❌ Failed to switch organization:", resJson);
      }
    } catch (error) {
      console.log("Switch Organization Error:", error);
    }
  };

  // 🔹 Update Primary Organisation
  const updatePrimaryOrganisation = async (orgId: string) => {
    try {
      const response = await fetch(`${BASE_URL}/set-primary-organisation/${orgId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const resJson = await response.json();
      console.log("Primary Org Updated:", resJson);
    } catch (error) {
      console.log("Update Primary Org Error:", error);
    }
  };

  // 🔹 Update User Type
  const updateUserType = async (type: string) => {
    try {
      console.log("Updating user type to:", type);
      const response = await fetch(`${BASE_URL}/set-user-type`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userType: type }),
      });
      const resJson = await response.json();
      console.log("User Type Updated:", resJson);

      if (response.ok) {
        console.log("✅ User type updated successfully");
      } else {
        console.log("❌ Failed to update user type:", resJson);
      }
    } catch (error) {
      console.log("Update User Type Error:", error);
    }
  };

  // 🔹 Handle Organization Change
  const handleOrganizationChange = async (item: { value: string; label: string }) => {
    setSelectedOrg(item.value);

    await Promise.all([switchOrganization(item.value), updatePrimaryOrganisation(item.value)]);
  };

  // 🔹 Handle User Type Change
  const handleUserTypeChange = async (item: { value: string; label: string }) => {
    console.log("User type changed to:", item.value);
    setUserType(item.value);
    await updateUserType(item.value);
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#3A86FF" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: insets.top }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <LearningPartHeader title={"Organisation Settings"} onPressBack={handleBackPress} />

      {/* Primary Organisation Section */}
      <View style={{ marginTop: moderateScale(40) }}>
        <Text style={styles.heading}>Primary Organisation</Text>
        <Text style={styles.subHeading}>
          Choose your primary organisation. Next time you log in, you'll directly enter this
          organisation.
        </Text>
      </View>

      <View style={styles.card}>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          containerStyle={styles.dropdownContainer}
          itemTextStyle={styles.itemTextStyle}
          data={organisations}
          labelField="label"
          valueField="value"
          placeholder="Select organisation"
          value={selectedOrg}
          onChange={handleOrganizationChange}
        />
        {selectedOrg && (
          <Text style={styles.note}>
            Selected: {organisations.find((org) => org.value === selectedOrg)?.label}
          </Text>
        )}
      </View>

      {/* User Type Section */}
      <View style={{ marginTop: moderateScale(40) }}>
        <Text style={styles.heading}>User Type</Text>
        <Text style={styles.subHeading}>
          Choose whether you're a Student or a Professional. Based on your selection, only relevant
          content will be shown.
        </Text>
      </View>

      <View style={styles.card}>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          containerStyle={styles.dropdownContainer}
          itemTextStyle={styles.itemTextStyle}
          data={userTypeOptions}
          labelField="label"
          valueField="value"
          placeholder="Select user type"
          value={userType}
          onChange={handleUserTypeChange}
        />
        {userType ? (
          <Text style={styles.note}>
            Current: {userTypeOptions.find((type) => type.value === userType)?.label}
          </Text>
        ) : (
          <Text style={[styles.note, { color: "#FF6B6B" }]}>No user type selected</Text>
        )}
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: moderateScale(16),
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(16),
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: moderateScale(8),
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginTop: moderateScale(20),
  },
  heading: {
    fontSize: moderateScale(18),
    color: "#303C58",
    fontFamily: fontFamily.semiBold,
    lineHeight: 22,
  },
  subHeading: {
    fontSize: moderateScale(14),
    color: "#3A86FF",
    fontFamily: fontFamily.regular,
    marginTop: moderateScale(6),
    lineHeight: 20,
  },
  dropdown: {
    height: moderateScale(50),
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: moderateScale(8),
    paddingHorizontal: moderateScale(12),
  },
  placeholderStyle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.medium,
    color: "#888",
  },
  selectedTextStyle: {
    fontSize: moderateScale(14),
    fontFamily: fontFamily.bold,
    color: "#000",
  },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(8),
  },
  itemTextStyle: {
    color: "#000",
    fontFamily: fontFamily.regular,
    fontSize: moderateScale(14),
  },
  note: {
    marginTop: moderateScale(8),
    fontSize: moderateScale(12),
    color: "#666",
    fontFamily: fontFamily.regular,
    fontStyle: "italic",
  },
});

export default OrganisationSettings;
