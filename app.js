// ═══════════════════════════════════════════════
//   Grand Vista Hotel — Frontend Application
// ═══════════════════════════════════════════════

const API = 'http://localhost:8080/api';

// State
let state = {
  rooms: [],
  selectedRoom: null,
  currentBooking: null,
  step: 1,
  paymentMethod: 'CREDIT_CARD',
  searchParams: null
};

// ─── Init ────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setDefaultDates();
  loadHomeRooms();
  loadAdminData();
});

function setDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(today);
  dayAfter.setDate(dayAfter.getDate() + 2);

  const fmt = d => d.toISOString().split('T')[0];
  ['s-checkin','f-checkin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = fmt(tomorrow); el.min = fmt(tomorrow); }
  });
  ['s-checkout','f-checkout'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = fmt(dayAfter); el.min = fmt(dayAfter); }
  });
}

// ─── Navigation ───────────────────────────────────
function showPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-links button[id^="nav-"]').forEach(b => b.classList.remove('active'));
  document.getElementById('page-' + page)?.classList.add('active');
  document.getElementById('nav-' + page)?.classList.add('active');

  if (page === 'rooms') loadRoomsPage();
  if (page === 'admin') loadAdminData();
}

// ─── API Helpers ─────────────────────────────────
async function apiFetch(path, options = {}) {
  try {
    const res = await fetch(API + path, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    return await res.json();
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, error: err.message };
  }
}

// ─── Room Card Renderer ──────────────────────────
const ROOM_ICONS = { STANDARD: '🏡', DELUXE: '🏨', SUITE: '👑' };
const ROOM_COLORS = { STANDARD: '#4a6741', DELUXE: '#4a5b7a', SUITE: '#b8924a' };

function renderRoomCard(room, onBook) {
  const icon = ROOM_ICONS[room.type] || '🛏';
  const badgeClass = room.type.toLowerCase();
  const amenities = (room.amenities || []).slice(0, 4);
  const available = room.status === 'AVAILABLE';

  return `
    <div class="room-card" onclick="${onBook ? `selectRoom('${room.roomNumber}')` : ''}">
      <div class="room-thumb">
        <span class="room-thumb-icon">${icon}</span>
        <span class="room-badge ${badgeClass}">${room.type}</span>
        ${!available ? `<span style="position:absolute;top:12px;left:12px;background:var(--danger);color:#fff;font-size:10px;padding:3px 8px;border-radius:20px;font-weight:700">Occupied</span>` : ''}
      </div>
      <div class="room-body">
        <div class="room-number">Room ${room.roomNumber}</div>
        <div class="room-name">${getRoomName(room)}</div>
        <div class="room-desc">${room.description}</div>
        <div class="room-amenities">
          ${amenities.map(a => `<span class="amenity-tag">${a}</span>`).join('')}
          ${room.amenities.length > 4 ? `<span class="amenity-tag">+${room.amenities.length - 4} more</span>` : ''}
        </div>
        <div class="room-footer">
          <div>
            <div class="room-price">₹${room.pricePerNight.toLocaleString('en-IN')} <span>/ night</span></div>
            <div class="room-capacity">👤 Up to ${room.capacity} guests</div>
          </div>
          ${onBook && available
            ? `<button class="btn btn-primary btn-sm" onclick="event.stopPropagation();selectRoom('${room.roomNumber}')">Book Now</button>`
            : available
              ? `<span class="status-pill pill-available">Available</span>`
              : `<span class="status-pill pill-cancelled">Occupied</span>`
          }
        </div>
      </div>
    </div>
  `;
}

