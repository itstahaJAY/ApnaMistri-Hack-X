'use strict';

/** Every English text of this page in Roman Urdu. A text that is the same in both is left out. */
const ROMAN_URDU = {
  'Profile photo': 'Aap ki photo',
  'You can skip this.': 'Yeh zaroori nahi.',
  'Add photo': 'Photo lagayein',
  'Change photo': 'Photo badlein',
  'Choose an image': 'Koi tasveer chunein',
  'Full name': 'Pura naam',
  'Home address': 'Ghar ka address',
  'At least 8 characters': 'Kam se kam 8 huroof',
  'Show': 'Dikhayein',
  'Hide': 'Chhupayein',
  'Show password': 'Password dikhayein',
  'Hide password': 'Password chhupayein',
  'Back to the App': 'App mein Wapas',
  'This field is required': 'Yeh likhna zaroori hai',
  'Enter a mobile number like 0300 1234567': 'Mobile number aise likhein: 0300 1234567',
  'Enter a valid email address': 'Sahi email address likhein',
  'Please check 1 field above.': 'Upar 1 jagah ghalti hai.',
  'Please check {count} fields above.': 'Upar {count} jagah ghalti hai.',
  'Language': 'Zaban',
  'Register | Apna Mistri': 'Register karein | Apna Mistri',
  'Create your account': 'Apna account banayein',
  'Register': 'Register karein',
  'This password is too short': 'Yeh password bohat chhota hai',
  'You’re registered': 'Aap register ho gaye',
  'Go back to the app and log in with your email and password.':
    'App mein wapas jayein aur apni email aur password se login karein.',
  'Sending…': 'Bheja ja raha hai…',
  'Could not send the form. Check your internet and try again.':
    'Form nahi bheja ja saka. Internet check karein aur dobara koshish karein.',
  'Too many attempts. Please wait a few minutes and try again.':
    'Bohat zyada koshishein. Chand minute baad dobara koshish karein.',
  'This is already registered': 'Yeh pehle se register hai',
  'This is too long': 'Yeh bohat lamba hai',
  'Choose a JPG, PNG or WebP photo': 'JPG, PNG ya WebP photo chunein',
  'This photo is too large': 'Yeh photo bohat bari hai',
  'Use at least 8 characters': 'Kam se kam 8 huroof likhein',
  'Enter a valid value': 'Sahi maloomat likhein',
};
const ENGLISH = Object.fromEntries(Object.entries(ROMAN_URDU).map(([en, ur]) => [ur, en]));

let language = 'en';

/** The text in the chosen language, for texts that the script puts on the page. */
const t = (text) => (language === 'ur' && ROMAN_URDU[text]) || text;

/** Changes the texts that are on the page now. What a person typed stays as it is. */
function setLanguage(next) {
  if (next === language) return;
  language = next;
  const words = next === 'ur' ? ROMAN_URDU : ENGLISH;
  const swap = (text) => {
    const clean = text.trim();
    return words[clean] ? text.replace(clean, () => words[clean]) : text;
  };
  const texts = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  while (texts.nextNode()) {
    const { data } = texts.currentNode;
    if (swap(data) !== data) texts.currentNode.data = swap(data);
  }
  for (const name of ['placeholder', 'aria-label']) {
    document.querySelectorAll(`[${name}]`).forEach((element) => {
      element.setAttribute(name, swap(element.getAttribute(name)));
    });
  }
  document.documentElement.lang = next === 'ur' ? 'ur-Latn' : 'en';
  document.querySelectorAll('[data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === next));
  });
  document.dispatchEvent(new Event('languagechange'));
}

document.querySelectorAll('[data-language]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.language));
});
// The app opens this page with its own language: `?lang=ur`.
setLanguage(new URLSearchParams(location.search).get('lang') === 'ur' ? 'ur' : 'en');
