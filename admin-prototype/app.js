const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"></rect><rect x="14" y="3" width="7" height="7" rx="1.4"></rect><rect x="3" y="14" width="7" height="7" rx="1.4"></rect><rect x="14" y="14" width="7" height="7" rx="1.4"></rect>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18M8 14h3M8 17h7"></path>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>',
  flag: '<path d="M5 21V5"></path><path d="M5 5c5-3 9 3 14 0v10c-5 3-9-3-14 0"></path>',
  chart: '<path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-5 5"></path>',
  search: '<circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"></path>',
  check: '<path d="m5 12 4 4L19 6"></path>',
  clock: '<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>',
  alert: '<path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z"></path><path d="M12 9v4m0 4h.01"></path>',
  wrench: '<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4l-3 3-3-3 3-3Z"></path>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><path d="m7 10 5 5 5-5M12 15V3"></path>',
  plus: '<path d="M12 5v14M5 12h14"></path>'
};

function icon(name, className) {
  return '<svg class="' + (className || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (iconPaths[name] || '') + '</svg>';
}

document.querySelectorAll('[data-icon]').forEach(function (node) {
  node.innerHTML = icon(node.dataset.icon);
});

const initialWorkers = [
  { id: 'W-104', name: 'Usman Tariq', initials: 'UT', trade: 'Electrician', area: 'Shadbagh', status: 'pending', cnic: '35202-1234567-1', phone: '+92 300 ••• 4812', skills: 'Wiring, switchboards, ceiling fans', experience: '6 years', joined: 'Today', jobs: 0, rating: '—' },
  { id: 'W-103', name: 'Naveed Iqbal', initials: 'NI', trade: 'Plumber', area: 'Baghbanpura', status: 'approved', cnic: '35202-7654321-8', phone: '+92 321 ••• 1094', skills: 'Leak repair, taps, water motors', experience: '9 years', joined: 'Dec 6, 2026', jobs: 19, rating: '4.8' },
  { id: 'W-102', name: 'Salman Raza', initials: 'SR', trade: 'AC Technician', area: 'Mughalpura', status: 'pending', cnic: '35202-2345678-4', phone: '+92 333 ••• 7530', skills: 'AC installation, service, gas refill', experience: '5 years', joined: '2 days ago', jobs: 0, rating: '—' },
  { id: 'W-100', name: 'Faizan Zafar', initials: 'FZ', trade: 'General Technician', area: 'Baghbanpura', status: 'pending', cnic: '35202-1122334-5', phone: '+92 302 ••• 4196', skills: 'Home maintenance, minor repairs', experience: '7 years', joined: '3 days ago', jobs: 0, rating: '—' },
  { id: 'W-101', name: 'Bilal Ahmed', initials: 'BA', trade: 'Carpenter', area: 'Shadbagh', status: 'approved', cnic: '35202-9876543-2', phone: '+92 312 ••• 2021', skills: 'Doors, cabinets, furniture repair', experience: '11 years', joined: 'Dec 8, 2026', jobs: 19, rating: '4.8' },
  { id: 'W-099', name: 'Rashid Mehmood', initials: 'RM', trade: 'Painter', area: 'Baghbanpura', status: 'approved', cnic: '35202-4567890-3', phone: '+92 345 ••• 6388', skills: 'Interior paint, touch-ups', experience: '8 years', joined: 'Dec 4, 2026', jobs: 14, rating: '4.6' },
  { id: 'W-098', name: 'Asad Mahmood', initials: 'AM', trade: 'Electrician', area: 'Mughalpura', status: 'approved', cnic: '35202-5544332-6', phone: '+92 321 ••• 5572', skills: 'Fans, breakers, home wiring', experience: '10 years', joined: 'Dec 2, 2026', jobs: 23, rating: '4.7' },
  { id: 'W-096', name: 'Adeel Hussain', initials: 'AH', trade: 'Motor Mechanic', area: 'Mughalpura', status: 'rejected', cnic: '35202-3456789-7', phone: '+92 301 ••• 8390', skills: 'Motor repair, pumps', experience: '4 years', joined: 'Nov 29, 2026', jobs: 0, rating: '—' }
];

const initialBookings = [
  { id: 'AM-1041', customer: 'Amina Shah', initials: 'AS', worker: 'Naveed Iqbal', trade: 'Plumber', area: 'Baghbanpura', status: 'accepted', time: 'Today, 10:32 AM', description: 'Kitchen sink pipe is leaking underneath the cabinet.', estimate: 'Rs. 800 – 1,200' },
  { id: 'AM-1040', customer: 'Hassan Ali', initials: 'HA', worker: 'Bilal Ahmed', trade: 'Carpenter', area: 'Shadbagh', status: 'requested', time: 'Today, 10:18 AM', description: 'Bedroom door does not close properly; the frame may need adjustment.', estimate: 'Rs. 1,000 – 1,500' },
  { id: 'AM-1039', customer: 'Sana Javed', initials: 'SJ', worker: 'Asad Mahmood', trade: 'Electrician', area: 'Mughalpura', status: 'completed', time: 'Today, 9:45 AM', description: 'Ceiling fan is making a noise and slowing down.', estimate: 'Rs. 700 – 1,100' },
  { id: 'AM-1038', customer: 'Imran Qureshi', initials: 'IQ', worker: 'Rashid Mehmood', trade: 'Painter', area: 'Baghbanpura', status: 'declined', time: 'Yesterday, 4:26 PM', description: 'Touch-up paint needed in one room after a small repair.', estimate: 'Rs. 1,200 – 1,800' },
  { id: 'AM-1037', customer: 'Farah Malik', initials: 'FM', worker: 'Naveed Iqbal', trade: 'Plumber', area: 'Shadbagh', status: 'completed', time: 'Yesterday, 2:06 PM', description: 'Washroom tap is dripping and needs a washer replacement.', estimate: 'Rs. 500 – 900' },
  { id: 'AM-1036', customer: 'Zubair Khan', initials: 'ZK', worker: 'Bilal Ahmed', trade: 'Carpenter', area: 'Mughalpura', status: 'accepted', time: 'Dec 11, 2026, 11:20 AM', description: 'Cupboard hinge has come loose and the door is misaligned.', estimate: 'Rs. 600 – 1,000' }
];

const initialComplaints = [
  { id: 'C-028', booking: 'AM-1034', customer: 'Rabia Noor', worker: 'Naveed Iqbal', trade: 'Plumber', area: 'Baghbanpura', date: 'Today, 8:54 AM', status: 'open', text: 'The leak returned the morning after the repair. I would like the work to be reviewed.', outcome: '', note: '' },
  { id: 'C-027', booking: 'AM-1030', customer: 'Kamran Shah', worker: 'Bilal Ahmed', trade: 'Carpenter', area: 'Shadbagh', date: 'Yesterday, 1:17 PM', status: 'open', text: 'The cupboard door still does not align after the adjustment.', outcome: '', note: '' },
  { id: 'C-024', booking: 'AM-1016', customer: 'Hira Aslam', worker: 'Rashid Mehmood', trade: 'Painter', area: 'Mughalpura', date: 'Dec 9, 2026', status: 'resolved', text: 'The paint shade on one wall does not match the agreed color.', outcome: 'upheld', note: 'Worker returned and completed the touch-up.' }
];

let workers = JSON.parse(JSON.stringify(initialWorkers));
let bookings = JSON.parse(JSON.stringify(initialBookings));
let complaints = JSON.parse(JSON.stringify(initialComplaints));
let currentView = 'overview';
let bookingFilter = 'all';
let workerFilter = 'pending';
let complaintFilter = 'open';
let searchValues = { bookings: '', workers: '', complaints: '' };
let toastTimer;

const viewNames = { overview: 'Overview', bookings: 'Bookings', workers: 'Workers', complaints: 'Complaints', reports: 'Reports' };
const main = document.getElementById('main-content');
const modalRoot = document.getElementById('modal-root');

function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
  });
}

