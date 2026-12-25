/** The dashboard. Everything on it comes from /admin/api/, and the server checks every decision. */

const $ = (id) => document.getElementById(id);
const REFRESH_MS = 10_000;

const STATUS = {
  pending: 'Pending review',
  approved: 'Approved',
  rejected: 'Rejected',
  suspended: 'Suspended',
};
const BOOKING_STATUS = {
  new: 'Waiting for worker',
  negotiating: 'Agreeing on a price',
  priceAgreed: 'Agreeing on a time',
  confirmed: 'Confirmed',
  departed: 'On the way',
  arrived: 'Arrived',
  inProgress: 'In progress',
  completionRequested: 'Waiting for customer',
  completed: 'Completed',
  declined: 'Declined',
  ended: 'Ended',
};
/** The colour of a booking, with the names the stylesheet already has. */
const BOOKING_TONE = { declined: 'declined', ended: 'declined', completed: 'completed', new: 'requested' };
const TITLES = { workers: 'Workers', customers: 'Customers', bookings: 'Bookings', support: 'Support' };

let data = null;
let view = 'workers';
let filter = 'pending';
const searches = { workers: '', customers: '', bookings: '', support: '' };

/* ---------- helpers ---------- */

/**
 * Builds an element. Text is always set as text and never as HTML: names, reasons and addresses
 * are typed by strangers.
 */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (name === 'class') node.className = value;
    else if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (name in node) node[name] = value;
    else node.setAttribute(name, value);
  }
  node.append(...children.flat().filter((child) => child !== null && child !== undefined));
  return node;
}

class LoggedOut extends Error {}

