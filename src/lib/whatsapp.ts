export const defaultWhatsAppNumber = "966535196080";

export function normalizeWhatsAppNumber(phone?: string) {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : defaultWhatsAppNumber;
}

export function buildWhatsAppLink(phone?: string, message?: string) {
  const url = `https://wa.me/${normalizeWhatsAppNumber(phone)}`;
  return message ? `${url}?text=${encodeURIComponent(message)}` : url;
}
