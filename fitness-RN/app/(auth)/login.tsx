import { useEffect } from "react";
import { View, Text } from "react-native";
import { useRouter } from "expo-router";

export default function LoginScreen() {
  const router = useRouter();

  useEffect(() => {
    const id = setTimeout(() => {
      // navigate to sms screen after 3 seconds
      // use a relative path so it matches expo-router's types
      router.replace("./sms");
    }, 3000);
    return () => clearTimeout(id);
  }, [router]);

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#f3f4f6",
      }}
    >
      <Text style={{ fontSize: 28, fontWeight: "700", marginBottom: 8 }}>
        Giriş
      </Text>
      <Text style={{ fontSize: 16, color: "#6b7280" }}>
        Telefon numaranızla devam edin
      </Text>
    </View>
  );
}
