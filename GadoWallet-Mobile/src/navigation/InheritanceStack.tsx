import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {InheritanceStackParamList} from '../types/navigation';
import {colors} from '../theme';

// Import screens
import ManageHeirsScreen from '../screens/inheritance/ManageHeirsScreen';
import AddHeirScreen from '../screens/inheritance/AddHeirScreen';
import HeirDetailsScreen from '../screens/inheritance/HeirDetailsScreen';
import InheritanceSettingsScreen from '../screens/inheritance/InheritanceSettingsScreen';
import ClaimInheritanceScreen from '../screens/inheritance/ClaimInheritanceScreen';

const Stack = createNativeStackNavigator<InheritanceStackParamList>();

const InheritanceStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
        },
        headerShadowVisible: false,
      }}>
      <Stack.Screen
        name="ManageHeirs"
        component={ManageHeirsScreen}
        options={{
          title: 'Manage Heirs',
        }}
      />
      <Stack.Screen
        name="AddHeir"
        component={AddHeirScreen}
        options={{
          title: 'Add Heir',
        }}
      />
      <Stack.Screen
        name="HeirDetails"
        component={HeirDetailsScreen}
        options={{
          title: 'Heir Details',
        }}
      />
      <Stack.Screen
        name="InheritanceSettings"
        component={InheritanceSettingsScreen}
        options={{
          title: 'Inheritance Settings',
        }}
      />
      <Stack.Screen
        name="ClaimInheritance"
        component={ClaimInheritanceScreen}
        options={{
          title: 'Claim Inheritance',
        }}
      />
    </Stack.Navigator>
  );
};

export default InheritanceStack;