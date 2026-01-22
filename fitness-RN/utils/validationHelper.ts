/**
 * Email validasyonu
 * - @ işareti içermeli
 * - @ işaretinden önce ve sonra en az 1 karakter olmalı
 * - Nokta (.) içermeli (alan adı)
 * - Geçerli bir TLD (top-level domain) olmalı
 */
export const validateEmail = (email: string): boolean => {
  if (!email || email.trim() === "") {
    return false;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

/**
 * Email validasyon hata mesajı döndür
 */
export const getEmailValidationMessage = (email: string): string | null => {
  if (!email || email.trim() === "") {
    return "E-posta adresi boş olamaz";
  }

  if (!email.includes("@")) {
    return "E-posta adresi @ işareti içermelidir";
  }

  const [beforeAt, afterAt] = email.split("@");

  if (!beforeAt || beforeAt.trim() === "") {
    return "E-posta adresi @ işaretinden önce bir değer olmalıdır";
  }

  if (!afterAt || afterAt.trim() === "") {
    return "E-posta adresi @ işaretinden sonra bir değer olmalıdır";
  }

  if (!afterAt.includes(".")) {
    return "E-posta adresi (.com, .tr vb) uzantı içermelidir";
  }

  const domain = afterAt.split(".");
  if (domain[domain.length - 1].length < 2) {
    return "E-posta adresi geçerli bir uzantıya sahip olmalıdır (en az 2 karakter)";
  }

  return null;
};

/**
 * Telefon numarası validasyonu (Türkiye)
 * - Tam olarak 11 rakam olmalı
 * - 0 ile başlamalı
 * - Format: 0xxx xxx xx xx
 */
export const validatePhoneNumber = (phone: string): boolean => {
  if (!phone || phone.trim() === "") {
    return false;
  }

  // Boşlukları kaldır
  const cleaned = phone.replace(/\s/g, "");

  // Tam olarak 11 rakam olmalı ve 0 ile başlamalı
  const phoneRegex = /^0\d{10}$/;
  return phoneRegex.test(cleaned);
};

/**
 * Telefon validasyon hata mesajı döndür
 */
export const getPhoneValidationMessage = (phone: string): string | null => {
  if (!phone || phone.trim() === "") {
    return "Telefon numarası boş olamaz";
  }

  const cleaned = phone.replace(/\s/g, "");

  if (cleaned.length === 0) {
    return "Telefon numarası boş olamaz";
  }

  if (!cleaned.startsWith("0")) {
    return "Telefon numarası 0 ile başlamalıdır";
  }

  if (cleaned.length < 11) {
    return `Telefon numarası 11 rakam olmalıdır (${cleaned.length}/11)`;
  }

  if (cleaned.length > 11) {
    return "Telefon numarası 11 rakamdan fazla olamaz";
  }

  if (!/^\d+$/.test(cleaned)) {
    return "Telefon numarası yalnızca rakamlardan oluşmalıdır";
  }

  return null;
};
