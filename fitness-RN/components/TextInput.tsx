// components/ui/TextInput.tsx
import { forwardRef } from "react";
import {
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
} from "react-native";

interface TextInputProps extends RNTextInputProps {
  className?: string;
  variant?: "light" | "regular" | "medium" | "semibold" | "bold";
}

export const TextInput = forwardRef<RNTextInput, TextInputProps>(
  (
    {
      className = "",
      variant = "regular",
      style,
      placeholderTextColor,
      ...props
    },
    ref
  ) => {
    const variantMap = {
      light: "font-montserrat-light",
      regular: "font-montserrat",
      medium: "font-montserrat-medium",
      semibold: "font-montserrat-semibold",
      bold: "font-montserrat-bold",
    };

    const fontClass = variantMap[variant];

    return (
      <RNTextInput
        ref={ref}
        className={`${fontClass} ${className}`.trim()}
        style={style}
        placeholderTextColor={placeholderTextColor || "#405263"}
        {...props}
      />
    );
  }
);

export default TextInput;
