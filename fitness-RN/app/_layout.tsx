// app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import "../global.css";
import { useMovementStore } from "@/store/movementStore";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function RootLayout() {
  const { resetMovements } = useMovementStore();

  useEffect(() => {
    // App başlangıçında store'ları temizle
    resetMovements();

    // Optional: AsyncStorage'ın de hareketler cachesi varsa temizle
    // AsyncStorage.removeItem("movements").catch(() => {});
  }, [resetMovements]);

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(main)" />
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}