function getRoomName(room) {
  const names = {
    STANDARD: { default: 'Standard Room', pool: 'Standard Pool View', extra: 'Standard Family Room' },
    DELUXE: { default: 'Deluxe Room', sea: 'Sea View Deluxe', corner: 'Corner Deluxe', family: 'Deluxe Family' },
    SUITE: { default: 'Luxury Suite', presidential: 'Presidential Suite', honeymoon: 'Honeymoon Suite' }
  };
  const desc = room.description.toLowerCase();
  if (room.type === 'SUITE') {
    if (desc.includes('presidential')) return 'Presidential Suite';
    if (desc.includes('honeymoon')) return 'Honeymoon Suite';
    return 'Luxury Suite';
  }
  if (room.type === 'DELUXE') {
    if (desc.includes('sea')) return 'Sea View Deluxe';
    if (desc.includes('corner')) return 'Corner Deluxe';
    if (desc.includes('family')) return 'Deluxe Family';
    return 'Deluxe Room';
  }
  if (desc.includes('pool')) return 'Pool View Room';
  if (desc.includes('larger') || desc.includes('family')) return 'Family Room';
  return 'Standard Room';
}

// ─── Home Page ───────────────────────────────────
async function loadHomeRooms() {
  const res = await apiFetch('/rooms');
  if (!res.success) {
    document.getElementById('home-rooms-grid').innerHTML = `<div class="alert alert-error">Could not load rooms. Is the server running on port 8080?</div>`;
    return;
  }
  state.rooms = res.data;
  renderHomeRooms(state.rooms);
}

