import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import CreateMatchScreen from '../screens/CreateMatchScreen';
import TeamSetupScreen from '../screens/TeamSetupScreen';
import ScoringScreen from '../screens/ScoringScreen';



const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home" screenOptions={{ headerShown: true }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Cricket Scorer' }} />
        <Stack.Screen name="CreateMatch" component={CreateMatchScreen} options={{ title: 'New Match' }} />
        <Stack.Screen name="TeamSetup" component={TeamSetupScreen} options={{ title: 'Add Players' }} />
        <Stack.Screen name="Scoring" component={ScoringScreen} options={{ title: 'Live Scoring' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}