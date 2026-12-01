// The texts the admin may edit. Anything else is rejected by /api/texts.
const FRONT_KEYS = [
  'tagline', 'hero_intro', 'classes_heading',        // front page
  'nl_signup_heading', 'nl_signup_text', 'nl_signup_note', // newsletter box
  'inapp_title', 'inapp_text', 'inapp_ios', 'inapp_android', // Facebook notice
  'footer_messenger_text',                           // text of the Messenger link in the footer
];
// Contact details for the footer. Not language specific, so only the Danish row is used.
// Company details (Danish row only). They replace the values in company-config.js
// / lib/company.js on the website and on receipts when filled in.
const COMPANY_KEYS = {
  company_brand: 'brand', company_legal_name: 'legalName', company_cvr: 'cvr',
  company_address: 'address', company_email: 'email', company_phone: 'phone',
};
// Tick boxes for what is shown in the footer: '1' = shown, '0' = hidden, no value = the default.
const SHOW_KEYS = ['footer_show_brand', 'footer_show_legal_name', 'footer_show_cvr', 'footer_show_address', 'footer_show_messenger', 'footer_show_email', 'footer_show_phone'];
const LINK_KEYS = [...SHOW_KEYS, 'messenger_url', 'email_reply_to', ...Object.keys(COMPANY_KEYS)];
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const PHONE_RE = /^\+?[\d][\d\s().-]{3,29}$/;
const TERMS_KEYS = [2, 3, 4, 5, 6, 7, 8, 9].map((n) => `terms_${n}`);
const EMAIL_KEYS = ['email_closing', 'email_extra', 'email_reply_to']; // confirmation email (Danish only)

const MAX_LENGTH = 5000;

function isAllowed(key, lang) {
  if (lang !== 'da' && lang !== 'en') return false;
  if (EMAIL_KEYS.includes(key) || LINK_KEYS.includes(key)) return lang === 'da';
  return FRONT_KEYS.includes(key) || TERMS_KEYS.includes(key);
}

// Links must be plain https addresses (never javascript: or similar).
function isValidValue(key, value) {
  const v = value.trim();
  if (key === 'messenger_url') return /^https:\/\/[^\s<>"']{4,300}$/i.test(v);
  if (SHOW_KEYS.includes(key)) return v === '0' || v === '1';
  if (key === 'email_reply_to' || key === 'company_email') return v.length <= 120 && EMAIL_RE.test(v);
  if (key === 'company_phone') return PHONE_RE.test(v);
  if (key === 'company_cvr') return /^\d{8}$/.test(v.replace(/\s/g, ''));
  if (COMPANY_KEYS[key]) return v.length <= 150 && !/[<>]/.test(v);
  return true;
}

// Error code the admin page shows for an invalid value.
function errorCode(key) {
  if (key === 'email_reply_to' || key === 'company_email') return 'invalid_email';
  if (key === 'company_phone') return 'invalid_phone';
  if (key === 'company_cvr') return 'invalid_cvr';
  if (COMPANY_KEYS[key]) return 'invalid_text';
  return 'invalid_link';
}

module.exports = { SHOW_KEYS, COMPANY_KEYS, errorCode, FRONT_KEYS, TERMS_KEYS, EMAIL_KEYS, LINK_KEYS, MAX_LENGTH, isAllowed, isValidValue };
