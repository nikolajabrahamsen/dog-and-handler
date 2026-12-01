// The texts the admin may edit. Anything else is rejected by /api/texts.
const FRONT_KEYS = [
  'tagline', 'hero_intro', 'classes_heading',        // front page
  'nl_signup_heading', 'nl_signup_text', 'nl_signup_note', // newsletter box
  'inapp_title', 'inapp_text', 'inapp_ios', 'inapp_android', // Facebook notice
  'footer_messenger_text',                           // text of the Messenger link in the footer
];
// Contact details for the footer. Not language specific, so only the Danish row is used.
const LINK_KEYS = ['messenger_url', 'contact_email', 'contact_phone', 'email_reply_to'];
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
  if (key === 'contact_email' || key === 'email_reply_to') return v.length <= 120 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(v);
  if (key === 'contact_phone') return /^\+?[\d][\d\s().-]{3,29}$/.test(v);
  return true;
}

module.exports = { FRONT_KEYS, TERMS_KEYS, EMAIL_KEYS, LINK_KEYS, MAX_LENGTH, isAllowed, isValidValue };
