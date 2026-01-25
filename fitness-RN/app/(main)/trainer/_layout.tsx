// app/(main)/trainer/_layout.tsx
import React from "react";
import { Stack } from "expo-router";

export default function TrainerLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="hocaprofil" />
      <Stack.Screen name="qr-kod" />
      <Stack.Screen name="salon-detaylari" />
      <Stack.Screen name="antrenman-takibi" />
      <Stack.Screen name="bildirimler_hoca" />
      <Stack.Screen name="grup_dersleri" />
      <Stack.Screen name="ozel-dersler" />
      <Stack.Screen name="ozel-ders-detay" />
      <Stack.Screen name="telafi-dersleri" />
      <Stack.Screen name="hazir-programlar" />
    </Stack>
  );
}
