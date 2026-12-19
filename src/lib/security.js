import crypto from 'crypto';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function generateOrderCode() {
  return `APF-${crypto.randomInt(100000, 1000000)}`;
}

export function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function isValidPincode(pincode) {
  return /^\d{6}$/.test(String(pincode || '').trim());
}

export function isRazorpayConfiguredServer() {
  return (
    Boolean(process.env.RAZORPAY_KEY_ID) &&
    Boolean(process.env.RAZORPAY_KEY_SECRET) &&
    !process.env.RAZORPAY_KEY_ID.includes('placeholder') &&
    !process.env.RAZORPAY_KEY_SECRET.includes('placeholder')
  );
}
