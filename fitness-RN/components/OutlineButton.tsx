import { TouchableOpacity, TouchableOpacityProps, View } from "react-native";
import { Text } from "./Text";

interface OutlineButtonProps extends TouchableOpacityProps {
  title: string;
  size?: "sm" | "md" | "lg";
  borderRadius?: number;
  loading?: boolean;
  fullWidth?: boolean;
}

export default function OutlineButton({
  title,
  size = "md",
  borderRadius = 15,
  loading = false,
  fullWidth = true,
  style,
  className,
  activeOpacity = 0.8,
  disabled,
  ...props
}: OutlineButtonProps) {
  const sizeStyles = {
    sm: "py-2 px-4",
    md: "py-4 px-6",
    lg: "py-5 px-8",
  };

  const textSizeStyles = {
    sm: "text-sm",
    md: "text-lg",
    lg: "text-xl",
  };

  return (
    <TouchableOpacity
      className={`shadow-lg overflow-hidden bg-white border-2 border-openBluePrimaryBorder ${
        fullWidth ? "w-full" : ""
      } ${className || ""}`}
      style={[{ borderRadius, opacity: disabled || loading ? 0.5 : 1 }, style]}
      activeOpacity={disabled || loading ? 1 : activeOpacity}
      disabled={disabled || loading}
      {...props}
    >
      <View className={sizeStyles[size]}>
        <Text
          variant="semibold"
          className={`text-center text-openBluePrimary ${
            textSizeStyles[size]
          } ${loading ? "opacity-0" : ""}`}
        >
          {title}
        </Text>

        {loading && (
          <View className="absolute inset-0 items-center justify-center">
            <Text variant="semibold" className="text-openBluePrimary">
              ⏳
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