function renderHomeRooms(rooms) {
  const grid = document.getElementById('home-rooms-grid');
  if (!rooms.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><div class="empty-title">No rooms found</div><p class="empty-sub">Try adjusting your search filters.</p></div>`;
    return;
  }
  grid.innerHTML = rooms.map(r => renderRoomCard(r, true)).join('');
}

async function searchRooms() {
  const type = document.getElementById('s-type').value;
  const checkIn = document.getElementById('s-checkin').value;
  const checkOut = document.getElementById('s-checkout').value;
  const guests = document.getElementById('s-guests').value;

  if (!checkIn || !checkOut) { alert('Please select check-in and check-out dates.'); return; }
  if (checkIn >= checkOut) { alert('Check-out must be after check-in.'); return; }

  state.searchParams = { checkIn, checkOut, guests };

  const params = new URLSearchParams({ checkIn, checkOut, guests });
  if (type) params.append('type', type);

  const grid = document.getElementById('home-rooms-grid');
  grid.innerHTML = `<div class="loading-state"><div class="spinner" style="margin:0 auto"></div></div>`;

  const res = await apiFetch('/rooms/search?' + params);
  if (res.success) {
    renderHomeRooms(res.data);
    document.getElementById('home-rooms-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// ─── Rooms Page ───────────────────────────────────
async function loadRoomsPage() {
  const res = await apiFetch('/rooms');
  if (!res.success) return;
  state.rooms = res.data;
  renderRoomsPage(state.rooms);
}

function renderRoomsPage(rooms) {
  const grid = document.getElementById('rooms-page-grid');
  grid.innerHTML = rooms.map(r => renderRoomCard(r, false)).join('');
}

function filterRooms(type) {
  const filtered = type ? state.rooms.filter(r => r.type === type) : state.rooms;
  renderRoomsPage(filtered);
}

// ─── Booking Flow ─────────────────────────────────
function openBookingFlow(roomNumber) {
  state.step = 1;
  state.currentBooking = null;
  resetBookingForm();
  if (roomNumber) {
    state.selectedRoom = state.rooms.find(r => r.roomNumber === roomNumber);
  }
  showStep(1);
  openModal('modal-booking');
}

function selectRoom(roomNumber) {
  state.selectedRoom = state.rooms.find(r => r.roomNumber === roomNumber);
  if (!state.selectedRoom) return;
  openBookingFlow(roomNumber);
}

function resetBookingForm() {
  ['f-name','f-email','f-phone','f-special','f-card','f-cardholder','f-expiry','f-cvv'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('booking-error').innerHTML = '';
  document.getElementById('payment-error').innerHTML = '';
  setDefaultDates();
  state.paymentMethod = 'CREDIT_CARD';
  document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('selected'));
  document.querySelector('.pay-method')?.classList.add('selected');
}

function showStep(step) {
  state.step = step;
  const steps = ['step-details', 'step-payment', 'step-success'];
  steps.forEach((id, i) => {
    document.getElementById(id).style.display = i + 1 === step ? 'block' : 'none';
  });

  const titles = ['Reserve Your Room', 'Complete Payment', 'Booking Confirmed'];
  document.getElementById('booking-modal-title').textContent = titles[step - 1];

  const footer = document.getElementById('booking-modal-footer');
  if (step === 3) {
    footer.innerHTML = `<button class="btn btn-outline" onclick="closeModal('modal-booking')">Close</button>
      <button class="btn btn-primary" onclick="showPage('my-bookings');closeModal('modal-booking')">View My Bookings</button>`;
  } else {
    footer.innerHTML = `
      <button class="btn btn-outline" onclick="${step === 1 ? "closeModal('modal-booking')" : 'showStep(1)'}">
        ${step === 1 ? 'Cancel' : '← Back'}
      </button>
      <button class="btn btn-primary" id="btn-next" onclick="nextStep()">
        ${step === 1 ? 'Continue →' : '💳 Pay Now'}
      </button>`;
  }

  if (step === 1 && state.selectedRoom) renderSelectedRoomSummary();
  if (step === 2) renderPaymentSummary();
}

function renderSelectedRoomSummary() {
  const r = state.selectedRoom;
  if (!r) return;
  document.getElementById('selected-room-summary').innerHTML = `
    <div style="display:flex;align-items:center;gap:16px">
      <span style="font-size:40px">${ROOM_ICONS[r.type]}</span>
      <div>
        <div style="font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)">Selected Room</div>
        <div style="font-family:var(--font-serif);font-size:20px">${getRoomName(r)} — Room ${r.roomNumber}</div>
        <div style="font-size:13px;color:var(--gold);font-weight:600">₹${r.pricePerNight.toLocaleString('en-IN')} / night</div>
      </div>
    </div>`;
}

function renderPaymentSummary() {
  const b = state.currentBooking;
  if (!b) return;
  const nights = b.nights;
  document.getElementById('payment-summary').innerHTML = `
    <div class="summary-row"><span>Room ${b.roomNumber} (${b.roomType})</span><span>₹${(b.totalAmount / nights).toLocaleString('en-IN')}/night</span></div>
    <div class="summary-row"><span>Duration</span><span>${nights} night${nights > 1 ? 's' : ''}</span></div>
    <div class="summary-row"><span>Check-In</span><span>${b.checkInDate}</span></div>
    <div class="summary-row"><span>Check-Out</span><span>${b.checkOutDate}</span></div>
    <div class="summary-row total"><span>Total Amount</span><span class="amount">₹${b.totalAmount.toLocaleString('en-IN')}</span></div>`;
}

async function nextStep() {
  if (state.step === 1) {
    await submitBooking();
  } else if (state.step === 2) {
    await submitPayment();
  }
}

async function submitBooking() {
  const name = document.getElementById('f-name').value.trim();
  const email = document.getElementById('f-email').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  const checkIn = document.getElementById('f-checkin').value;
  const checkOut = document.getElementById('f-checkout').value;
  const guests = document.getElementById('f-guests').value;
  const special = document.getElementById('f-special').value.trim();
  const errEl = document.getElementById('booking-error');

  if (!name || !email || !checkIn || !checkOut) {
    errEl.innerHTML = `<div class="alert alert-error">Please fill in all required fields.</div>`;
    return;
  }
  if (!email.includes('@')) {
    errEl.innerHTML = `<div class="alert alert-error">Please enter a valid email address.</div>`;
    return;
  }
  if (checkIn >= checkOut) {
    errEl.innerHTML = `<div class="alert alert-error">Check-out date must be after check-in date.</div>`;
    return;
  }

  if (!state.selectedRoom) {
    errEl.innerHTML = `<div class="alert alert-error">No room selected. Please go back and select a room.</div>`;
    return;
  }

  const btn = document.getElementById('btn-next');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div> Processing...';

  const res = await apiFetch('/bookings', {
    method: 'POST',
    body: JSON.stringify({
      guestName: name, guestEmail: email, guestPhone: phone,
      roomNumber: state.selectedRoom.roomNumber,
      checkInDate: checkIn, checkOutDate: checkOut,
      guests, specialRequests: special
    })
  });

  btn.disabled = false;

  if (res.success) {
    state.currentBooking = res.data;
    showStep(2);
  } else {
    errEl.innerHTML = `<div class="alert alert-error">${res.error || 'Booking failed. Please try again.'}</div>`;
    btn.innerHTML = 'Continue →';
  }
}

async function submitPayment() {
  const cardNum = document.getElementById('f-card').value;
  const cardLastFour = cardNum.replace(/\s/g, '').slice(-4) || '****';

  const btn = document.getElementById('btn-next');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner" style="width:16px;height:16px;border-width:2px"></div> Processing payment...';

  const res = await apiFetch(`/bookings/${state.currentBooking.bookingId}/pay`, {
    method: 'POST',
    body: JSON.stringify({ method: state.paymentMethod, cardLastFour })
  });

  btn.disabled = false;

  if (res.success) {
    state.currentBooking = res.data;
    renderSuccessState(res.data);
    showStep(3);
  } else {
    document.getElementById('payment-error').innerHTML = `<div class="alert alert-error">${res.error || 'Payment failed.'}</div>`;
    btn.innerHTML = '💳 Pay Now';
  }
}

function renderSuccessState(booking) {
  document.getElementById('success-booking-id').textContent = booking.bookingId;
  document.getElementById('success-details').innerHTML = `
    <div class="summary-row"><span class="label">Guest</span><span>${booking.guestName}</span></div>
    <div class="summary-row"><span class="label">Room</span><span>${booking.roomNumber} (${booking.roomType})</span></div>
    <div class="summary-row"><span class="label">Check-In</span><span>${booking.checkInDate}</span></div>
    <div class="summary-row"><span class="label">Check-Out</span><span>${booking.checkOutDate}</span></div>
    <div class="summary-row"><span class="label">Total Paid</span><span style="color:var(--gold);font-weight:700">₹${booking.totalAmount.toLocaleString('en-IN')}</span></div>`;
}

function selectPayMethod(el, method) {
  document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('selected'));
  el.classList.add('selected');
  state.paymentMethod = method;
  const cardFields = document.getElementById('card-fields');
  cardFields.style.display = (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') ? 'block' : 'none';
}

// ─── My Bookings ─────────────────────────────────
async function lookupBookings() {
  const email = document.getElementById('lookup-email').value.trim();
  if (!email) { alert('Please enter your email address.'); return; }

  const list = document.getElementById('my-bookings-list');
  list.innerHTML = `<div class="loading-state"><div class="spinner" style="margin:0 auto"></div></div>`;

  const res = await apiFetch(`/bookings?email=${encodeURIComponent(email)}`);
  if (!res.success) { list.innerHTML = `<div class="alert alert-error">${res.error}</div>`; return; }

  const bookings = res.data;
  if (!bookings.length) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-title">No bookings found</div><p class="empty-sub">No bookings are associated with <strong>${email}</strong>.</p></div>`;
    return;
  }

  list.innerHTML = `<div class="table-wrap"><table>
    <thead><tr><th>Booking ID</th><th>Room</th><th>Check-In</th><th>Check-Out</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>${bookings.map(b => bookingRow(b)).join('')}</tbody>
  </table></div>`;
}

