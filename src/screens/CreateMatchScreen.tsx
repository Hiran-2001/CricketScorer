import React, { useState } from 'react';
import { View, TextInput, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMatchStore } from '../store/matchStore';

export default function CreateMatchScreen() {
  const [title, setTitle] = useState('');
  const [team1, setTeam1] = useState('');
  const [team2, setTeam2] = useState('');
  const [overs, setOvers] = useState('20');

  const navigation = useNavigation();
  const { createMatch } = useMatchStore();

  const handleCreate = () => {
    if (!title || !team1 || !team2) return alert('Please fill all fields');
    createMatch(title, team1, team2, parseInt(overs));
    navigation.navigate('TeamSetup' as never);
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <TextInput placeholder="Match Title" value={title} onChangeText={setTitle} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
      <TextInput placeholder="Team 1 Name" value={team1} onChangeText={setTeam1} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
      <TextInput placeholder="Team 2 Name" value={team2} onChangeText={setTeam2} style={{ borderWidth: 1, padding: 10, marginBottom: 10 }} />
      <TextInput placeholder="Overs per Innings" value={overs} onChangeText={setOvers} keyboardType="numeric" style={{ borderWidth: 1, padding: 10, marginBottom: 20 }} />

      <Button title="Create Match & Add Players" onPress={handleCreate} />
    </View>
  );
}