'use strict';

const form = document.getElementById('form');
const done = document.getElementById('done');
const summary = document.getElementById('summary');
const field = (id) => document.getElementById(id);

/** Phone photos are far larger than needed, and slow to send on mobile data. */
const MAX_PHOTO_SIDE = 1600;

/** The photo as a smaller JPG. One that this browser can't open is left for the server to refuse. */
async function shrinkPhoto(file) {
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
    const smaller = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return smaller ?? file;
  } catch {
    return file;
  }
}

/**
 * Sends the form to the server that shows this page. Resolves to what is wrong with it by field,
 * or to null when the registration is saved. Rejects with a text to show when it could not be sent.
 */
async function submitRegistration(data) {
  for (const [name, value] of [...data]) {
    if (value instanceof File && value.size > 0) {
      data.set(name, await shrinkPhoto(value), 'photo.jpg');
    }
  }
  data.set('language', language);
  let response;
  let answer;
  try {
    response = await fetch(location.pathname, { method: 'POST', body: data });
    answer = await response.json();
  } catch {
    throw new Error('Could not send the form. Check your internet and try again.');
  }
  if (response.ok) return null;
  if (response.status === 422) return answer.problems;
  throw new Error(
    response.status === 429
      ? 'Too many attempts. Please wait a few minutes and try again.'
      : 'Could not send the form. Check your internet and try again.',
  );
}

/* ---------- typing help ---------- */

const digits = (text) => text.replace(/\D/g, '');

/** Puts the separators in while typing: group(13 digits, [5, 7, 1], '-') -> 35201-1234567-1 */
function group(text, sizes, separator) {
  const parts = [];
  let rest = digits(text);
  for (const size of sizes) {
    if (!rest) break;
    parts.push(rest.slice(0, size));
    rest = rest.slice(size);
  }
  return parts.join(separator);
}

function keepFormat(input, format) {
  input.addEventListener('input', () => {
    // Digits before the cursor, so editing in the middle does not move it to the end.
    const before = digits(input.value.slice(0, input.selectionStart)).length;
    input.value = format(input.value);
    let position = 0;
    for (let seen = 0; seen < before && position < input.value.length; position += 1) {
      if (/\d/.test(input.value[position])) seen += 1;
    }
    input.setSelectionRange(position, position);
  });
}
keepFormat(field('cnicNumber'), (text) => group(text, [5, 7, 1], '-'));
// A number pasted as +92 300 1234567 becomes 0300 1234567.
keepFormat(field('phone'), (text) => group(digits(text).replace(/^(0092|92)/, '0'), [4, 7], ' '));

const isoDate = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');
const today = new Date();
/** A CNIC is issued from the age of 18. */
const youngest = isoDate(new Date(today.getFullYear() - 18, today.getMonth(), today.getDate()));
field('dob').max = youngest;
field('cnicExpiry').min = isoDate(today);

document.querySelectorAll('[data-show]').forEach((button) => {
  button.addEventListener('click', () => {
    const input = button.previousElementSibling;
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = t(show ? 'Hide' : 'Show');
    button.setAttribute('aria-label', t(show ? 'Hide password' : 'Show password'));
  });
});

/* ---------- photos ---------- */

document.querySelectorAll('[data-upload]').forEach((box) => {
  const input = box.querySelector('input');
  const view = box.querySelector('.avatar-view, .upload-view');
  const action = box.querySelector('[data-action]');
  const empty = view.innerHTML;
  let url = null;
  input.addEventListener('change', () => {
    if (url) URL.revokeObjectURL(url);
    url = null;
    const file = input.files[0];
    if (file && file.type.startsWith('image/')) {
      url = URL.createObjectURL(file);
      const image = new Image();
      image.src = url;
      image.alt = '';
      view.replaceChildren(image);
    } else {
      view.innerHTML = empty;
    }
    action.textContent = t(url ? 'Change photo' : 'Add photo');
  });
});

/* ---------- checks ---------- */

/** Rules on top of "required". Each returns what is wrong, or nothing. */
const RULES = {
  dob: (value) => value > youngest && 'You must be at least 18 years old',
  phone: (value) => !/^03\d{9}$/.test(digits(value)) && 'Enter a mobile number like 0300 1234567',
  experience: (value) =>
    !(Number.isInteger(Number(value)) && value >= 0 && value <= 60) && 'Enter a number from 0 to 60',
  cnicNumber: (value) => digits(value).length !== 13 && 'A CNIC number has 13 digits',
  cnicExpiry: (value) => value < isoDate(today) && 'This CNIC has expired',
  email: (value) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && 'Enter a valid email address',
  username: (value) =>
    !/^[a-z0-9._]{3,}$/i.test(value) && 'Use at least 3 letters, numbers, dots or underscores',
  password: (value) => value.length < 8 && 'Use at least 8 characters',
  confirmPassword: (value) => value !== field('password').value && 'The passwords do not match',
};

