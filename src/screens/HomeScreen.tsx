import React from 'react';
import { View, Text, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { currentMatch, resetMatch } = useMatchStore();

  return (
    <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, textAlign: 'center', marginBottom: 30 }}>
        Welcome to Cricket Scorer
      </Text>

      <Button title="Create New Match" onPress={() => navigation.navigate('CreateMatch' as never)} />

      {currentMatch && (
        <>
          <Text style={{ marginTop: 20, fontSize: 18 }}>Current Match: {currentMatch.title}</Text>
          <Button title="Continue Scoring" onPress={() => navigation.navigate('Scoring' as never)} />
          <Button title="Reset Match" onPress={resetMatch} color="red" />
        </>
      )}
    </View>
  );
}