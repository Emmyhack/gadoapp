import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {TransactionStackParamList} from '../types/navigation';
import {colors} from '../theme';

// Import screens
import TransactionHistoryScreen from '../screens/transactions/TransactionHistoryScreen';
import TransactionDetailsScreen from '../screens/transactions/TransactionDetailsScreen';
import SendTokensScreen from '../screens/transactions/SendTokensScreen';

const Stack = createNativeStackNavigator<TransactionStackParamList>();

const TransactionStack: React.FC = () => {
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
        name="TransactionHistory"
        component={TransactionHistoryScreen}
        options={{
          title: 'Transactions',
        }}
      />
      <Stack.Screen
        name="TransactionDetails"
        component={TransactionDetailsScreen}
        options={{
          title: 'Transaction Details',
        }}
      />
      <Stack.Screen
        name="SendTokens"
        component={SendTokensScreen}
        options={{
          title: 'Send Tokens',
        }}
      />
    </Stack.Navigator>
  );
};

export default TransactionStack;