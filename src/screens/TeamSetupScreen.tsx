import React, { useState } from 'react';
import { View, Text, TextInput, Button, FlatList } from 'react-native';
import { useMatchStore } from '../store/matchStore';
import { useNavigation } from '@react-navigation/native';

export default function TeamSetupScreen() {
  const [playerName, setPlayerName] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<'t1' | 't2'>('t1');
  const { currentMatch, addPlayer, startInnings } = useMatchStore();
  const navigation = useNavigation();

  if (!currentMatch) return <Text>No Match Found</Text>;

  const team = selectedTeam === 't1' ? currentMatch.team1 : currentMatch.team2;

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>Add Players</Text>

      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        <Button title="Team 1" onPress={() => setSelectedTeam('t1')} color={selectedTeam === 't1' ? 'blue' : 'gray'} />
        <Button title="Team 2" onPress={() => setSelectedTeam('t2')} color={selectedTeam === 't2' ? 'blue' : 'gray'} />
      </View>

      <TextInput
        placeholder="Player Name"
        value={playerName}
        onChangeText={setPlayerName}
        style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
      />

      <Button
        title="Add Player"
        onPress={() => {
          if (playerName.trim()) {
            addPlayer(selectedTeam, playerName);
            setPlayerName('');
          }
        }}
      />

      <FlatList
        data={team.players}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <Text style={{ padding: 8 }}>{item.name}</Text>}
      />

      <Button
        title="Start 1st Innings (Team 1 Batting)"
        onPress={() => {
          startInnings('t1');
          navigation.navigate('Scoring' as never);
        }}
        color="green"
      />
    </View>
  );
}