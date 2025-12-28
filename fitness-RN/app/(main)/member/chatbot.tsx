import React, { useState, useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/Text";
import PageHeader from "@/components/PageHeader";
import RoleBasedBottomNav from "@/components/RoleBasedBottomNav";
import { Ionicons } from "@expo/vector-icons";
import { useUserProfileStore } from "@/store/userProfileStore";
import { apiClient } from "@/services/apiClient";

interface Message {
  id: string;
  text: string;
  isBot: boolean;
  timestamp: Date;
  options?: string[];
}

interface UserGoal {
  meal?: string;
  goal?: string;
  calories?: number;
  mealPlan?: string;
}

export default function ChatbotScreen() {
  const { profile } = useUserProfileStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState("");
  const [currentStep, setCurrentStep] = useState(0);
  const [userGoals, setUserGoals] = useState<UserGoal>({});
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    // İlk hoş geldin mesajı
    const welcomeMessage: Message = {
      id: "welcome",
      text: "Merhaba! Ben fitness koçunuzum. Size beslenme, egzersiz ve sağlık konularında yardımcı olabilirim. Aşağıdaki konu başlıklarından birini seçebilir veya doğrudan soru sorabilirsiniz:",
      isBot: true,
      timestamp: new Date(),
      options: [
        "Beslenme önerisi",
        "Egzersiz programı",
        "Kilo verme ipuçları",
        "Kas yapma tavsiyeleri",
      ],
    };
    setMessages([welcomeMessage]);
  }, []);

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const calculateCalories = (
    weight: number,
    height: number,
    age: number,
    goal: string
  ) => {
    // Basit BMR hesaplama (Harris-Benedict formülü)
    const bmr = 88.362 + 13.397 * weight + 4.799 * height - 5.677 * age;

    let calories = bmr * 1.4; // Hafif aktif yaşam tarzı

    switch (goal.toLowerCase()) {
      case "kilo verme":
        calories -= 500;
        break;
      case "kilo alma":
        calories += 500;
        break;
      case "kas yapma":
        calories += 300;
        break;
      default:
        break;
    }

    return Math.round(calories);
  };

  // Backend'e mesaj gönder
  const sendMessageToBackend = async (message: string) => {
    try {
      setIsLoading(true);
      const response = await apiClient.post<{ reply: string }>(
        "/chat/ask-coach",
        { Message: message }
      );
      return response.reply;
    } catch (error: any) {
      console.error("Chat error:", error);
      return "Üzgünüm, şu anda yanıt veremiyorum. Lütfen daha sonra tekrar deneyin.";
    } finally {
      setIsLoading(false);
    }
  };

  const getMealPlan = (meal: string, calories: number) => {
    const mealCalories = {
      kahvaltı: Math.round(calories * 0.25),
      "öğle yemeği": Math.round(calories * 0.35),
      "akşam yemeği": Math.round(calories * 0.3),
      "ara öğün": Math.round(calories * 0.1),
    };

    const targetCalories =
      mealCalories[meal.toLowerCase() as keyof typeof mealCalories] ||
      Math.round(calories * 0.25);

    const mealPlans = {
      kahvaltı: [
        "• 1 dilim tam buğday ekmeği (80 kcal)",
        "• 1 haşlanmış yumurta (70 kcal)",
        "• 1 bardak süt (150 kcal)",
        "• 1 adet orta boy muz (100 kcal)",
        "• 10 adet badem (70 kcal)",
      ],
      "öğle yemeği": [
        "• 150g ızgara tavuk (200 kcal)",
        "• 1 kase bulgur pilavı (180 kcal)",
        "• Bol yeşillikli salata (50 kcal)",
        "• 1 kase ayran (80 kcal)",
      ],
      "akşam yemeği": [
        "• 120g ızgara somon (250 kcal)",
        "• 1 kase buharda sebze (80 kcal)",
        "• 1 dilim tam buğday ekmeği (80 kcal)",
        "• Yeşil salata (40 kcal)",
      ],
      "ara öğün": [
        "• 1 adet orta boy elma (80 kcal)",
        "• 15 adet çiğ badem (90 kcal)",
        "• veya 1 kase yoğurt (120 kcal)",
      ],
    };

    const plan =
      mealPlans[meal.toLowerCase() as keyof typeof mealPlans] ||
      mealPlans["ara öğün"];

    return `${
      meal.charAt(0).toUpperCase() + meal.slice(1)
    } önerisi (${targetCalories} kcal):\n\n${plan.join(
      "\n"
    )}\n\nToplam tahmini kalori: ${targetCalories} kcal`;
  };

  const handleOptionSelect = async (option: string) => {
    if (isLoading) return;

    console.log(`Seçenek tıklandı: ${option}`);

    // Kullanıcı mesajını ekle
    const userMessage: Message = {
      id: Date.now().toString() + "_user",
      text: option,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);

    // Backend'den yanıt al
    const aiResponse = await sendMessageToBackend(option);

    const botMessage: Message = {
      id: Date.now().toString() + "_bot",
      text: aiResponse,
      isBot: true,
      timestamp: new Date(),
      // İlk mesajda quick options sun
      options:
        messages.length <= 1
          ? [
              "Beslenme önerisi",
              "Egzersiz programı",
              "Kilo verme ipuçları",
              "Kas yapma tavsiyeleri",
            ]
          : undefined,
    };

    setMessages((prev) => [...prev, botMessage]);
  };

  const handleSendMessage = async () => {
    if (!userInput.trim() || isLoading) return;

    const messageText = userInput.trim();
    const userMessage: Message = {
      id: Date.now().toString() + "_user",
      text: messageText,
      isBot: false,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setUserInput("");

    // Backend'den yanıt al
    const aiResponse = await sendMessageToBackend(messageText);

    const botMessage: Message = {
      id: Date.now().toString() + "_bot",
      text: aiResponse,
      isBot: true,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, botMessage]);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#2A2C38]"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <PageHeader
        title="Diyet ChatBot"
        showBackButton={true}
        showMenuButton={false}
      />

      {/* Chat Messages */}
      <ScrollView
        ref={scrollViewRef}
        className="flex-1 px-4 py-4"
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            className={`mb-4 ${message.isBot ? "items-start" : "items-end"}`}
          >
            <View
              className={`max-w-[80%] p-4 rounded-2xl ${
                message.isBot
                  ? "bg-[#3A4857] rounded-bl-md"
                  : "bg-[#21BBD5] rounded-br-md"
              }`}
            >
              <Text className="text-white text-sm leading-5">
                {message.text}
              </Text>
            </View>

            {/* Quick Reply Options */}
            {message.options && (
              <View className="mt-4 flex-col">
                {message.options.map((option, index) => (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleOptionSelect(option)}
                    className="bg-[#21BBD5]/20 border border-[#21BBD5] rounded-full px-4 py-3 mb-2 w-full"
                  >
                    <Text className="text-[#21BBD5] text-sm text-center">
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <View className="mb-4 items-start">
            <View className="bg-[#3A4857] rounded-2xl rounded-bl-md p-4 flex-row items-center">
              <ActivityIndicator size="small" color="#21BBD5" />
              <Text className="text-gray-400 text-sm ml-3">
                Yanıt yazılıyor...
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Input Area */}
      <View className="px-4 pb-4 pt-2 border-t border-[#3A4857]">
        <View className="flex-row items-center bg-[#3A4857] rounded-full px-4 py-2">
          <TextInput
            value={userInput}
            onChangeText={setUserInput}
            placeholder={
              isLoading ? "Yanıt bekleniyor..." : "Bir şeyler sor..."
            }
            placeholderTextColor="#9CA3AF"
            className="flex-1 text-white text-sm mr-3"
            onSubmitEditing={handleSendMessage}
            returnKeyType="send"
            editable={!isLoading}
          />
          <TouchableOpacity
            onPress={handleSendMessage}
            disabled={isLoading || !userInput.trim()}
            className={`w-8 h-8 rounded-full items-center justify-center ${
              isLoading || !userInput.trim() ? "bg-gray-600" : "bg-[#21BBD5]"
            }`}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="send" size={14} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <RoleBasedBottomNav role="member" activeTab="home" />
    </KeyboardAvoidingView>
  );
}
