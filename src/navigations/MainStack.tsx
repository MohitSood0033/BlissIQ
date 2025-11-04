import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import * as Screens from "../screens";
import BottomTabNavigator from "./BottomTabNavigator";
import BottomTabs from "./BottomTabNavigator";
import { SafeAreaView, View } from "react-native";
import { Search } from "../screens";

export type HomeStackParamList = {
  Home: undefined;
  Settings: undefined;
  PostDetails: { productId: number };
  LearningPart: undefined;
  StartTest: undefined;
  TestPage: undefined;
  OnboardingScreen: undefined;
  Onboarding: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  CheckYourMail: undefined;
  ResetPassword: undefined;
  AddProfile: undefined;
  Signup: undefined;
  CreateAccount: undefined;
  StartCourse: undefined;
  Dictionary: undefined;
  BookMarks: undefined;
  FavoritesScreen: undefined;
  EnrollNow: undefined;
  LeaderBoard: undefined;
  MyLearning: undefined;
  EditProfile: undefined;
  ChatBot: undefined;
  AllCourses: undefined;
  ContinueLearningCourses: undefined;
  NewlyAddedCourses: undefined;
  PrivacyPolicyScreen: undefined;
  ChangePassword: undefined;
  HelpCenter: undefined;
  Notification: undefined;
  VerifyOTP: undefined;
  Feedback: undefined;
  Search: { allCourses: any[] };
  SignupOtp: undefined;
  PreferredLanguage: undefined;
  OrganisationSettings: undefined;
  DeleteProfile: undefined;
};
const Stack = createNativeStackNavigator<HomeStackParamList>();

const MainStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={BottomTabs} />
    <Stack.Screen name="PostDetails" component={Screens.PostDetails} />
    <Stack.Screen name="LearningPart" component={Screens.LearningPart} />
    <Stack.Screen name="StartTest" component={Screens.StartTest} />
    <Stack.Screen name="TestPage" component={Screens.TestPage} />
    <Stack.Screen name="OnboardingScreen" component={Screens.OnboardingScreen} />
    <Stack.Screen name="Onboarding" component={Screens.Onboarding} />
    <Stack.Screen name="Login" component={Screens.Login} />
    <Stack.Screen name="ForgotPassword" component={Screens.ForgotPassword} />
    <Stack.Screen name="CheckYourMail" component={Screens.CheckYourMail} />
    <Stack.Screen name="ResetPassword" component={Screens.ResetPassword} />
    <Stack.Screen name="AddProfile" component={Screens.AddProfile} />
    <Stack.Screen name="SignUp" component={Screens.Signup} />
    <Stack.Screen name="CreateAccount" component={Screens.CreateAccount} />
    <Stack.Screen name="StartCourse" component={Screens.StartCourse} />
    <Stack.Screen name="Dictionary" component={Screens.Dictionary} />
    <Stack.Screen name="BookMarks" component={Screens.BookMarks} />
    <Stack.Screen name="FavoritesScreen" component={Screens.FavoritesScreen} />
    <Stack.Screen name="LeaderBoard" component={Screens.LeaderBoard} />
    <Stack.Screen name="MyLearning" component={Screens.MyLearning} />
    <Stack.Screen name="EditProfile" component={Screens.EditProfile} />
    <Stack.Screen name="ChatBot" component={Screens.ChatBot} />
    <Stack.Screen name="AllCourses" component={Screens.AllCourses} />
    <Stack.Screen name="ContinueLearningCourses" component={Screens.ContinueLearningCourses} />
    <Stack.Screen name="NewlyAddedCourses" component={Screens.NewlyAddedCourses} />
    <Stack.Screen name="Settings" component={Screens.Settings} />
    <Stack.Screen name="PrivacyPolicyScreen" component={Screens.PrivacyPolicyScreen} />
    <Stack.Screen name="ChangePassword" component={Screens.ChangePassword} />
    <Stack.Screen name="HelpCenter" component={Screens.HelpCenter} />
    <Stack.Screen name="Notification" component={Screens.Notification} />
    <Stack.Screen name="VerifyOTP" component={Screens.VerifyOTP} />
    <Stack.Screen name="Feedback" component={Screens.Feedback} />
    <Stack.Screen name="SubjectCourses" component={Screens.SubjectCourses} />
    <Stack.Screen name="SignupOtp" component={Screens.SignupOtp} />
    <Stack.Screen name="PreferredLanguage" component={Screens.PreferredLanguage} />
    <Stack.Screen name="OrganisationSettings" component={Screens.OrganisationSettings} />
    <Stack.Screen name="DeleteProfile" component={Screens.DeleteProfile} />
    <Stack.Screen name="Search" component={Search} options={{ headerShown: false }} />
  </Stack.Navigator>
);

export default MainStack;