function statusLabel(status) {
  const labels = { pending: 'Pending review', approved: 'Verified', rejected: 'Not approved', requested: 'Awaiting response', accepted: 'Accepted', declined: 'Declined', completed: 'Completed', open: 'Open', resolved: 'Resolved' };
  return labels[status] || status;
}

function statusClass(status) {
  return 'status-' + status;
}

function badge(status) {
  return '<span class="status-badge ' + statusClass(status) + '">' + escapeHtml(statusLabel(status)) + '</span>';
}

function avatar(initials, tone) {
  return '<span class="person-avatar tone-' + (tone || 1) + '" aria-hidden="true">' + escapeHtml(initials) + '</span>';
}

function metricCard(label, value, foot, iconName) {
  return '<article class="metric-card"><div class="metric-top"><span class="metric-label">' + label + '</span><span class="metric-icon">' + icon(iconName) + '</span></div><div class="metric-value">' + value + '</div><div class="metric-foot">' + foot + '</div></article>';
}

function heading(eyebrow, title, description, actions) {
  return '<div class="page-heading"><div><div class="eyebrow">' + eyebrow + '</div><h1>' + title + '</h1><p>' + description + '</p></div>' + (actions ? '<div class="heading-actions">' + actions + '</div>' : '') + '</div>';
}

function sectionPanel(title, subtitle, body, action) {
  return '<section class="panel"><div class="panel-header"><div><h2>' + title + '</h2>' + (subtitle ? '<p>' + subtitle + '</p>' : '') + '</div>' + (action || '') + '</div><div class="panel-body">' + body + '</div></section>';
}

function personCell(name, initials, detail, tone) {
  return '<div class="person-cell">' + avatar(initials, tone) + '<span><strong>' + escapeHtml(name) + '</strong><small>' + escapeHtml(detail) + '</small></span></div>';
}

