import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import * as Screens from "../screens";

export type AuthStackParamList = {
  Login: undefined;
  Signup: { username: string };
  Onboarding: undefined;
  Home: any;
  Tabs: undefined;
  OnboardingScreen: undefined;
  ForgotPassword: undefined;
  CheckYourMail: undefined;
  ResetPassword: { email: string };
  AddProfile: undefined;
  SelectClasses: {
    email: string;
    password: string;
    userType: string;
  };
  CreateAccount: undefined;
  VerifyOTP: { email: string };
  SignupOtp: { email: string };
  CreatePassword: { email: string };
  AwesomePage: {
    email: string;
    password: string; // <-- Add password here
  };
  StudentSelectionScreen: {
    email: string;
    password: string; // <-- Add password here
  };
  SelectLanguage: { email: string; password: string; userType: string; selectedClass?: string };
  Welcome: { email: string; password: string };
  LoginOtp: { email: string };
};

export const Stack = createNativeStackNavigator<AuthStackParamList>();
const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="OnboardingScreen" component={Screens.OnboardingScreen} />
    <Stack.Screen name="Login" component={Screens.Login} />
    <Stack.Screen name="Signup" component={Screens.Signup} />
    <Stack.Screen name="Onboarding" component={Screens.Onboarding} />
    <Stack.Screen name="ForgotPassword" component={Screens.ForgotPassword} />
    <Stack.Screen name="CheckYourMail" component={Screens.CheckYourMail} />
    <Stack.Screen name="ResetPassword" component={Screens.ResetPassword} />
    <Stack.Screen name="AddProfile" component={Screens.AddProfile} />
    <Stack.Screen name="SelectClasses" component={Screens.SelectClasses} />
    <Stack.Screen name="CreateAccount" component={Screens.CreateAccount} />
    <Stack.Screen name="VerifyOTP" component={Screens.VerifyOTP} />
    <Stack.Screen name="SignupOtp" component={Screens.SignupOtp} />
    <Stack.Screen name="CreatePassword" component={Screens.CreatePassword} />
    <Stack.Screen name="AwesomePage" component={Screens.AwesomePage} />
    <Stack.Screen name="StudentSelectionScreen" component={Screens.StudentSelectionScreen} />
    <Stack.Screen name="SelectLanguage" component={Screens.SelectLanguage} />
    <Stack.Screen name="Welcome" component={Screens.Welcome} />
    <Stack.Screen name="LoginOtp" component={Screens.LoginOtp} />
  </Stack.Navigator>
);

export default AuthStack;
