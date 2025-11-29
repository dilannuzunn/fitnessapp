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
import { MovementsProvider } from "@/context/MovementsContext";
import { GroupClassStorageProvider } from "@/context/GroupClassStorageContext";
import { PackageStorageProvider } from "@/context/PackageStorageContext";
import { SalonStorageProvider } from "@/context/SalonStorageContext";
import { CouponStorageProvider } from "@/context/CouponStorageContext";
import { MemberGroupClassProvider } from "@/context/MemberGroupClassContext";
import { PrivateLessonStorageProvider } from "@/context/PrivateLessonStorageContext";

export default function RootLayout() {
  return (
    <MemberStorageProvider>
      <TrainerStorageProvider>
        <GroupClassStorageProvider>
          <MemberGroupClassProvider>
            <PrivateLessonStorageProvider>
              <PackageStorageProvider>
                <SalonStorageProvider>
                  <CouponStorageProvider>
                    <UserProfileProvider>
                      <UserProgramsProvider>
                        <ProgramProvider>
                          <MovementsProvider>
                            <Stack screenOptions={{ headerShown: false }}>
                              <Stack.Screen name="index" />
                              <Stack.Screen name="(auth)" />
                              <Stack.Screen name="(main)" />
                            </Stack>
                            <StatusBar style="auto" />
                          </MovementsProvider>
                        </ProgramProvider>
                      </UserProgramsProvider>
                    </UserProfileProvider>
                  </CouponStorageProvider>
                </SalonStorageProvider>
              </PackageStorageProvider>
            </PrivateLessonStorageProvider>
          </MemberGroupClassProvider>
        </GroupClassStorageProvider>
      </TrainerStorageProvider>
    </MemberStorageProvider>
  );
}