function bookingRow(booking, index, showAction) {
  return '<tr><td><strong>' + escapeHtml(booking.id) + '</strong></td><td>' + personCell(booking.customer, booking.initials, booking.time, index % 4 + 1) + '</td><td>' + escapeHtml(booking.trade) + '</td><td>' + escapeHtml(booking.area) + '</td><td>' + badge(booking.status) + '</td><td>' + (showAction ? '<button class="table-action" type="button" data-booking-detail="' + escapeHtml(booking.id) + '">Details</button>' : escapeHtml(booking.worker)) + '</td></tr>';
}

function workerRow(worker, index) {
  const action = worker.status === 'pending'
    ? '<button class="table-action" type="button" data-worker-review="' + escapeHtml(worker.id) + '">Review</button>'
    : '<button class="table-action" type="button" data-worker-review="' + escapeHtml(worker.id) + '">View</button>';
  return '<tr><td>' + personCell(worker.name, worker.initials, worker.id, index % 4 + 1) + '</td><td>' + escapeHtml(worker.trade) + '</td><td>' + escapeHtml(worker.area) + '</td><td>' + escapeHtml(worker.joined) + '</td><td>' + badge(worker.status) + '</td><td>' + action + '</td></tr>';
}

function filterBar(type, items, selected) {
  return '<div class="filter-group" role="group" aria-label="' + type + ' filters">' + items.map(function (item) {
    return '<button class="filter-chip ' + (selected === item[0] ? 'is-selected' : '') + '" type="button" data-filter-type="' + type + '" data-filter="' + item[0] + '" aria-pressed="' + (selected === item[0]) + '">' + item[1] + '</button>';
  }).join('') + '</div>';
}

function searchBox(key, placeholder) {
  return '<label class="search-wrap">' + icon('search') + '<input class="search-input" id="data-search" data-search-key="' + key + '" type="search" value="' + escapeHtml(searchValues[key]) + '" placeholder="' + placeholder + '" aria-label="' + placeholder + '"></label>';
}

function emptyState(title, description) {
  return '<div class="table-empty"><strong>' + title + '</strong><p>' + description + '</p></div>';
}

