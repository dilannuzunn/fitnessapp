import { StatusBar } from "expo-status-bar";
import { Stack } from "expo-router";
import "react-native-reanimated";
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="trainer" />
        <Stack.Screen name="admin" />
        <Stack.Screen name="member" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
