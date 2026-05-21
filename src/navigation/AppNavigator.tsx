import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import CreateMatchScreen from '../screens/CreateMatchScreen';
import TeamSetupScreen from '../screens/TeamSetupScreen';
import ScoringScreen from '../screens/ScoringScreen';
import { Colors, Typography } from '../theme';

export type RootStackParamList = {
  Home: undefined;
  CreateMatch: undefined;
  TeamSetup: undefined;
  Scoring: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: Colors.bg1 },
          headerTintColor: Colors.text1,
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '800', fontSize: Typography.base },
          contentStyle: { backgroundColor: Colors.bg0 },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'CricScore', headerShown: false }}
        />
        <Stack.Screen
          name="CreateMatch"
          component={CreateMatchScreen}
          options={{ title: 'New Match' }}
        />
        <Stack.Screen
          name="TeamSetup"
          component={TeamSetupScreen}
          options={{ title: 'Team Setup' }}
        />
        <Stack.Screen
          name="Scoring"
          component={ScoringScreen}
          options={{ title: 'Live Scoring' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}