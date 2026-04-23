/**
 * Card input formatting helpers for payment forms.
 */

export const formatCreditCardNumber = (value) => {
  const v = value.replace(/\D/g, '').slice(0, 19);
  const parts = v.match(/.{1,4}/g) || [];
  return parts.join(' ').slice(0, 23);
};

export const formatCVC = (value) => {
  return value.replace(/\D/g, '').slice(0, 4);
};

export const formatExpirationDate = (value) => {
  const v = value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 2) return v.slice(0, 2) + '/' + v.slice(2);
  return v;
};

/**
 * Validate card expiry MM/YY. Returns { valid: boolean, message?: string }.
 */
export const validateCardExpiry = (value) => {
  if (!value || value.length !== 5) return { valid: false, message: 'Enter MM/YY' };
  const parts = value.split('/');
  if (!parts[0] || !parts[1] || parts[0].length !== 2 || parts[1].length !== 2) {
    return { valid: false, message: 'Invalid format (MM/YY)' };
  }
  const month = parseInt(parts[0], 10);
  const year = parseInt(parts[1], 10);
  if (Number.isNaN(month) || Number.isNaN(year)) return { valid: false, message: 'Invalid format (MM/YY)' };
  if (month < 1 || month > 12) return { valid: false, message: 'Invalid month (01–12)' };
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, message: 'Card has expired' };
  }
  return { valid: true };
};

export const formatFormData = (formEl) => {
  if (!formEl?.elements) return {};
  const elements = [...formEl.elements];
  return elements
    .filter((el) => el.name)
    .reduce((acc, el) => {
      acc[el.name] = el.value;
      return acc;
    }, {});
};
