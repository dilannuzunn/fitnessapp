import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { qrService } from "@/services/shared/qrService";
import { useAuthStore } from "@/store/authStore";

export default function QRScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const scanningRef = useRef(false); // Scanning işlemini kontrol etmek için
  const { role } = useAuthStore();

  const navigateToHome = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      // Geri gidecek sayfa yoksa, role göre ana sayfaya yönlendir
      if (role === "admin") {
        router.replace("/(main)/(tabs)/admin");
      } else if (role === "antrenor") {
        router.replace("/(main)/(tabs)/trainer");
      } else {
        router.replace("/(main)/(tabs)/member");
      }
    }
  };

  useEffect(() => {
    (async () => {
      if (!permission) {
        console.log("Kamera izni bekleniyor...");
        return;
      }

      if (!permission.granted) {
        console.log("Kamera izni isteniyor...");
        const { status } = await requestPermission();
        console.log("Kamera izni durumu:", status);
      } else {
        console.log("Kamera izni zaten verilmiş");
      }
    })();
  }, [permission]);

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    // Eğer zaten scanning işlemi yapılıyorsa, tekrar çalıştırma
    if (scanningRef.current) {
      console.log("⚠️ Scanning already in progress, ignoring duplicate scan");
      return;
    }

    scanningRef.current = true;
    setScanned(true);
    setLoading(true);
    console.log("QR Code Scanned:", data);

    try {
      const response = await qrService.checkInOut(data);

      Alert.alert("Başarılı", response.message || "Başarıyla giriş yaptınız!", [
        {
          text: "Tamam",
          onPress: () => {
            scanningRef.current = false;
            setScanned(false);
            setLoading(false);
            navigateToHome();
          },
        },
      ]);
    } catch (error: any) {
      console.error("QR check-in/out error:", error);

      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Giriş/çıkış işlemi başarısız oldu";

      Alert.alert("Hata", errorMessage, [
        {
          text: "Tekrar Dene",
          onPress: () => {
            scanningRef.current = false;
            setScanned(false);
            setLoading(false);
          },
        },
        {
          text: "Kapat",
          onPress: () => {
            scanningRef.current = false;
            setScanned(false);
            setLoading(false);
            navigateToHome();
          },
        },
      ]);
    }
  };

  if (!permission) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#2A2C38",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator size="large" color="#21BBD5" />
        <Text style={{ color: "white", textAlign: "center", marginTop: 16 }}>
          Kamera izni kontrol ediliyor...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#2A2C38",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        <Ionicons name="camera-outline" size={64} color="#FF6B6B" />
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontSize: 18,
            fontWeight: "bold",
            marginTop: 16,
            marginBottom: 8,
          }}
        >
          Kamera İzni Gerekli
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.6)",
            textAlign: "center",
            marginBottom: 24,
          }}
        >
          QR kod taramak için kamera izni vermeniz gerekiyor
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={{
            backgroundColor: "#FF6B6B",
            borderRadius: 8,
            paddingHorizontal: 24,
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>İzin Ver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#2A2C38" }}>
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 8,
          backgroundColor: "#1F2129",
          zIndex: 10,
        }}
      >
        <TouchableOpacity onPress={navigateToHome} style={{ padding: 8 }}>
          <Ionicons name="chevron-back" size={28} color="#21BBD5" />
        </TouchableOpacity>
        <Text style={{ color: "white", fontSize: 18, fontWeight: "bold" }}>
          QR Kodu Tara
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Camera - Full screen */}
      <View style={{ flex: 1, overflow: "hidden" }}>
        <CameraView
          ref={cameraRef}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100%",
            height: "100%",
          }}
        />

        {/* Overlay */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <View
            style={{
              width: 250,
              height: 250,
              borderWidth: 2,
              borderColor: "#21BBD5",
              borderRadius: 16,
            }}
          />
          <View
            style={{
              position: "absolute",
              bottom: 80,
              backgroundColor: "rgba(0,0,0,0.6)",
              borderRadius: 8,
              paddingHorizontal: 16,
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: "white", textAlign: "center", fontSize: 14 }}>
              {loading
                ? "İşleniyor..."
                : "QR kodu kamera içindeki kutu içine yerleştirin"}
            </Text>
          </View>
          {loading && (
            <View
              style={{
                position: "absolute",
                backgroundColor: "rgba(0,0,0,0.8)",
                borderRadius: 999,
                padding: 16,
              }}
            >
              <ActivityIndicator size="large" color="#21BBD5" />
            </View>
          )}
        </View>
      </View>

      {/* Bottom Controls */}
      <View
        style={{
          backgroundColor: "#1F2129",
          paddingHorizontal: 16,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 10,
        }}
      >
        <TouchableOpacity
          onPress={navigateToHome}
          style={{
            backgroundColor: "#FF6B6B",
            borderRadius: 999,
            paddingHorizontal: 24,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Ionicons name="close" size={20} color="white" />
          <Text style={{ color: "white", fontWeight: "bold", marginLeft: 8 }}>
            Kapat
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
