// Gender format conversion utilities

/**
 * Backend'den gelen cinsiyet değerini UI formatına çevirir
 * Backend: "erkek" | "kadin" (lowercase)
 * UI: "Erkek" | "Kadın" (Turkish capitalized)
 */
export const formatGenderForDisplay = (gender?: string): string => {
  if (!gender) return "";

  const genderLower = gender.toLowerCase();

  if (genderLower === "erkek" || genderLower === "man") {
    return "Erkek";
  } else if (
    genderLower === "kadin" ||
    genderLower === "kadın" ||
    genderLower === "woman"
  ) {
    return "Kadın";
  }

  return gender; // Fallback to original if unknown
};

/**
 * UI'dan gelen cinsiyet değerini backend formatına çevirir
 * UI: "Erkek" | "Kadın" (Turkish capitalized)
 * Backend: "erkek" | "kadin" (lowercase)
 */
export const formatGenderForBackend = (gender?: string): string => {
  if (!gender) return "";

  if (gender === "Erkek") {
    return "erkek";
  } else if (gender === "Kadın") {
    return "kadin";
  }

  return gender.toLowerCase(); // Fallback to lowercase
};

/**
 * Cinsiyet değerine göre avatar resmini döndürür
 */
export const getGenderAvatar = (gender?: string): "man" | "woman" => {
  if (!gender) return "man";

  const genderLower = gender.toLowerCase();

  if (
    genderLower === "kadın" ||
    genderLower === "kadin" ||
    genderLower === "woman"
  ) {
    return "woman";
  }

  return "man";
};

/**
 * Cinsiyet için display text (profile details için)
 */
export const getGenderDisplayText = (gender?: string): string => {
  const formatted = formatGenderForDisplay(gender);
  return formatted || "Belirtilmemiş";
};
