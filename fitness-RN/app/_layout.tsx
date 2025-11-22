// app/_layout.tsx
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import "../global.css";
import { ProgramProvider } from "../contexts/ProgramContext";
import { UserProfileProvider } from "@/context/UserProfileContext";
import { MemberStorageProvider } from "@/context/MemberStorageContext";
import { UserProgramsProvider } from "@/context/UserProgramsContext";
import { TrainerStorageProvider } from "@/context/TrainerStorageContext";

export default function RootLayout() {
  return (
    <ProgramProvider>
      <MemberStorageProvider>
        <TrainerStorageProvider>
          <UserProfileProvider>
            <UserProgramsProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" />
                <Stack.Screen name="(auth)" />
                <Stack.Screen name="(main)" />
              </Stack>
              <StatusBar style="auto" />
            </UserProgramsProvider>
          </UserProfileProvider>
        </TrainerStorageProvider>
      </MemberStorageProvider>
    </ProgramProvider>
  );
}