async function api(path, body) {
  const response = await fetch(`api/${path}`, {
    ...(body && {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  const answer = await response.json();
  if (response.status === 401 && path !== 'login') throw new LoggedOut();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}

const formatDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
const formatDay = (date) =>
  new Date(`${date}T00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const formatCnic = (cnic) => cnic.replace(/^(\d{5})(\d{7})(\d)$/, '$1-$2-$3');

const badge = (status, label, tone = status) =>
  el('span', { class: `status-badge status-${tone}` }, label);

function person({ name, photo }, detail) {
  const initials = name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('');
  return el(
    'div',
    { class: 'person-cell' },
    el(
      'span',
      { class: 'person-avatar tone-1', 'aria-hidden': 'true' },
      photo ? el('img', { src: photo, alt: '' }) : initials,
    ),
    el('span', {}, el('strong', {}, name), el('small', {}, detail)),
  );
}

let toastTimer;
function toast(message) {
  $('toast').replaceChildren(el('div', { class: 'toast' }, message));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').replaceChildren(), 3500);
}

/* ---------- lists ---------- */

const matches = (...texts) =>
  texts.join(' ').toLowerCase().includes(searches[view].trim().toLowerCase());

const table = (headings, rows, empty) =>
  rows.length === 0
    ? el('div', { class: 'table-empty' }, el('strong', {}, empty))
    : el(
        'div',
        { class: 'table-wrap' },
        el(
          'table',
          { class: 'data-table' },
          el('thead', {}, el('tr', {}, headings.map((text) => el('th', {}, text)))),
          el(
            'tbody',
            {},
            rows.map((cells) => el('tr', {}, cells.map((cell) => el('td', {}, cell)))),
          ),
        ),
      );

function workerRows() {
  return data.workers
    .filter(({ status }) => filter === 'all' || status === filter)
    .filter(({ name, trade, city, serviceArea }) => matches(name, trade, city, serviceArea))
    .map((worker) => [
      person(worker, worker.city),
      worker.trade,
      worker.serviceArea,
      formatDate(worker.submittedAt),
      badge(worker.status, STATUS[worker.status]),
      el(
        'button',
        {
          class: 'table-action',
          type: 'button',
          'aria-label': `Open ${worker.name}`,
          onclick: () => openWorker(worker.id),
        },
        worker.status === 'pending' ? 'Review' : 'View',
      ),
    ]);
}

const LISTS = {
  workers: () =>
    table(
      ['Worker', 'Trade', 'Service area', 'Sent', 'Status', ''],
      workerRows(),
      filter === 'pending' ? 'No workers are waiting for review' : 'No workers found',
    ),
  customers: () =>
    table(
      ['Customer', 'Phone', 'Address', 'Joined'],
      data.customers
        .filter(({ name, email, phone, address }) => matches(name, email, phone, address))
        .map((customer) => [
          person(customer, customer.email),
          customer.phone,
          customer.address,
          formatDate(customer.joinedAt),
        ]),
      'No customers found',
    ),
  bookings: () =>
    table(
      ['Booking', 'Customer', 'Service', 'Time', 'Price', 'Status'],
      data.bookings
        .filter((item) => matches(item.jobNumber, item.customer, item.category, item.description))
        .map((item) => [
          item.jobNumber,
          person({ name: item.customer }, item.location),
          `${item.category}: ${item.description}`,
          item.type === 'urgent' ? 'Urgent' : `${item.slot.day}, ${item.slot.from}–${item.slot.to}`,
          item.pricePkr ? `PKR ${item.pricePkr.toLocaleString('en')}` : '–',
          badge(item.status, BOOKING_STATUS[item.status], BOOKING_TONE[item.status] ?? 'accepted'),
        ]),
      'No bookings yet',
    ),
  support: () =>
    table(
      ['From', 'About', 'Sent', 'Status', ''],
      data.support
        .filter((query) => matches(query.name, query.category, query.details, query.referenceId))
        .map((query) => [
          person(query, query.role === 'worker' ? 'Worker' : 'Customer'),
          `${query.category}: ${query.details}`,
          formatDate(query.submittedAt),
          waitsForAdmin(query)
            ? badge('requested', query.status === 'submitted' ? 'New' : 'Waiting for an answer')
            : badge('accepted', 'Answered'),
          el(
            'button',
            {
              class: 'table-action',
              type: 'button',
              'aria-label': `Open the query of ${query.name}`,
              onclick: () => openQuery(query.id),
            },
            'Open',
          ),
        ]),
      'No support queries',
    ),
};

/** Admin has to accept the query, or the last message is not from an admin. */
const waitsForAdmin = ({ status, messages }) =>
  status === 'submitted' || messages.at(-1).from !== 'admin';

function filters() {
  const count = (status) => data.workers.filter((worker) => worker.status === status).length;
  const items = [...Object.keys(STATUS).map((key) => [key, `${STATUS[key]} (${count(key)})`])];
  return el(
    'div',
    { class: 'filter-group', role: 'group', 'aria-label': 'Status' },
    [...items, ['all', 'All']].map(([key, label]) =>
      el(
        'button',
        {
          class: `filter-chip ${filter === key ? 'is-selected' : ''}`,
          type: 'button',
          'aria-pressed': String(filter === key),
          onclick: () => {
            filter = key;
            render();
          },
        },
        label,
      ),
    ),
  );
}

/** Only the list is drawn again while someone types in the search field. */
function renderList() {
  $('list').replaceChildren(LISTS[view]());
}

function render() {
  $('breadcrumb').textContent = TITLES[view];
  $('admin-name').textContent = data.admin;
  $('pending-count').textContent = data.workers.filter(({ status }) => status === 'pending').length;
  $('support-count').textContent = data.support.filter(waitsForAdmin).length;
  document.querySelectorAll('.nav-button').forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  $('main').replaceChildren(
    el('div', { class: 'page-heading' }, el('h1', {}, TITLES[view])),
    el(
      'section',
      { class: 'panel' },
      el(
        'div',
        { class: 'panel-toolbar' },
        el(
          'div',
          { class: 'toolbar' },
          el('input', {
            class: 'search-input',
            type: 'search',
            value: searches[view],
            placeholder: 'Search',
            'aria-label': `Search ${TITLES[view].toLowerCase()}`,
            oninput: ({ target }) => {
              searches[view] = target.value;
              renderList();
            },
          }),
          view === 'workers' ? filters() : null,
        ),
      ),
      el('div', { id: 'list' }),
    ),
  );
  renderList();
}

/* ---------- one worker ---------- */

const detail = (label, value, wide = false) =>
  el(
    'div',
    { class: `detail-item ${wide ? 'wide' : ''}` },
    el('span', { class: 'detail-label' }, label),
    el('span', { class: 'detail-value' }, value),
  );

const documentPhoto = (label, src) =>
  el(
    'figure',
    { class: 'document' },
    src
      ? el('a', { href: src, target: '_blank', rel: 'noopener' }, el('img', { src, alt: label }))
      : el('div', { class: 'document-empty' }, 'No photo'),
    el('figcaption', {}, label),
  );

/** What an admin can do, by status. The server has the same list. */
const ACTIONS = {
  pending: [
    ['rejected', 'Reject'],
    ['approved', 'Approve worker'],
  ],
  approved: [['suspended', 'Suspend']],
  suspended: [['approved', 'Let back in']],
  rejected: [['approved', 'Approve worker']],
};
const DONE = { approved: 'can use the app now.', rejected: 'was rejected.', suspended: 'is suspended.' };

const closeDialog = () => $('dialog-root').querySelector('dialog')?.close();

async function openWorker(id) {
  let worker;
  try {
    worker = await api(`workers/${id}`);
  } catch (error) {
    return fail(error);
  }
  const actions = ACTIONS[worker.status];
  const needsReason = actions.some(([status]) => status !== 'approved');
  const reason = el('textarea', { class: 'form-textarea', id: 'reason', maxLength: 500 });
  const problem = el('p', { class: 'form-error', role: 'alert' });

  const checks =
    worker.status === 'pending'
      ? [
          'The name, number and face match the CNIC.',
          'The trade and experience are believable.',
        ].map((text) => {
          const box = el('input', { type: 'checkbox', onchange: () => update() });
          return { box, row: el('label', { class: 'check-row' }, box, ` ${text}`) };
        })
      : [];
  const buttons = actions.map(([status, label]) =>
    el(
      'button',
      {
        class: `button ${status === 'approved' ? 'button-primary' : 'button-danger'}`,
        type: 'button',
        'data-status': status,
        onclick: () => decide(status),
      },
      label,
    ),
  );
  const update = (busy = false) => {
    const checked = checks.every(({ box }) => box.checked);
    for (const button of buttons) {
      button.disabled = busy || (button.dataset.status === 'approved' && !checked);
    }
  };
  const decide = async (status) => {
    problem.textContent = '';
    if (status !== 'approved' && !reason.value.trim()) {
      problem.textContent = 'Write a reason. The worker reads it in the app.';
      reason.focus();
      return;
    }
    update(true);
    try {
      await api(`workers/${id}/decision`, {
        status,
        reason: status === 'approved' ? '' : reason.value,
        submittedAt: worker.submittedAt,
      });
      closeDialog();
      toast(`${worker.name} ${DONE[status]}`);
      await refresh();
    } catch (error) {
      if (error instanceof LoggedOut) return fail(error);
      problem.textContent = error.message;
      update();
    }
  };
  update();

  const dialog = el(
    'dialog',
    { class: 'modal', 'aria-label': worker.name, onclose: () => $('dialog-root').replaceChildren() },
    el(
      'div',
      { class: 'modal-header' },
      el(
        'div',
        {},
        el('h2', {}, worker.name),
        el('p', {}, `${worker.trade} · ${worker.city} `, badge(worker.status, STATUS[worker.status])),
      ),
      el(
        'button',
        { class: 'modal-close', type: 'button', 'aria-label': 'Close', onclick: closeDialog },
        '×',
      ),
    ),
    el(
      'div',
      { class: 'modal-body' },
      worker.reason ? el('p', { class: 'privacy-note' }, `Reason: ${worker.reason}`) : null,
      el(
        'div',
        { class: 'documents' },
        documentPhoto('Profile photo', worker.photo),
        documentPhoto('CNIC front', worker.cnicFront),
        documentPhoto('CNIC back', worker.cnicBack),
      ),
      el(
        'div',
        { class: 'detail-grid' },
        detail('CNIC number', formatCnic(worker.cnicNumber)),
        detail('CNIC expires', formatDay(worker.cnicExpiry)),
        detail('Date of birth', formatDay(worker.dateOfBirth)),
        detail('Phone', worker.phone),
        detail('Email', worker.email),
        detail('Username', worker.username),
        detail('Experience', `${worker.yearsExperience} years`),
        detail('Service area', worker.serviceArea),
        detail('Specialty', worker.specialty, true),
        detail('Tools', worker.tools, true),
        detail('Home address', worker.address, true),
      ),
      worker.decisions.length > 0
        ? el(
            'ul',
            { class: 'history' },
            worker.decisions.map(({ status, reason: why, decidedAt, admin }) =>
              el(
                'li',
                {},
                `${STATUS[status]} by ${admin ?? 'a former admin'}, ${formatDate(decidedAt)}${why ? `: ${why}` : ''}`,
              ),
            ),
          )
        : null,
      checks.length > 0
        ? el('div', { class: 'check-list' }, checks.map(({ row }) => row))
        : null,
      needsReason
        ? [
            el(
              'label',
              { class: 'form-label', htmlFor: 'reason' },
              worker.status === 'pending' ? 'Reason, when you reject' : 'Reason',
            ),
            reason,
          ]
        : null,
      problem,
    ),
    el('div', { class: 'modal-footer' }, buttons),
  );
  $('dialog-root').replaceChildren(dialog);
  dialog.showModal();
}

/* ---------- one support query ---------- */

/** Draws the messages of the open query again when new ones arrive. */
let updateQuery = null;

function openQuery(id) {
  const find = () => data.support.find((query) => query.id === id);
  const { name, category, details, referenceId } = find();
  const chat = el('div', { class: 'support-chat', role: 'log' });
  const problem = el('p', { class: 'form-error', role: 'alert' });
  const reply = el('textarea', { class: 'form-textarea', 'aria-label': 'Reply', maxLength: 2000 });
  const button = el('button', { class: 'button button-primary', type: 'button' });

  updateQuery = () => {
    const { status, messages } = find();
    const accepted = status === 'accepted';
    chat.replaceChildren(
      ...messages.map(({ from, text, image, greeting, sentAt }) =>
        el(
          'div',
          { class: `support-message ${from === 'admin' ? 'is-admin' : ''}` },
          image
            ? el('a', { href: image.path, target: '_blank', rel: 'noopener' },
                el('img', { src: image.path, alt: 'Photo' }))
            : null,
          el('p', {}, greeting ? 'You accepted this query. The app shows a greeting.' : text),
          el('small', {}, formatDate(sentAt)),
        ),
      ),
    );
    chat.scrollTop = chat.scrollHeight;
    reply.hidden = !accepted;
    button.textContent = accepted ? 'Send' : 'Accept and open the chat';
  };
  button.addEventListener('click', async () => {
    const accepted = find().status === 'accepted';
    if (accepted && !reply.value.trim()) return reply.focus();
    problem.textContent = '';
    button.disabled = true;
    try {
      await api(
        `support/${encodeURIComponent(id)}`,
        accepted ? { type: 'reply', text: reply.value } : { type: 'accept' },
      );
      reply.value = '';
      await refresh();
    } catch (error) {
      if (error instanceof LoggedOut) return fail(error);
      problem.textContent = error.message;
    } finally {
      button.disabled = false;
    }
  });

  const dialog = el(
    'dialog',
    {
      class: 'modal',
      'aria-label': `Support query of ${name}`,
      onclose: () => {
        updateQuery = null;
        $('dialog-root').replaceChildren();
      },
    },
    el(
      'div',
      { class: 'modal-header' },
      el('div', {}, el('h2', {}, name), el('p', {}, `${category} · ${referenceId}`)),
      el(
        'button',
        { class: 'modal-close', type: 'button', 'aria-label': 'Close', onclick: closeDialog },
        '×',
      ),
    ),
    el('div', { class: 'modal-body' }, el('p', {}, details), chat, reply, problem),
    el('div', { class: 'modal-footer' }, button),
  );
  $('dialog-root').replaceChildren(dialog);
  dialog.showModal();
  updateQuery();
}

/* ---------- start ---------- */

function fail(error) {
  if (error instanceof LoggedOut) {
    closeDialog();
    data = null;
    $('dashboard').hidden = true;
    $('login').hidden = false;
    $('email').focus();
    return;
  }
  $('offline').textContent = 'Not connected to the server';
}

async function refresh() {
  try {
    const next = await api('overview');
    const changed = JSON.stringify(next) !== JSON.stringify(data);
    data = next;
    $('offline').textContent = '';
    $('login').hidden = true;
    $('dashboard').hidden = false;
    // Typing in the search field is not interrupted.
    if (!changed) return;
    updateQuery?.();
    if (document.activeElement?.type === 'search') renderList();
    else render();
  } catch (error) {
    fail(error);
  }
}

$('login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  $('login-error').textContent = '';
  try {
    await api('login', { email: form.email.value, password: form.password.value });
    form.reset();
    await refresh();
  } catch (error) {
    $('login-error').textContent =
      error instanceof TypeError ? 'Not connected to the server' : error.message;
  }
});
$('logout').addEventListener('click', async () => {
  await api('logout', {}).catch(() => {});
  fail(new LoggedOut());
});
document.querySelectorAll('.nav-button').forEach((button) =>
  button.addEventListener('click', () => {
    view = button.dataset.view;
    $('sidebar').classList.remove('is-open');
    $('mobile-menu').setAttribute('aria-expanded', 'false');
    render();
  }),
);
$('mobile-menu').addEventListener('click', ({ currentTarget }) => {
  const open = $('sidebar').classList.toggle('is-open');
  currentTarget.setAttribute('aria-expanded', String(open));
});

await refresh();
setInterval(() => {
  if (data) refresh();
}, REFRESH_MS);
