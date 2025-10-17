export const Colors = {
  gradients: {
    blueGradientButton: {
      start: "#75D2E6",
      end: "#24A8C5",
      outline: "#41C8E5",
    },
    alphaGradientStart: {
      start: "rgba(255, 255, 255, 0.0)",
      mid1: "rgba(255, 255, 255, 0.1)",
      mid2: "rgba(255, 255, 255, 0.3)",
      mid3: "rgba(255, 255, 255, 0.9)",
      end: "rgba(255, 255, 255, 1)",
    },
    mainBackgroundLinear: {
      colors: ["#FFFFFF", "#FFFFFF", "#E9F7FF"],
      locations: [0, 0.4, 1],
      start: { x: 0, y: 0 },
      end: { x: 0, y: 1 },
    },
  },
} as const;
