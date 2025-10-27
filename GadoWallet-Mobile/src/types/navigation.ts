import {NavigatorScreenParams} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';

// Root Stack Navigator Types
export type RootStackParamList = {
  Welcome: undefined;
  ConnectWallet: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
  UXDemo: undefined;
  // Individual screens for navigation compatibility
  Activity: undefined;
  SmartWallet: undefined;
  AddHeir: {type?: 'sol' | 'token'};
  HeirDetails: {heirId: string};
  InheritanceSettings: undefined;
  ClaimInheritance: {inheritanceId?: string};
  SendTokens: undefined;
  TransactionHistory: undefined;
  TransactionDetails: {transactionId: string};
  Security: undefined;
  Notifications: undefined;
  About: undefined;
};

// Main Tab Navigator Types
export type MainTabParamList = {
  Dashboard: NavigatorScreenParams<DashboardStackParamList>;
  Inheritance: NavigatorScreenParams<InheritanceStackParamList>;
  Transactions: NavigatorScreenParams<TransactionStackParamList>;
  Settings: NavigatorScreenParams<SettingsStackParamList>;
};

// Dashboard Stack Types
export type DashboardStackParamList = {
  Portfolio: undefined;
  Activity: undefined;
  SmartWallet: undefined;
};

// Inheritance Stack Types
export type InheritanceStackParamList = {
  ManageHeirs: undefined;
  AddHeir: {type?: 'sol' | 'token'};
  HeirDetails: {heirId: string};
  InheritanceSettings: undefined;
  ClaimInheritance: {inheritanceId?: string};
};

// Transaction Stack Types
export type TransactionStackParamList = {
  TransactionHistory: undefined;
  TransactionDetails: {transactionId: string};
  SendTokens: undefined;
};

// Settings Stack Types
export type SettingsStackParamList = {
  Settings: undefined;
  Security: undefined;
  Notifications: undefined;
  About: undefined;
};

// Screen Props Types
export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList, U extends string> = 
  BottomTabScreenProps<MainTabParamList, T>;

// Stack Screen Props Types
export type DashboardStackScreenProps<T extends keyof DashboardStackParamList> = 
  NativeStackScreenProps<DashboardStackParamList, T>;

export type InheritanceStackScreenProps<T extends keyof InheritanceStackParamList> = 
  NativeStackScreenProps<InheritanceStackParamList, T>;

export type TransactionStackScreenProps<T extends keyof TransactionStackParamList> = 
  NativeStackScreenProps<TransactionStackParamList, T>;

export type SettingsStackScreenProps<T extends keyof SettingsStackParamList> = 
  NativeStackScreenProps<SettingsStackParamList, T>;