function renderOverview() {
  const pendingWorkers = workers.filter(function (worker) { return worker.status === 'pending'; });
  const openComplaints = complaints.filter(function (complaint) { return complaint.status === 'open'; });
  const activeBookings = bookings.filter(function (booking) { return booking.status === 'requested' || booking.status === 'accepted'; });
  const completed = bookings.filter(function (booking) { return booking.status === 'completed'; }).length;
  const recentWorkers = pendingWorkers.slice(0, 3);
  const recentBookings = bookings.slice(0, 4);
  const demand = [
    ['Plumbing', 28, 78],
    ['Electrical', 22, 61],
    ['AC service', 17, 49],
    ['Carpentry', 13, 36]
  ];
  const demandHtml = demand.map(function (item) {
    return '<div class="demand-row"><span>' + item[0] + '</span><div class="demand-track"><div class="demand-fill" style="width:' + item[2] + '%"></div></div><span class="demand-count">' + item[1] + '</span></div>';
  }).join('');
  const workerRows = recentWorkers.map(function (worker, index) {
    return '<tr><td>' + personCell(worker.name, worker.initials, worker.id, index + 1) + '</td><td>' + escapeHtml(worker.trade) + '</td><td>' + escapeHtml(worker.area) + '</td><td>' + badge(worker.status) + '</td><td><button class="table-action" type="button" data-worker-review="' + escapeHtml(worker.id) + '">Review</button></td></tr>';
  }).join('');
  const bookingRows = recentBookings.map(function (booking, index) { return bookingRow(booking, index, true); }).join('');

  return heading('Operations', 'Platform overview', 'Here is what needs attention across your Lahore service areas.', '')
    + '<section class="metric-grid" aria-label="Platform summary">'
    + metricCard('Active bookings', activeBookings.length, '<span class="neutral">Requests and accepted jobs</span>', 'calendar')
    + metricCard('Workers to verify', pendingWorkers.length, '<strong>Needs review</strong> · keep search trusted', 'users')
    + metricCard('Open complaints', openComplaints.length, '<strong>Needs review</strong> · customer follow-up', 'flag')
    + metricCard('Completed jobs', completed, '<span class="neutral">In the sample bookings</span>', 'check')
    + '</section>'
    + '<div class="content-grid">'
    + '<section class="panel"><div class="panel-header"><div><h2>Service demand</h2><p>Recent requests by service category</p></div><button class="text-button" type="button" data-view="reports">View report <span aria-hidden="true">→</span></button></div><div class="panel-body"><div class="demand-list">' + demandHtml + '</div><p class="demand-note">Sample activity across selected Lahore areas · demo data</p></div></section>'
    + '<section class="panel"><div class="panel-header"><div><h2>Needs your attention</h2><p>Review these items to keep things moving</p></div></div><div class="panel-body"><div class="attention-list">'
    + '<button class="attention-item" type="button" data-view="workers"><span class="attention-icon">' + icon('users') + '</span><span class="attention-copy"><strong>' + pendingWorkers.length + ' worker applications</strong><small>Check identity and trade details</small></span><span class="attention-arrow" aria-hidden="true">›</span></button>'
    + '<button class="attention-item" type="button" data-view="complaints"><span class="attention-icon red">' + icon('alert') + '</span><span class="attention-copy"><strong>' + openComplaints.length + ' open complaints</strong><small>Record an outcome after review</small></span><span class="attention-arrow" aria-hidden="true">›</span></button>'
    + '<button class="attention-item" type="button" data-view="bookings"><span class="attention-icon green">' + icon('calendar') + '</span><span class="attention-copy"><strong>' + activeBookings.length + ' active bookings</strong><small>Review current request status</small></span><span class="attention-arrow" aria-hidden="true">›</span></button>'
    + '</div></div></section>'
    + '</div>'
    + '<section class="panel compact-panel"><div class="panel-header"><div><h2>Worker applications</h2><p>Latest profiles waiting for verification</p></div><button class="text-button" type="button" data-view="workers">All workers <span aria-hidden="true">→</span></button></div>'
    + (workerRows ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Worker</th><th>Trade</th><th>Area</th><th>Status</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>' + workerRows + '</tbody></table></div>' : emptyState('All caught up', 'There are no worker applications waiting for review.'))
    + '</section>'
    + '<section class="panel compact-panel"><div class="panel-header"><div><h2>Recent bookings</h2><p>Latest customer requests and job updates</p></div><button class="text-button" type="button" data-view="bookings">All bookings <span aria-hidden="true">→</span></button></div>'
    + '<div class="table-wrap"><table class="data-table"><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Area</th><th>Status</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>' + bookingRows + '</tbody></table></div></section>';
}

function renderBookings() {
  const search = searchValues.bookings.trim().toLowerCase();
  const filtered = bookings.filter(function (booking) {
    const matchesStatus = bookingFilter === 'all' || booking.status === bookingFilter;
    const haystack = [booking.id, booking.customer, booking.worker, booking.trade, booking.area, booking.status].join(' ').toLowerCase();
    return matchesStatus && haystack.includes(search);
  });
  const filterItems = [['all', 'All'], ['requested', 'Awaiting response'], ['accepted', 'Accepted'], ['completed', 'Completed'], ['declined', 'Declined']];
  const rows = filtered.map(function (booking, index) { return bookingRow(booking, index, true); }).join('');
  return heading('Marketplace', 'Bookings', 'Review customer requests and current job progress.', '')
    + '<section class="panel"><div class="panel-toolbar"><div class="toolbar">' + searchBox('bookings', 'Search bookings, customers, or workers') + filterBar('bookings', filterItems, bookingFilter) + '</div></div>'
    + (rows ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Booking</th><th>Customer</th><th>Service</th><th>Area</th><th>Status</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>' + rows + '</tbody></table></div><div class="table-footer"><span>Showing <strong>' + filtered.length + '</strong> of <strong>' + bookings.length + '</strong> demo bookings</span><span>Statuses follow the project SRS</span></div>' : emptyState('No bookings found', 'Try another search or status filter.'))
    + '</section><div class="info-note"><span aria-hidden="true">ⓘ</span><span><strong>Admin view:</strong> booking changes are handled by the customer and worker in the current requirements. This page is for visibility and support.</span></div>';
}

function renderWorkers() {
  const search = searchValues.workers.trim().toLowerCase();
  const filtered = workers.filter(function (worker) {
    const matchesStatus = workerFilter === 'all' || worker.status === workerFilter;
    const haystack = [worker.id, worker.name, worker.trade, worker.area, worker.status].join(' ').toLowerCase();
    return matchesStatus && haystack.includes(search);
  });
  const counts = {
    pending: workers.filter(function (worker) { return worker.status === 'pending'; }).length,
    approved: workers.filter(function (worker) { return worker.status === 'approved'; }).length,
    rejected: workers.filter(function (worker) { return worker.status === 'rejected'; }).length
  };
  const filterItems = [['pending', 'Pending (' + counts.pending + ')'], ['approved', 'Verified (' + counts.approved + ')'], ['rejected', 'Not approved (' + counts.rejected + ')'], ['all', 'All workers']];
  const rows = filtered.map(workerRow).join('');
  return heading('People', 'Workers', 'Review registrations and manage verification status.', '<button class="button" type="button" data-reset-demo>Reset demo</button>')
    + '<section class="panel"><div class="panel-toolbar"><div class="toolbar">' + searchBox('workers', 'Search by worker, trade, or area') + filterBar('workers', filterItems, workerFilter) + '</div></div>'
    + (rows ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Worker</th><th>Trade</th><th>Area</th><th>Joined</th><th>Status</th><th><span class="sr-only">Action</span></th></tr></thead><tbody>' + rows + '</tbody></table></div><div class="table-footer"><span>Showing <strong>' + filtered.length + '</strong> of <strong>' + workers.length + '</strong> demo workers</span><span>CNIC is shown masked in this prototype</span></div>' : emptyState('No workers found', 'Try another search or status filter.'))
    + '</section><div class="info-note"><span aria-hidden="true">ⓘ</span><span><strong>Verification:</strong> approve a worker only after checking their CNIC and trade details. Customer-facing screens should never expose a worker’s CNIC.</span></div>';
}

function complaintCard(complaint) {
  const outcome = complaint.outcome === 'upheld' ? 'Upheld' : (complaint.outcome === 'not-upheld' ? 'Not upheld' : '');
  return '<article class="complaint-card"><div class="complaint-main"><span class="complaint-mark">' + icon('flag') + '</span><div class="complaint-copy"><div class="complaint-title"><strong>' + escapeHtml(complaint.id) + ' · ' + escapeHtml(complaint.trade) + '</strong>' + badge(complaint.status) + '</div><p>' + escapeHtml(complaint.text) + '</p><div class="complaint-meta"><span>' + escapeHtml(complaint.customer) + ' → ' + escapeHtml(complaint.worker) + '</span><span>' + escapeHtml(complaint.booking) + '</span><span>' + escapeHtml(complaint.area) + '</span><span>' + escapeHtml(complaint.date) + '</span></div></div></div><div class="complaint-actions">' + (complaint.status === 'open' ? '<button class="button button-primary button-sm" type="button" data-complaint-review="' + escapeHtml(complaint.id) + '">Review complaint</button>' : '<span class="resolved-note">' + escapeHtml(outcome) + '<br>Decision recorded</span>') + '</div></article>';
}

function renderComplaints() {
  const search = searchValues.complaints.trim().toLowerCase();
  const filtered = complaints.filter(function (complaint) {
    const matchesStatus = complaintFilter === 'all' || complaint.status === complaintFilter;
    const haystack = [complaint.id, complaint.booking, complaint.customer, complaint.worker, complaint.trade, complaint.area, complaint.text].join(' ').toLowerCase();
    return matchesStatus && haystack.includes(search);
  });
  const filterItems = [['open', 'Open (' + complaints.filter(function (c) { return c.status === 'open'; }).length + ')'], ['resolved', 'Resolved'], ['all', 'All']];
  return heading('Trust & support', 'Complaints', 'Review customer reports and record a clear outcome.', '')
    + '<section class="panel"><div class="panel-toolbar"><div class="toolbar">' + searchBox('complaints', 'Search complaints, booking, or people') + filterBar('complaints', filterItems, complaintFilter) + '</div></div>'
    + (filtered.length ? '<div class="complaint-list" style="padding: 14px;">' + filtered.map(complaintCard).join('') + '</div><div class="table-footer"><span>Showing <strong>' + filtered.length + '</strong> of <strong>' + complaints.length + '</strong> demo complaints</span><span>Actions are temporary</span></div>' : emptyState('No complaints found', 'Try another search or status filter.'))
    + '</section><div class="info-note"><span aria-hidden="true">ⓘ</span><span><strong>Review fairly:</strong> record whether the complaint is upheld. An upheld complaint affects the worker trust score under the current SRS.</span></div>';
}

function chartRows(data) {
  return data.map(function (item, index) {
    return '<div class="bar-chart-row"><span>' + escapeHtml(item.label) + '</span><div class="bar-chart-track"><div class="bar-chart-fill" style="width:' + item.percent + '%"></div></div><span class="chart-value">' + item.value + '</span></div>';
  }).join('');
}

function renderReports() {
  const areas = [
    { label: 'Baghbanpura', value: '42', percent: 88 },
    { label: 'Shadbagh', value: '31', percent: 66 },
    { label: 'Mughalpura', value: '24', percent: 51 },
    { label: 'Other areas', value: '11', percent: 24 }
  ];
  const categories = [
    { label: 'Plumbing', value: '28', percent: 90 },
    { label: 'Electrical', value: '22', percent: 71 },
    { label: 'AC service', value: '17', percent: 55 },
    { label: 'Carpentry', value: '13', percent: 42 },
    { label: 'Painting', value: '9', percent: 29 }
  ];
  const topWorkers = workers.filter(function (worker) { return worker.status === 'approved'; }).slice(0, 4);
  const rankings = topWorkers.map(function (worker, index) {
    return '<div class="ranking-row"><span class="rank-number">0' + (index + 1) + '</span>' + personCell(worker.name, worker.initials, worker.trade + ' · ' + worker.area, index + 1) + '<span class="rank-score">' + escapeHtml(worker.rating) + ' ★</span></div>';
  }).join('');
  return heading('Insights', 'Reports', 'A simple view of demand and worker activity in the demo dataset.', '<button class="button button-primary" type="button" data-download-report>' + icon('download') + ' Download CSV</button>')
    + '<div class="reports-grid">'
    + '<section class="panel report-panel"><div class="panel-header"><div><h2>Demand by area</h2><p>Sample booking requests</p></div><span class="period-pill">Demo period</span></div><div class="panel-body"><div class="bar-chart">' + chartRows(areas) + '</div><p class="report-footnote">Use this view to see where worker coverage may need attention.</p></div></section>'
    + '<section class="panel report-panel"><div class="panel-header"><div><h2>Popular services</h2><p>Sample requests by category</p></div><span class="period-pill">Demo period</span></div><div class="panel-body"><div class="bar-chart">' + chartRows(categories) + '</div><p class="report-footnote">Categories follow the initial list in the project requirements.</p></div></section>'
    + '<section class="panel report-panel"><div class="panel-header"><div><h2>Worker performance</h2><p>Verified workers with completed jobs</p></div></div><div class="panel-body"><div class="ranking-list">' + (rankings || emptyState('No verified workers yet', 'Worker performance will appear here after jobs are completed.')) + '</div><p class="report-footnote">Ratings are illustrative sample values.</p></div></section>'
    + '<section class="panel report-panel"><div class="panel-header"><div><h2>Weekly activity</h2><p>Bookings recorded in this sample</p></div></div><div class="panel-body"><div class="detail-grid"><div class="detail-item"><span class="detail-label">Total requests</span><span class="detail-value">' + bookings.length + '</span></div><div class="detail-item"><span class="detail-label">Completed</span><span class="detail-value">' + bookings.filter(function (b) { return b.status === 'completed'; }).length + '</span></div><div class="detail-item"><span class="detail-label">Accepted</span><span class="detail-value">' + bookings.filter(function (b) { return b.status === 'accepted'; }).length + '</span></div><div class="detail-item"><span class="detail-label">Complaints open</span><span class="detail-value">' + complaints.filter(function (c) { return c.status === 'open'; }).length + '</span></div></div><p class="report-footnote">This report uses local demo records and is not connected to a live server.</p></div></section>'
    + '</div>';
}

function updateNavCounts() {
  document.getElementById('booking-nav-count').textContent = bookings.filter(function (b) { return b.status === 'requested'; }).length;
  document.getElementById('worker-nav-count').textContent = workers.filter(function (w) { return w.status === 'pending'; }).length;
  document.getElementById('complaint-nav-count').textContent = complaints.filter(function (c) { return c.status === 'open'; }).length;
}

function renderApp() {
  const renderers = { overview: renderOverview, bookings: renderBookings, workers: renderWorkers, complaints: renderComplaints, reports: renderReports };
  main.innerHTML = '<div class="demo-banner"><strong>Demo data</strong><span>Actions are temporary and reset on refresh. This dashboard is not connected to a live platform.</span></div>' + renderers[currentView]();
  document.getElementById('breadcrumb-current').textContent = viewNames[currentView];
  document.querySelectorAll('.nav-button').forEach(function (button) {
    const active = button.dataset.view === currentView;
    button.classList.toggle('is-active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  updateNavCounts();
}

function setView(view) {
  if (!viewNames[view]) return;
  currentView = view;
  renderApp();
  document.getElementById('sidebar').classList.remove('is-open');
  document.getElementById('mobile-menu').setAttribute('aria-expanded', 'false');
}

function showToast(message) {
  const region = document.getElementById('toast-region');
  region.innerHTML = '<div class="toast">' + escapeHtml(message) + '</div>';
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(function () { region.innerHTML = ''; }, 3200);
}

function openModal(content) {
  modalRoot.innerHTML = '<dialog class="modal">' + content + '</dialog>';
  const dialog = modalRoot.querySelector('dialog');
  dialog.addEventListener('close', function () { modalRoot.innerHTML = ''; }, { once: true });
  dialog.addEventListener('click', function (event) {
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeModal();
  });
  dialog.showModal();
}

function closeModal() {
  const dialog = modalRoot.querySelector('dialog');
  if (dialog && dialog.open) dialog.close();
  else modalRoot.innerHTML = '';
}

function workerDialog(workerId) {
  const worker = workers.find(function (item) { return item.id === workerId; });
  if (!worker) return;
  const pending = worker.status === 'pending';
  openModal(
    '<div class="modal-header"><div><div class="eyebrow">Worker verification · ' + escapeHtml(worker.id) + '</div><h2>' + escapeHtml(worker.name) + '</h2><p>' + escapeHtml(worker.trade) + ' · ' + escapeHtml(worker.area) + '</p></div><button class="modal-close" type="button" data-modal-close aria-label="Close dialog">×</button></div>'
    + '<div class="modal-body"><div class="detail-grid">'
    + '<div class="detail-item"><span class="detail-label">Phone</span><span class="detail-value">' + escapeHtml(worker.phone) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">CNIC</span><span class="detail-value">•••••-•••••••-' + escapeHtml(worker.cnic.slice(-1)) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Experience</span><span class="detail-value">' + escapeHtml(worker.experience) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Joined</span><span class="detail-value">' + escapeHtml(worker.joined) + '</span></div>'
    + '<div class="detail-item wide"><span class="detail-label">Skills offered</span><span class="detail-value">' + escapeHtml(worker.skills) + '</span></div>'
    + '<div class="detail-item wide"><span class="detail-label">Current status</span><span class="detail-value">' + badge(worker.status) + '</span></div>'
    + '</div><p class="privacy-note">CNIC is sensitive information. This prototype masks the number and uses sample records. Real verification should happen through a secure admin-only backend.</p>'
    + (pending ? '<div class="check-list"><label class="check-row"><input type="checkbox" data-verification-check> I checked the worker’s CNIC against their submitted details.</label><label class="check-row"><input type="checkbox" data-verification-check> I checked the worker’s trade and skills.</label></div>' : '')
    + '</div>'
    + '<div class="modal-footer">' + (pending ? '<button class="button button-danger" type="button" data-worker-decision="rejected" data-worker-id="' + escapeHtml(worker.id) + '">Reject</button><button class="button button-primary" type="button" data-worker-decision="approved" data-worker-id="' + escapeHtml(worker.id) + '" disabled>Approve worker</button>' : '<button class="button" type="button" data-modal-close>Close</button>') + '</div>'
  );
}

function bookingDialog(bookingId) {
  const booking = bookings.find(function (item) { return item.id === bookingId; });
  if (!booking) return;
  openModal(
    '<div class="modal-header"><div><div class="eyebrow">Booking details · ' + escapeHtml(booking.id) + '</div><h2>' + escapeHtml(booking.trade) + ' request</h2><p>' + escapeHtml(booking.time) + ' · ' + escapeHtml(booking.area) + '</p></div><button class="modal-close" type="button" data-modal-close aria-label="Close dialog">×</button></div>'
    + '<div class="modal-body"><div class="detail-grid">'
    + '<div class="detail-item"><span class="detail-label">Customer</span><span class="detail-value">' + escapeHtml(booking.customer) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Worker</span><span class="detail-value">' + escapeHtml(booking.worker) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Service area</span><span class="detail-value">' + escapeHtml(booking.area) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Status</span><span class="detail-value">' + badge(booking.status) + '</span></div>'
    + '<div class="detail-item"><span class="detail-label">Estimated price</span><span class="detail-value">' + escapeHtml(booking.estimate) + '</span></div>'
    + '<div class="detail-item wide"><span class="detail-label">Customer description</span><span class="detail-value">' + escapeHtml(booking.description) + '</span></div>'
    + '</div></div><div class="modal-footer"><button class="button" type="button" data-modal-close>Close</button></div>'
  );
}

function complaintDialog(complaintId) {
  const complaint = complaints.find(function (item) { return item.id === complaintId; });
  if (!complaint) return;
  openModal(
    '<div class="modal-header"><div><div class="eyebrow">Complaint review · ' + escapeHtml(complaint.id) + '</div><h2>Record a decision</h2><p>Booking ' + escapeHtml(complaint.booking) + ' · ' + escapeHtml(complaint.area) + '</p></div><button class="modal-close" type="button" data-modal-close aria-label="Close dialog">×</button></div>'
    + '<div class="modal-body"><div class="detail-item"><span class="detail-label">Customer report</span><span class="detail-value">' + escapeHtml(complaint.text) + '</span></div>'
    + '<div class="complaint-meta" style="margin-top: 10px;"><span>Customer: ' + escapeHtml(complaint.customer) + '</span><span>Worker: ' + escapeHtml(complaint.worker) + '</span></div>'
    + '<div class="radio-list" role="radiogroup" aria-label="Complaint outcome"><label class="radio-row"><input type="radio" name="complaint-outcome" value="upheld"><span>Complaint upheld</span></label><label class="radio-row"><input type="radio" name="complaint-outcome" value="not-upheld"><span>Complaint not upheld</span></label></div>'
    + '<label class="form-label" for="resolution-note">Resolution note <span style="font-weight: 400;">(optional)</span></label><textarea class="form-textarea" id="resolution-note" placeholder="Record what was reviewed or agreed..."></textarea>'
    + '<p class="privacy-note">An upheld complaint affects the worker trust score under the project SRS. Only select this after reviewing the case.</p></div>'
    + '<div class="modal-footer"><button class="button" type="button" data-modal-close>Cancel</button><button class="button button-primary" type="button" data-save-complaint="' + escapeHtml(complaint.id) + '" disabled>Save decision</button></div>'
  );
}

function resetDemo() {
  workers = JSON.parse(JSON.stringify(initialWorkers));
  bookings = JSON.parse(JSON.stringify(initialBookings));
  complaints = JSON.parse(JSON.stringify(initialComplaints));
  workerFilter = 'pending';
  searchValues.workers = '';
  closeModal();
  renderApp();
  showToast('Demo records reset.');
}

function downloadReport() {
  const rows = [
    ['Metric', 'Value'],
    ['Demo bookings', bookings.length],
    ['Accepted bookings', bookings.filter(function (b) { return b.status === 'accepted'; }).length],
    ['Completed bookings', bookings.filter(function (b) { return b.status === 'completed'; }).length],
    ['Workers awaiting verification', workers.filter(function (w) { return w.status === 'pending'; }).length],
    ['Open complaints', complaints.filter(function (c) { return c.status === 'open'; }).length]
  ];
  const csv = rows.map(function (row) { return row.map(function (cell) { return '"' + String(cell).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  link.download = 'apna-mistri-demo-summary.csv';
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('Demo summary downloaded.');
}

document.addEventListener('click', function (event) {
  const viewTrigger = event.target.closest('[data-view]');
  if (viewTrigger) {
    event.preventDefault();
    setView(viewTrigger.dataset.view);
    return;
  }
  const filterTrigger = event.target.closest('[data-filter-type]');
  if (filterTrigger) {
    const type = filterTrigger.dataset.filterType;
    if (type === 'bookings') bookingFilter = filterTrigger.dataset.filter;
    if (type === 'workers') workerFilter = filterTrigger.dataset.filter;
    if (type === 'complaints') complaintFilter = filterTrigger.dataset.filter;
    renderApp();
    return;
  }
  const workerTrigger = event.target.closest('[data-worker-review]');
  if (workerTrigger) { workerDialog(workerTrigger.dataset.workerReview); return; }
  const bookingTrigger = event.target.closest('[data-booking-detail]');
  if (bookingTrigger) { bookingDialog(bookingTrigger.dataset.bookingDetail); return; }
  const complaintTrigger = event.target.closest('[data-complaint-review]');
  if (complaintTrigger) { complaintDialog(complaintTrigger.dataset.complaintReview); return; }
  if (event.target.closest('[data-modal-close]')) { closeModal(); return; }
  const decision = event.target.closest('[data-worker-decision]');
  if (decision) {
    const worker = workers.find(function (item) { return item.id === decision.dataset.workerId; });
    if (!worker) return;
    if (decision.dataset.workerDecision === 'approved') {
      const checks = Array.from(modalRoot.querySelectorAll('[data-verification-check]'));
      if (!checks.every(function (input) { return input.checked; })) return;
    }
    worker.status = decision.dataset.workerDecision;
    closeModal();
    renderApp();
    showToast(worker.name + (worker.status === 'approved' ? ' is now verified.' : ' was marked not approved.'));
    return;
  }
  const saveComplaint = event.target.closest('[data-save-complaint]');
  if (saveComplaint) {
    const outcome = modalRoot.querySelector('input[name="complaint-outcome"]:checked');
    if (!outcome) return;
    const complaint = complaints.find(function (item) { return item.id === saveComplaint.dataset.saveComplaint; });
    if (!complaint) return;
    complaint.status = 'resolved';
    complaint.outcome = outcome.value;
    complaint.note = modalRoot.querySelector('#resolution-note').value.trim();
    closeModal();
    renderApp();
    showToast('Complaint decision recorded in the demo.');
    return;
  }
  if (event.target.closest('[data-reset-demo]')) { resetDemo(); return; }
  if (event.target.closest('[data-download-report]')) { downloadReport(); return; }
});

document.addEventListener('change', function (event) {
  if (event.target.matches('[data-verification-check]')) {
    const checks = Array.from(modalRoot.querySelectorAll('[data-verification-check]'));
    const approve = modalRoot.querySelector('[data-worker-decision="approved"]');
    if (approve) approve.disabled = !checks.every(function (input) { return input.checked; });
  }
  if (event.target.matches('input[name="complaint-outcome"]')) {
    const save = modalRoot.querySelector('[data-save-complaint]');
    if (save) save.disabled = false;
  }
});

document.addEventListener('input', function (event) {
  if (!event.target.matches('[data-search-key]')) return;
  const input = event.target;
  const key = input.dataset.searchKey;
  const position = input.selectionStart;
  searchValues[key] = input.value;
  renderApp();
  const replacement = document.getElementById('data-search');
  if (replacement) {
    replacement.focus();
    replacement.setSelectionRange(position, position);
  }
});

document.getElementById('mobile-menu').addEventListener('click', function (event) {
  const sidebar = document.getElementById('sidebar');
  const open = sidebar.classList.toggle('is-open');
  event.currentTarget.setAttribute('aria-expanded', String(open));
  event.currentTarget.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});

document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && modalRoot.innerHTML) closeModal();
});

renderApp();