function problemOf(input) {
  if (input.type === 'file') {
    const file = input.files[0];
    if (!file) return input.dataset.missing;
    return file.type.startsWith('image/') ? '' : 'Choose an image';
  }
  // A password may contain spaces, so it is the only value that is not trimmed.
  const value = input.autocomplete === 'new-password' ? input.value : input.value.trim();
  if (!value) {
    if (input.validity.badInput) return 'Enter a valid value';
    return input.tagName === 'SELECT' ? 'Choose your trade' : 'This field is required';
  }
  return RULES[input.id]?.(value) || '';
}

function showProblem(input, problem) {
  const holder = input.closest('.field, .photo-row');
  let error = holder.querySelector('.error');
  if (!error) {
    error = document.createElement('p');
    error.className = 'error';
    error.hidden = true;
    holder.append(error);
  }
  error.id ||= `${input.name || input.id}Error`;
  error.textContent = t(problem);
  error.hidden = !problem;

  const hint = holder.querySelector('.hint')?.id;
  const described = [problem && error.id, hint].filter(Boolean).join(' ');
  if (described) input.setAttribute('aria-describedby', described);
  else input.removeAttribute('aria-describedby');
  input.setAttribute('aria-invalid', String(Boolean(problem)));
  if (input.type === 'file') {
    const box = input.closest('[data-upload]');
    (box.querySelector('.avatar-view') ?? box).classList.toggle('invalid', Boolean(problem));
  }
}

const inputs = [...form.querySelectorAll('input, select, textarea')];
const check = (input) => {
  const problem = problemOf(input);
  showProblem(input, problem);
  return !problem;
};
const isMarked = (input) => input.getAttribute('aria-invalid') === 'true';

/** The line above the button, with how many fields are still wrong. */
function showSummary(count) {
  if (count === 0) summary.textContent = '';
  else if (count === 1) summary.textContent = t('Please check 1 field above.');
  else summary.textContent = t('Please check {count} fields above.').replace('{count}', count);
}
document.addEventListener('languagechange', () => {
  if (summary.textContent) showSummary(inputs.filter(isMarked).length);
});

inputs.forEach((input) => {
  // Complain only after the worker has left a filled field, and stop as soon as it is right.
  input.addEventListener('change', () => {
    if (input.value) check(input);
  });
  input.addEventListener('input', () => {
    if (isMarked(input) && !problemOf(input)) check(input);
    const confirm = field('confirmPassword');
    if (input.id === 'password' && confirm.value) check(confirm);
    if (summary.textContent) showSummary(inputs.filter(isMarked).length);
  });
});

/* ---------- submit ---------- */

/** The button is off while the form is sent, so that a second tap does not send it twice. */
const button = form.querySelector('[type="submit"]');
const buttonText = button.textContent;
function setSending(sending) {
  button.disabled = sending;
  button.textContent = t(sending ? 'Sending…' : ENGLISH[buttonText] ?? buttonText);
}

function goToFirst(wrong) {
  wrong[0].focus({ preventScroll: true });
  wrong[0].closest('.field, .photo-row').scrollIntoView({ block: 'center' });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const wrong = inputs.filter((input) => !check(input));
  showSummary(wrong.length);
  if (wrong.length > 0) return goToFirst(wrong);

  setSending(true);
  try {
    const problems = await submitRegistration(new FormData(form));
    if (problems) {
      const refused = inputs.filter(({ name }) => problems[name]);
      refused.forEach((input) => showProblem(input, problems[input.name]));
      showSummary(refused.length);
      if (Object.values(problems).includes('This is already registered')) {
        summary.textContent = t(
          'Correcting a rejected registration? Use the same password as the first time.',
        );
      }
      if (refused.length > 0) goToFirst(refused);
      return;
    }
  } catch (error) {
    summary.textContent = t(error.message);
    return;
  } finally {
    setSending(false);
  }
  form.hidden = true;
  done.hidden = false;
  window.scrollTo(0, 0);
  done.focus({ preventScroll: true });
});

/* ---------- back to the app ---------- */

/**
 * The installed app opens with `amworker://`. Expo Go needs its own address, which the app
 * adds to the link. It is only used when it points to the computer that serves this page.
 */
const returnTo = new URLSearchParams(location.search).get('returnTo');
if (returnTo && URL.canParse(returnTo)) {
  const { protocol } = new URL(returnTo);
  const host = returnTo.match(/^exp:\/\/([^/:]+)/)?.[1];
  if (protocol === 'exp:' && host === location.hostname) field('backToApp').href = returnTo;
}
