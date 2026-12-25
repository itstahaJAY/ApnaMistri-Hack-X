'use strict';

/** Every English text of this page in Roman Urdu. A text that is the same in both is left out. */
const ROMAN_URDU = {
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
  'Worker Registration | Apna Mistri': 'Mistri ki Registration | Apna Mistri',
  'Worker Registration': 'Mistri ki Registration',
  'Fill in your details. The admin team checks them before you can log in to the app. All fields are required.':
    'Apni maloomat likhein. Admin team inhein check karegi, phir aap app mein login kar sakenge. Sab kuch likhna zaroori hai.',
  'Personal details': 'Zaati maloomat',
  'Profile photo': 'Aap ki photo',
  'A clear photo of your face. You can’t change it later.':
    'Chehre ki saaf photo. Yeh baad mein badli nahi ja sakti.',
  'Add photo': 'Photo lagayein',
  'Change photo': 'Photo badlein',
  'As written on your CNIC': 'Jaisa CNIC par likha hai',
  'Date of birth': 'Tareekh-e-paidaish',
  'City': 'Shehar',
  'Work details': 'Kaam ki maloomat',
  'Trade': 'Pesha',
  'Choose your trade': 'Apna pesha chunein',
  'Mason': 'Raj Mistri',
  'Repair & Maintenance': 'Marammat',
  'Years of experience': 'Kitne saal ka tajurba',
  'Specialty': 'Maharat',
  'For example: pipe repair, tap fitting': 'Jaise: pipe ki marammat, nalka lagana',
  'Service area': 'Kaam ka ilaqa',
  'For example: DHA Phase 5 and 6': 'Jaise: DHA Phase 5 aur 6',
  'Tools you have': 'Aap ke auzaar',
  'For example: pipe wrenches, drain auger': 'Jaise: pipe wrench, nali saaf karne ki spring',
  'Expiry date': 'Khatam hone ki tareekh',
  'CNIC front': 'CNIC ki samne wali taraf',
  'CNIC back': 'CNIC ki pichli taraf',
  'Take the photos in good light, with all four corners visible.':
    'Photo achi roshni mein lein aur charon kone nazar aayein.',
  'Login details': 'Login ki maloomat',
  'You will use these to log in to the app.': 'Aap inhi se app mein login karenge.',
  'Confirm password': 'Password dobara likhein',
  'Submit Registration': 'Registration Bhejein',
  'Registration submitted': 'Registration bhej di gayi',
  'The admin team will review your details and CNIC. Log in to the app to see your status.':
    'Admin team aap ki maloomat aur CNIC check karegi. Status dekhne ke liye app mein login karein.',
  'You must be at least 18 years old': 'Aap ki umar kam se kam 18 saal honi chahiye',
  'Enter a number from 0 to 60': '0 se 60 tak number likhein',
  'A CNIC number has 13 digits': 'CNIC number mein 13 hindse hote hain',
  'This CNIC has expired': 'Is CNIC ki tareekh khatam ho chuki hai',
  'Use at least 3 letters, numbers, dots or underscores':
    'Kam se kam 3 huroof, number, dot ya underscore likhein',
  'Use at least 8 characters': 'Kam se kam 8 huroof likhein',
  'The passwords do not match': 'Dono password ek jaise nahi hain',
  'Add a profile photo': 'Apni photo lagayein',
  'Add a photo of the front': 'Samne wali taraf ki photo lagayein',
  'Add a photo of the back': 'Pichli taraf ki photo lagayein',
  'Choose an image': 'Koi tasveer chunein',
  'Enter a valid value': 'Sahi maloomat likhein',
  'Sending…': 'Bheja ja raha hai…',
  'Could not send the form. Check your internet and try again.':
    'Form nahi bheja ja saka. Internet check karein aur dobara koshish karein.',
  'Too many attempts. Please wait a few minutes and try again.':
    'Bohat zyada koshishein. Chand minute baad dobara koshish karein.',
  'This is already registered': 'Yeh pehle se register hai',
  'This is too long': 'Yeh bohat lamba hai',
  'Choose a JPG, PNG or WebP photo': 'JPG, PNG ya WebP photo chunein',
  'This photo is too large': 'Yeh photo bohat bari hai',
  'Correcting a rejected registration? Use the same password as the first time.':
    'Radd hui registration theek kar rahe hain? Wohi password likhein jo pehli dafa likha tha.',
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
