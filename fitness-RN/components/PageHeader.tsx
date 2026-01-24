import { Text } from "@/components/Text";
import Constants from "expo-constants";
import { Href, router, useSegments, useLocalSearchParams } from "expo-router";
import { TouchableOpacity, View, Alert } from "react-native";
import { ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";

interface PageHeaderProps {
  title: string;
  onPressBack?: () => void;
  onPressMenu?: () => void;
  previousRoute?: Href;
  showBackButton?: boolean;
  showMenuButton?: boolean;
  rightContent?: ReactNode;
}

export default function PageHeader({
  title,
  onPressBack,
  onPressMenu,
  previousRoute,
  showBackButton = true,
  showMenuButton = true,
  rightContent,
}: PageHeaderProps) {
  const statusBarHeight = Constants.statusBarHeight;
  const segments = useSegments();
  const params = useLocalSearchParams<{ id?: string }>();

  const handleDefaultBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else if (previousRoute) {
      router.push(previousRoute);
    } else {
      router.push("/");
    }
  };

  const handleDefaultMenu = () => {
    Alert.alert("Menü", "Menü seçenekleri burada görüntülenecek");
  };

  const headerContent = (
    <View className="w-full h-16 flex-row items-center px-4 bg-transparent">
      {/* Sol taraf - Geri butonu */}
      <View className="w-10 items-center justify-center">
        {showBackButton ? (
          <TouchableOpacity
            onPress={onPressBack || handleDefaultBack}
            className="p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="chevron-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Orta - Başlık */}
      <View className="flex-1 items-center justify-center">
        <Text className="text-white text-[22px] font-semibold text-center">
          {title}
        </Text>
      </View>

      {/* Sağ taraf - Menü butonu veya Custom Content */}
      <View className="w-10 items-center justify-center flex-row">
        {rightContent ? (
          <View className="flex-row items-center gap-4">{rightContent}</View>
        ) : showMenuButton ? (
          <TouchableOpacity
            onPress={onPressMenu || handleDefaultMenu}
            className="p-2"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  const containerStyle = {
    paddingTop: statusBarHeight,
  };

  return (
    <View className="w-full" style={containerStyle}>
      {headerContent}
    </View>
  );
}
