/**
 * Shared validation for auth forms.
 * Email: validated with regex. Phone: max 10 digits (Indian mobile: starts with 6,7,8,9). Password: min 6 chars.
 */

// Email: local@domain.tld (RFC-style, common pattern)
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Indian mobile: exactly 10 digits, first digit 6, 7, 8 or 9
export const PHONE_REGEX = /^[6-9]\d{9}$/;

// Max digits allowed for phone
export const PHONE_MAX_DIGITS = 10;

export const MIN_PASSWORD_LENGTH = 6;

export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return { valid: false, message: 'Email is required' };
  if (!EMAIL_REGEX.test(trimmed)) return { valid: false, message: 'Enter a valid email address' };
  return { valid: true };
}

export function validatePhone(value) {
  const digits = (value || '').replace(/\D/g, '');
  if (!digits) return { valid: false, message: 'Mobile number is required' };
  if (digits.length > PHONE_MAX_DIGITS) return { valid: false, message: 'Maximum 10 digits allowed' };
  if (digits.length !== PHONE_MAX_DIGITS) return { valid: false, message: 'Mobile number must be 10 digits' };
  if (!PHONE_REGEX.test(digits)) return { valid: false, message: 'Mobile must start with 6, 7, 8 or 9' };
  return { valid: true };
}

export function validatePassword(value) {
  if (!value) return { valid: false, message: 'Password is required' };
  if (value.length < MIN_PASSWORD_LENGTH) return { valid: false, message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` };
  return { valid: true };
}

/** Normalize phone input to digits only, max 10 digits. */
export function normalizePhone(value) {
  return (value || '').replace(/\D/g, '').slice(0, PHONE_MAX_DIGITS);
}
