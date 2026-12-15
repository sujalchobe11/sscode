// One source of truth for published plans, people, work and payment destination.
export * from '../../sscode/src/data';

export const legalEmail = 'sscodehubsuport@gmail.com';
export const phone = '+91 75071 56183';
export const tel = 'tel:+917507156183';
export const formatINR = (amount: number, decimals = 0) =>
  `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
export const pad = (n: number) => String(n).padStart(2, '0');
export const message = (text: string) => `https://wa.me/917507156183?text=${encodeURIComponent(text)}`;
export const mail = (to: string, subject: string, body = '') =>
  `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
export const brief = (service: string) => `/contact?service=${encodeURIComponent(service)}`;
