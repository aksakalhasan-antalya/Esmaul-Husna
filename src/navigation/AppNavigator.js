import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { COLORS } from '../theme/theme';
import HomeScreen from '../screens/HomeScreen';
import FlashcardScreen from '../screens/FlashcardScreen';
import QuizScreen from '../screens/QuizScreen';
import MemoryScreen from '../screens/MemoryScreen';
import ProgressScreen from '../screens/ProgressScreen';
import SiyerDetailScreen from '../screens/SiyerDetailScreen';

const Stack = createNativeStackNavigator();

const screenOptions = {
  headerStyle: { backgroundColor: COLORS.bg },
  headerTintColor: COLORS.emerald,
  headerTitleStyle: { fontWeight: '700', color: COLORS.text },
  contentStyle: { backgroundColor: COLORS.bg },
};

export default function AppNavigator() {
  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Flashcard" component={FlashcardScreen} options={{ title: 'Flashcard' }} />
      <Stack.Screen name="Quiz" component={QuizScreen} options={{ title: 'Quiz' }} />
      <Stack.Screen name="Memory" component={MemoryScreen} options={{ title: 'Hafıza Oyunu' }} />
      <Stack.Screen name="Progress" component={ProgressScreen} options={{ title: '99 İsim' }} />
      <Stack.Screen
        name="SiyerDetail"
        component={SiyerDetailScreen}
        options={({ route }) => ({
          title: route.params?.milestone?.title ?? 'Siyer',
          headerStyle: { backgroundColor: route.params?.milestone?.color ?? COLORS.emerald },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '800', color: '#fff' },
        })}
      />
    </Stack.Navigator>
  );
}
