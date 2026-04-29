import React from 'react';
import { Platform } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createStackNavigator, type StackNavigationProp } from '@react-navigation/stack';
import type { Institution, Announcement } from '../types';
import { HomeScreen } from '../screens/HomeScreen';
import { SetupScreen } from '../screens/SetupScreen';
import { PreviewScreen } from '../screens/PreviewScreen';
import { FamilyScreen } from '../screens/FamilyScreen';
import { InstitutionScreen } from '../screens/InstitutionScreen';
import { InstitutionDetailScreen } from '../screens/InstitutionDetailScreen';
import { SimulatorScreen } from '../screens/SimulatorScreen';
import { ContactFormScreen } from '../screens/ContactFormScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { AnnouncementsScreen } from '../screens/AnnouncementsScreen';
import { AnnouncementDetailScreen } from '../screens/AnnouncementDetailScreen';
import { SignupSuccessScreen } from '../screens/SignupSuccessScreen';

export type RootStackParamList = {
  Home: undefined;
  Setup: { setupType: 'family' | 'institution' };
  Preview: undefined;
  Family: undefined;
  Institution: undefined;
  InstitutionDetail: { institution: Institution };
  Simulator: undefined;
  ContactForm: { formType: 'family' | 'institution'; contactId?: string };
  Signup: undefined;
  Login: undefined;
  Announcements: undefined;
  AnnouncementDetail: { announcement: Announcement };
  SignupSuccess: undefined;
};

/** useNavigation<AppNavigationProp>() 로 쓰면 navigate 인자가 올바르게 추론됩니다 */
export type AppNavigationProp = StackNavigationProp<
  RootStackParamList,
  keyof RootStackParamList
>;

const NativeStack = createNativeStackNavigator<RootStackParamList>();
const WebStack = createStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  if (Platform.OS === 'web') {
    return (
      <WebStack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
        }}
      >
        <WebStack.Screen name="Home" component={HomeScreen} />
        <WebStack.Screen name="Setup" component={SetupScreen} />
        <WebStack.Screen name="Preview" component={PreviewScreen} />
        <WebStack.Screen name="Family" component={FamilyScreen} />
        <WebStack.Screen name="Institution" component={InstitutionScreen} />
        <WebStack.Screen name="InstitutionDetail" component={InstitutionDetailScreen} />
        <WebStack.Screen name="Simulator" component={SimulatorScreen} />
        <WebStack.Screen name="ContactForm" component={ContactFormScreen} />
        <WebStack.Screen name="Signup" component={SignupScreen} />
        <WebStack.Screen name="Login" component={LoginScreen} />
        <WebStack.Screen name="Announcements" component={AnnouncementsScreen} />
        <WebStack.Screen name="AnnouncementDetail" component={AnnouncementDetailScreen} />
        <WebStack.Screen name="SignupSuccess" component={SignupSuccessScreen} />
      </WebStack.Navigator>
    );
  }

  return (
    <NativeStack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
      }}
    >
      <NativeStack.Screen name="Home" component={HomeScreen} />
      <NativeStack.Screen name="Setup" component={SetupScreen} />
      <NativeStack.Screen name="Preview" component={PreviewScreen} />
      <NativeStack.Screen name="Family" component={FamilyScreen} />
      <NativeStack.Screen name="Institution" component={InstitutionScreen} />
      <NativeStack.Screen name="InstitutionDetail" component={InstitutionDetailScreen} />
      <NativeStack.Screen name="Simulator" component={SimulatorScreen} />
      <NativeStack.Screen name="ContactForm" component={ContactFormScreen} />
      <NativeStack.Screen name="Signup" component={SignupScreen} />
      <NativeStack.Screen name="Login" component={LoginScreen} />
      <NativeStack.Screen name="Announcements" component={AnnouncementsScreen} />
      <NativeStack.Screen name="AnnouncementDetail" component={AnnouncementDetailScreen} />
      <NativeStack.Screen name="SignupSuccess" component={SignupSuccessScreen} />
    </NativeStack.Navigator>
  );
};
