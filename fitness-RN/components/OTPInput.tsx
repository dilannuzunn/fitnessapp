import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";

export interface OtpInputProps {
  onChangeText?: (otp: string) => void;
  value?: string;
  disabled?: boolean;
  containerStyle?: object;
}

const OtpInput: React.FC<OtpInputProps> = ({
  onChangeText,
  value = "",
  disabled = false,
  containerStyle,
}) => {
  const [otp, setOtp] = useState<string[]>(
    Array(5)
      .fill("")
      .map((_, index) => value[index] || "")
  );
  const inputRefs = useRef<Array<TextInput | null>>([]);

  // Value prop'u değiştiğinde state'i güncelle
  useEffect(() => {
    const newOtp = Array(5)
      .fill("")
      .map((_, index) => value[index] || "");
    setOtp(newOtp);
  }, [value]);

  // OTP değiştiğinde callback'leri çağır
  useEffect(() => {
    const otpString = otp.join("");
    onChangeText?.(otpString);

    // Klavyeyi kapat ama otomatik submit etme
    if (otpString.length === 5) {
      inputRefs.current.forEach((ref) => ref?.blur());
    }
  }, [otp, onChangeText]);

  const handleChange = (text: string, index: number) => {
    if (disabled) return;

    // Sadece rakam kabul et
    if (!/^\d*$/.test(text)) return;

    const newOtp = [...otp];
    newOtp[index] = text.slice(-1); // Son karakteri al
    setOtp(newOtp);

    // Otomatik odaklanma
    if (text && index < 4) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {otp.map((digit, index) => (
        <View
          key={index}
          style={[
            styles.inputContainer,
            {
              backgroundColor: digit ? "#04C3ED" : "#FFFFFF",
            },
          ]}
        >
          <TextInput
            ref={(ref) => {
              inputRefs.current[index] = ref;
            }}
            value={digit}
            onChangeText={(text) => handleChange(text, index)}
            onKeyPress={({ nativeEvent }) =>
              handleKeyPress(nativeEvent.key, index)
            }
            style={[
              styles.input,
              {
                color: digit ? "#FFFFFF" : "#111827",
              },
            ]}
            maxLength={1}
            keyboardType="number-pad"
            returnKeyType="done"
            editable={!disabled}
            selectTextOnFocus
          />
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 24,
  },
  inputContainer: {
    width: 64,
    height: 60,
    marginHorizontal: 6,
    borderWidth: 1,
    borderColor: "#04C3ED",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    width: "100%",
    height: "100%",
    textAlign: "center",
    fontSize: 24,
    fontWeight: "500",
    backgroundColor: "transparent",
  },
});

export default OtpInput;
