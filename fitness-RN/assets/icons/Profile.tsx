import { Defs, LinearGradient, Path, Stop, Svg, Text } from "react-native-svg";

export const ProfileIcon = () => {
  return (
    <Svg width="14" height="17" viewBox="0 0 14 17" fill="none">
      <Path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M6.9754 11.4429C3.75238 11.4429 1 11.9302 1 13.8818C1 15.8333 3.73492 16.3381 6.9754 16.3381C10.1984 16.3381 12.95 15.85 12.95 13.8992C12.95 11.9484 10.2159 11.4429 6.9754 11.4429Z"
        stroke="url(#paint0_linear_199_3220)"
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <Path
        fill-rule="evenodd"
        clip-rule="evenodd"
        d="M6.97569 8.65952C9.09077 8.65952 10.8051 6.94444 10.8051 4.82936C10.8051 2.71429 9.09077 1 6.97569 1C4.86061 1 3.14553 2.71429 3.14553 4.82936C3.13839 6.9373 4.84156 8.65238 6.9487 8.65952H6.97569Z"
        stroke="url(#paint1_linear_199_3220)"
        stroke-width="1.2"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <Defs>
        <LinearGradient
          id="paint0_linear_199_3220"
          x1="12.95"
          y1="16.3381"
          x2="-2.52023"
          y2="13.4158"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stop-color="#0D398B" />
          <Stop offset="1" stop-color="#17B9FF" />
        </LinearGradient>
        <LinearGradient
          id="paint1_linear_199_3220"
          x1="10.8051"
          y1="8.65952"
          x2="0.596463"
          y2="7.86957"
          gradientUnits="userSpaceOnUse"
        >
          <Stop stop-color="#0D398B" />
          <Stop offset="1" stop-color="#17B9FF" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};
