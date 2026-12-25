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

/** 03001234567 and +92 300 1234567 become 0300 1234567. */
function formatPhone(text) {
  const number = digits(text)
    .replace(/^(0092|92)/, '0')
    .slice(0, 11);
  return number.length > 4 ? `${number.slice(0, 4)} ${number.slice(4)}` : number;
}

field('phone').addEventListener('input', ({ target }) => {
  // Digits before the cursor, so editing in the middle does not move it to the end.
  const before = digits(target.value.slice(0, target.selectionStart)).length;
  target.value = formatPhone(target.value);
  let position = 0;
  for (let seen = 0; seen < before && position < target.value.length; position += 1) {
    if (/\d/.test(target.value[position])) seen += 1;
  }
  target.setSelectionRange(position, position);
});

document.querySelector('[data-show]').addEventListener('click', ({ target }) => {
  const input = field('password');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  target.textContent = t(show ? 'Hide' : 'Show');
  target.setAttribute('aria-label', t(show ? 'Hide password' : 'Show password'));
});

/* ---------- photo ---------- */

document.querySelectorAll('[data-upload]').forEach((box) => {
  const input = box.querySelector('input');
  const view = box.querySelector('.avatar-view');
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
  phone: (value) => !/^03\d{9}$/.test(digits(value)) && 'Enter a mobile number like 0300 1234567',
  email: (value) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && 'Enter a valid email address',
  password: (value) => value.length < 8 && 'This password is too short',
};

function problemOf(input) {
  // The photo is optional, but when there is one it has to be an image.
  if (input.type === 'file') {
    const file = input.files[0];
    return file && !file.type.startsWith('image/') ? 'Choose an image' : '';
  }
  // A password may contain spaces, so it is the only value that is not trimmed.
  const value = input.id === 'password' ? input.value : input.value.trim();
  if (!value) return 'This field is required';
  return RULES[input.id]?.(value) || '';
}

/** Shows what is wrong with a field, or clears it when `problem` is empty. */
function showProblem(input, problem) {
  const holder = input.closest('.field, .photo-row');
  let error = holder.querySelector('.error');
  if (!error) {
    error = document.createElement('p');
    error.className = 'error';
    error.id = `${input.id}Error`;
    holder.append(error);
  }
  error.textContent = t(problem);
  error.hidden = !problem;

  const described = [problem && error.id, holder.querySelector('.hint')?.id].filter(Boolean);
  if (described.length > 0) input.setAttribute('aria-describedby', described.join(' '));
  else input.removeAttribute('aria-describedby');
  input.setAttribute('aria-invalid', String(Boolean(problem)));
  input
    .closest('[data-upload]')
    ?.querySelector('.avatar-view')
    .classList.toggle('invalid', Boolean(problem));
}

/** Checks a field and shows the result. Returns whether the field is right. */
function check(input) {
  const problem = problemOf(input);
  showProblem(input, problem);
  return !problem;
}

const inputs = [...form.querySelectorAll('input')];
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
  // Complain only after the customer has left a filled field, and stop as soon as it is right.
  input.addEventListener('change', () => {
    if (input.value || input.type === 'file') check(input);
    if (summary.textContent) showSummary(inputs.filter(isMarked).length);
  });
  input.addEventListener('input', () => {
    if (isMarked(input) && !problemOf(input)) check(input);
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
 * The installed app opens with `amcustomer://`. Expo Go needs its own address, which the app
 * adds to the link. It is only used when it points to the computer that serves this page.
 */
const returnTo = new URLSearchParams(location.search).get('returnTo');
if (returnTo && URL.canParse(returnTo)) {
  const { protocol } = new URL(returnTo);
  const host = returnTo.match(/^exp:\/\/([^/:]+)/)?.[1];
  if (protocol === 'exp:' && host === location.hostname) field('backToApp').href = returnTo;
}