function bookingRow(b) {
  const statusClass = {
    CONFIRMED: 'pill-confirmed', CANCELLED: 'pill-cancelled',
    PENDING_PAYMENT: 'pill-pending', CHECKED_IN: 'pill-confirmed', CHECKED_OUT: 'pill-paid'
  }[b.status] || 'pill-pending';

  return `<tr>
    <td><code style="font-size:12px">${b.bookingId}</code></td>
    <td>Room ${b.roomNumber} <small style="color:var(--muted)">(${b.roomType})</small></td>
    <td>${b.checkInDate}</td>
    <td>${b.checkOutDate}</td>
    <td>₹${b.totalAmount.toLocaleString('en-IN')}</td>
    <td><span class="status-pill ${statusClass}">${b.status.replace('_', ' ')}</span></td>
    <td style="display:flex;gap:8px">
      <button class="btn btn-outline btn-sm" onclick="viewBookingDetail('${b.bookingId}')">View</button>
      ${b.status === 'CONFIRMED' ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking('${b.bookingId}')">Cancel</button>` : ''}
    </td>
  </tr>`;
}

async function cancelBooking(bookingId) {
  if (!confirm('Are you sure you want to cancel this booking? A full refund will be processed.')) return;
  const res = await apiFetch(`/bookings/${bookingId}/cancel`, { method: 'POST' });
  if (res.success) {
    alert('Booking cancelled. Refund will be processed in 5–7 business days.');
    lookupBookings();
    loadAdminData();
  } else {
    alert(res.error || 'Could not cancel booking.');
  }
}

// ─── Booking Detail Modal ─────────────────────────
async function viewBookingDetail(bookingId) {
  const res = await apiFetch(`/bookings/${bookingId}`);
  if (!res.success) { alert('Could not load booking details.'); return; }
  const b = res.data;

  const statusClass = {
    CONFIRMED: 'pill-confirmed', CANCELLED: 'pill-cancelled',
    PENDING_PAYMENT: 'pill-pending'
  }[b.status] || 'pill-pending';
  const payClass = { PAID: 'pill-paid', REFUNDED: 'pill-refunded', PENDING: 'pill-pending' }[b.paymentStatus] || 'pill-pending';

  document.getElementById('detail-body').innerHTML = `
    <div style="margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div>
        <div style="font-size:12px;color:var(--muted)">Booking Reference</div>
        <div style="font-family:var(--font-serif);font-size:24px;color:var(--gold)">${b.bookingId}</div>
      </div>
      <div style="display:flex;gap:8px">
        <span class="status-pill ${statusClass}">${b.status.replace('_', ' ')}</span>
        <span class="status-pill ${payClass}">${b.paymentStatus}</span>
      </div>
    </div>
    <div class="detail-grid">
      <div class="detail-section">
        <h4>Guest Information</h4>
        <div class="detail-item"><span class="label">Name</span><span>${b.guestName}</span></div>
        <div class="detail-item"><span class="label">Email</span><span>${b.guestEmail}</span></div>
        <div class="detail-item"><span class="label">Phone</span><span>${b.guestPhone || '—'}</span></div>
        <div class="detail-item"><span class="label">Guests</span><span>${b.guests}</span></div>
      </div>
      <div class="detail-section">
        <h4>Reservation Details</h4>
        <div class="detail-item"><span class="label">Room</span><span>${b.roomNumber} (${b.roomType})</span></div>
        <div class="detail-item"><span class="label">Check-In</span><span>${b.checkInDate}</span></div>
        <div class="detail-item"><span class="label">Check-Out</span><span>${b.checkOutDate}</span></div>
        <div class="detail-item"><span class="label">Nights</span><span>${b.nights}</span></div>
      </div>
      <div class="detail-section">
        <h4>Payment</h4>
        <div class="detail-item"><span class="label">Total</span><span style="color:var(--gold);font-weight:700">₹${b.totalAmount.toLocaleString('en-IN')}</span></div>
        <div class="detail-item"><span class="label">Method</span><span>${b.paymentMethod || '—'}</span></div>
        <div class="detail-item"><span class="label">Status</span><span class="status-pill ${payClass}">${b.paymentStatus}</span></div>
      </div>
      <div class="detail-section">
        <h4>Special Requests</h4>
        <p style="font-size:13px;color:var(--muted)">${b.specialRequests || 'None specified'}</p>
        <div style="margin-top:12px;font-size:12px;color:var(--muted)">Booked on: ${new Date(b.createdAt).toLocaleDateString('en-IN', {day:'2-digit',month:'short',year:'numeric'})}</div>
      </div>
    </div>`;

  document.getElementById('detail-footer').innerHTML = `
    <button class="btn btn-outline" onclick="closeModal('modal-detail')">Close</button>
    ${b.status === 'CONFIRMED' ? `<button class="btn btn-danger" onclick="cancelBooking('${b.bookingId}');closeModal('modal-detail')">Cancel Booking</button>` : ''}`;

  openModal('modal-detail');
}

// ─── Admin ─────────────────────────────────────────
async function loadAdminData() {
  const [statsRes, bookingsRes, roomsRes] = await Promise.all([
    apiFetch('/stats'),
    apiFetch('/bookings'),
    apiFetch('/rooms')
  ]);

  if (statsRes.success) {
    const s = statsRes.data;
    document.getElementById('stat-total').textContent = s.totalBookings;
    document.getElementById('stat-confirmed').textContent = s.confirmedBookings;
    document.getElementById('stat-cancelled').textContent = s.cancelledBookings;
    document.getElementById('stat-revenue').textContent = '₹' + (s.totalRevenue || 0).toLocaleString('en-IN');
  }

  if (bookingsRes.success) {
    const tbody = document.getElementById('admin-bookings-body');
    const bookings = bookingsRes.data;
    if (!bookings.length) {
      tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--muted)">No bookings yet</td></tr>`;
    } else {
      tbody.innerHTML = bookings.map(b => {
        const sc = { CONFIRMED: 'pill-confirmed', CANCELLED: 'pill-cancelled', PENDING_PAYMENT: 'pill-pending' }[b.status] || 'pill-pending';
        const pc = { PAID: 'pill-paid', REFUNDED: 'pill-refunded', PENDING: 'pill-pending' }[b.paymentStatus] || 'pill-pending';
        return `<tr>
          <td><code style="font-size:12px">${b.bookingId}</code></td>
          <td><div>${b.guestName}</div><div style="font-size:12px;color:var(--muted)">${b.guestEmail}</div></td>
          <td>Room ${b.roomNumber}</td>
          <td>${b.checkInDate}</td>
          <td>${b.checkOutDate}</td>
          <td>₹${b.totalAmount.toLocaleString('en-IN')}</td>
          <td><span class="status-pill ${sc}">${b.status.replace('_',' ')}</span></td>
          <td><span class="status-pill ${pc}">${b.paymentStatus}</span></td>
          <td><button class="btn btn-outline btn-sm" onclick="viewBookingDetail('${b.bookingId}')">View</button></td>
        </tr>`;
      }).join('');
    }
  }

  if (roomsRes.success) {
    const tbody = document.getElementById('admin-rooms-body');
    tbody.innerHTML = roomsRes.data.map(r => {
      const sc = r.status === 'AVAILABLE' ? 'pill-available' : 'pill-cancelled';
      return `<tr>
        <td><strong>Room ${r.roomNumber}</strong><br><small style="color:var(--muted)">${r.description}</small></td>
        <td><span class="status-pill" style="background:${ROOM_COLORS[r.type]}22;color:${ROOM_COLORS[r.type]};border:1px solid ${ROOM_COLORS[r.type]}44">${r.type}</span></td>
        <td>₹${r.pricePerNight.toLocaleString('en-IN')}</td>
        <td>${r.capacity} guests</td>
        <td><span class="status-pill ${sc}">${r.status}</span></td>
      </tr>`;
    }).join('');
  }
}

function adminTab(tab, btn) {
  document.querySelectorAll('#page-admin .tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('admin-all-bookings').style.display = tab === 'all-bookings' ? 'block' : 'none';
  document.getElementById('admin-all-rooms').style.display = tab === 'all-rooms' ? 'block' : 'none';
}

// ─── Modal Helpers ───────────────────────────────
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

// Close on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// Format card number input
document.addEventListener('input', e => {
  if (e.target.id === 'f-card') {
    let v = e.target.value.replace(/\D/g, '').substring(0, 16);
    e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
  }
  if (e.target.id === 'f-expiry') {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length > 2) v = v.substring(0, 2) + '/' + v.substring(2, 4);
    e.target.value = v;
  }
});
