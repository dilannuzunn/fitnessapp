import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function QRScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    if (permission && !permission.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    setScanned(true);
    console.log("QR Code Scanned:", data);

    Alert.alert("QR Kodu Okundu", `Kod: ${data}`, [
      {
        text: "Tamam",
        onPress: () => {
          setScanned(false);
        },
      },
    ]);
  };

  if (!permission) {
    return (
      <View className="flex-1 bg-[#2A2C38] justify-center items-center">
        <Text className="text-white text-center mb-4">
          Kamera izni isteniyor...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 bg-[#2A2C38] justify-center items-center px-4">
        <Ionicons name="camera-outline" size={64} color="#FF6B6B" />
        <Text className="text-white text-center text-lg font-bold mt-4 mb-2">
          Kamera İzni Gerekli
        </Text>
        <Text className="text-white/60 text-center mb-6">
          QR kod taramak için kamera izni vermeniz gerekiyor
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-[#FF6B6B] rounded-lg px-6 py-3"
        >
          <Text className="text-white font-bold">İzin Ver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-[#2A2C38]">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 pt-4 pb-2 bg-[#1F2129]">
        <TouchableOpacity onPress={() => router.back()} className="p-2">
          <Ionicons name="chevron-back" size={28} color="#21BBD5" />
        </TouchableOpacity>
        <Text className="text-white text-lg font-bold">QR Kodu Tara</Text>
        <View className="w-10" />
      </View>

      {/* Camera */}
      <CameraView
        ref={cameraRef}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{
          barcodeTypes: ["qr"],
        }}
        className="flex-1"
      />

      {/* Overlay */}
      <View className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <View className="w-96 h-96 border-2 border-[#21BBD5] rounded-2xl" />
        <View className="absolute bottom-20 bg-black/60 rounded-lg px-4 py-2">
          <Text className="text-white text-center text-sm">
            QR kodu kamera içindeki kutu içine yerleştirin
          </Text>
        </View>
      </View>

      {/* Bottom Controls */}
      <View className="bg-[#1F2129] px-4 py-4 flex-row items-center justify-around">
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-[#FF6B6B] rounded-full px-6 py-3 flex-row items-center"
        >
          <Ionicons name="close" size={20} color="white" />
          <Text className="text-white font-bold ml-2">Kapat</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
