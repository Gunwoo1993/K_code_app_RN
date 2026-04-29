import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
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
export type AppNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  keyof RootStackParamList
>;

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="Setup" component={SetupScreen} />
      <Stack.Screen name="Preview" component={PreviewScreen} />
      <Stack.Screen name="Family" component={FamilyScreen} />
      <Stack.Screen name="Institution" component={InstitutionScreen} />
      <Stack.Screen name="InstitutionDetail" component={InstitutionDetailScreen} />
      <Stack.Screen name="Simulator" component={SimulatorScreen} />
      <Stack.Screen name="ContactForm" component={ContactFormScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Announcements" component={AnnouncementsScreen} />
      <Stack.Screen name="AnnouncementDetail" component={AnnouncementDetailScreen} />
      <Stack.Screen name="SignupSuccess" component={SignupSuccessScreen} />
    </Stack.Navigator>
  );
};
