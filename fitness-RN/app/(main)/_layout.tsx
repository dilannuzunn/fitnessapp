import { Stack } from "expo-router";
import { View } from "react-native";

export default function MainLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="shared" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="trainer" />
      <Stack.Screen name="member" />
    </Stack>
  );
}
