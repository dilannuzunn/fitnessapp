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
      <Stack.Screen name="randevular" />
      <Stack.Screen name="grup-dersleri" />
      <Stack.Screen name="ozel-dersler" />
      <Stack.Screen name="ozel-ders-detay" />
    </Stack>
  );
}
