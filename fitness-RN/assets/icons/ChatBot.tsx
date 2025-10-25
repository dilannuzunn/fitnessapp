import React from "react";
import Svg, { 
  G, 
  Rect, 
  Path, 
  Ellipse, 
  Defs, 
  LinearGradient, 
  RadialGradient, 
  Stop, 
  ClipPath 
} from "react-native-svg";

export const ChatBot = () => {
  return (
    <Svg width="36" height="45" viewBox="0 0 36 45" fill="none">
      <G clipPath="url(#clip0_199_3263)">
        <Rect y="6.5" width="35.0968" height="32" rx="15" fill="white"/>
        <Path d="M1.59395 18.6261C-1.76704 25.583 2.42499 31.973 10.1818 35.6099C17.8866 39.2224 29.1562 40.0819 32.5172 33.125C35.8782 26.1681 31.3555 11.3432 23.6507 7.73071C15.8938 4.09378 4.95494 11.6692 1.59395 18.6261Z" fill="url(#paint0_linear_199_3263)"/>
        <Path d="M1.20174 27.8761C2.02818 35.7007 8.96672 39.089 17.4754 38.2148C25.927 37.3465 35.9488 32.2157 35.1224 24.3911C34.2959 16.5665 22.6151 5.99016 14.1635 6.85848C5.65483 7.73266 0.375293 20.0515 1.20174 27.8761Z" fill="url(#paint1_linear_199_3263)"/>
        <Path d="M33.3386 20.5902C33.5804 13.2357 27.5073 9.22692 19.4059 8.97153C11.3588 8.71785 1.28322 12.2176 1.04137 19.5721C0.799531 26.9265 10.3896 38.1901 18.4367 38.4438C26.5382 38.6992 33.0967 27.9446 33.3386 20.5902Z" fill="url(#paint2_radial_199_3263)" fillOpacity="0.8"/>
        <Path d="M17.3014 20.1234C19.6894 20.1234 21.6027 18.0932 21.6027 15.5613C21.6027 13.0293 19.6894 11 17.3014 11C14.9142 11 13 13.0293 13 15.5613C13 18.0932 14.9142 20.1234 17.3014 20.1234Z" fill="white"/>
        <Path d="M11 25.2889C11 27.6337 13.9757 28.2415 17.5 28.2415C21.0056 28.2415 24 27.6553 24 25.3095C24 22.9647 21.0251 22.3569 17.5 22.3569C13.9944 22.3569 11 22.9431 11 25.2889Z" fill="white"/>
        <Ellipse cx="17.5" cy="34.2759" rx="1.625" ry="1.72414" fill="url(#paint3_linear_199_3263)"/>
      </G>
      <Defs>
        <LinearGradient id="paint0_linear_199_3263" x1="-3.50977" y1="29.1903" x2="39.1529" y2="45.4839" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#0D398B"/>
          <Stop offset="1" stopColor="#17B9FF"/>
        </LinearGradient>
        <LinearGradient id="paint1_linear_199_3263" x1="-22.7439" y1="71.6957" x2="58.5938" y2="56.2897" gradientUnits="userSpaceOnUse">
          <Stop stopColor="#983BCB"/>
          <Stop offset="1" stopColor="#4023D7"/>
        </LinearGradient>
        <RadialGradient id="paint2_radial_199_3263" cx="0" cy="0" r="1" gradientTransform="matrix(-33.2663 28.4542 11.961 44.903 33.7058 9.42231)" gradientUnits="userSpaceOnUse">
          <Stop offset="0.13" stopColor="#002169"/>
          <Stop offset="1" stopColor="#1DACD3"/>
        </RadialGradient>
        <LinearGradient id="paint3_linear_199_3263" x1="19.125" y1="36" x2="14.8229" y2="35.722" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor="#17B9FF"/>
          <Stop offset="1" stopColor="white"/>
        </LinearGradient>
        <ClipPath id="clip0_199_3263">
          <Rect y="6.5" width="35.0968" height="32" rx="15" fill="white"/>
        </ClipPath>
      </Defs>
    </Svg>
  );
};