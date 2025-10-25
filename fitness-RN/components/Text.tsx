import { forwardRef } from "react";
import { Text as RNText, TextProps as RNTextProps } from "react-native";

interface TextProps extends RNTextProps {
  className?: string;
  variant?: "light" | "regular" | "medium" | "semibold" | "bold";
}

// eslint-disable-next-line react/display-name
export const Text = forwardRef<RNText, TextProps>(
  ({ className = "", variant, style, ...props }, ref) => {
    // Variant varsa onu kullan, yoksa className'de font varsa onu kullan, hiçbiri yoksa medium
    let fontClass = "font-montserrat";

    if (variant) {
      const variantMap = {
        light: "font-montserrat-light",
        regular: "font-montserrat",
        medium: "font-montserrat-medium",
        semibold: "font-montserrat-semibold",
        bold: "font-montserrat-bold",
      };
      fontClass = variantMap[variant];
    } else if (/font-(montserrat|roboto|space)/.test(className)) {
      fontClass = ""; // className'de font varsa onu kullan
    }

    return (
      <RNText
        ref={ref}
        className={`${fontClass} ${className}`.trim()}
        style={style}
        {...props}
      />
    );
  }
);
