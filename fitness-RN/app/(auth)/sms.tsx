import { View, Text } from "react-native";

export default function SmsScreen() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 22, fontWeight: "600" }}>SMS ile giriş</Text>
      <Text style={{ marginTop: 8, color: "#6b7280" }}>
        Kısa bir örnek SMS ekranı
      </Text>
    </View>
  );
}
