// ══════════════════════════════════════════════════════════════
//  GOLD & SILVER TRADE MANAGER — Shared Utilities
// ══════════════════════════════════════════════════════════════

// ── Users (5 users with roles) ─────────────────────────────────
const USERS = [
  { id:'U1', name:'Admin',    username:'admin',    pin:'1234', role:'admin'  },
  { id:'U2', name:'Ravi',     username:'ravi',     pin:'2222', role:'staff'  },
  { id:'U3', name:'Priya',    username:'priya',    pin:'3333', role:'staff'  },
  { id:'U4', name:'Suresh',   username:'suresh',   pin:'4444', role:'staff'  },
  { id:'U5', name:'Meena',    username:'meena',    pin:'5555', role:'viewer' },
];

// ── Auth ────────────────────────────────────────────────────────
const Auth = {
  login(username, pin) {
    const u = USERS.find(x => x.username === username.toLowerCase() && x.pin === pin);
    if (!u) return false;
    sessionStorage.setItem('tm_user', JSON.stringify(u));
    return u;
  },
  logout() {
    sessionStorage.removeItem('tm_user');
    window.location.href = '../index.html';
  },
  current() {
    const s = sessionStorage.getItem('tm_user');
    return s ? JSON.parse(s) : null;
  },
  require() {
    const u = this.current();
    if (!u) { window.location.href = '../index.html'; return null; }
    return u;
  },
  isAdmin() { return this.current()?.role === 'admin'; },
  canEdit() { const r = this.current()?.role; return r === 'admin' || r === 'staff'; },
};

// ── Config (Script URL) ─────────────────────────────────────────
const Config = {
  get scriptUrl() { return localStorage.getItem('tm_script_url') || ''; },
  set scriptUrl(v) { localStorage.setItem('tm_script_url', v); },
};

// ── API ─────────────────────────────────────────────────────────
const API = {
  async post(payload) {
    const url = Config.scriptUrl;
    if (!url) throw new Error('Google Sheets not configured. Go to Settings.');
    const user = Auth.current();
    payload._user = user?.name;
    payload._uid  = user?.id;

    // Google Apps Script needs no-cors for simple POST
    const res = await fetch(url, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res;
  },

  async get(params = {}) {
    const url = Config.scriptUrl;
    if (!url) throw new Error('Google Sheets not configured.');
    const qs = new URLSearchParams({ action: 'get', ...params }).toString();
    const res = await fetch(`${url}?${qs}`);
    return res.json();
  }
};

// ── Local cache for master data (items, vendors) ────────────────
const Store = {
  _key: 'tm_master',
  _data: null,

  _default() {
    return {
      goldVendors: [
        { id:'GV1', name:'Ramesh Jewellers',   openingFine:120.5,  openingAmount:450000, lastBillDate:'' },
        { id:'GV2', name:'Sona Traders',        openingFine:80.25,  openingAmount:310000, lastBillDate:'' },
        { id:'GV3', name:'Golden Touch',         openingFine:0,      openingAmount:0,      lastBillDate:'' },
        { id:'GV4', name:'Hari Gold House',      openingFine:200,    openingAmount:780000, lastBillDate:'' },
        { id:'GV5', name:'Mehta Gold Co.',       openingFine:55.75,  openingAmount:210000, lastBillDate:'' },
      ],
      silverVendors: [
        { id:'SV1', name:'Silver Star',          openingFine:500,    openingAmount:25000,  lastBillDate:'' },
        { id:'SV2', name:'Chandi Bazar',         openingFine:1200,   openingAmount:60000,  lastBillDate:'' },
        { id:'SV3', name:'Shiv Silver',          openingFine:0,      openingAmount:0,      lastBillDate:'' },
        { id:'SV4', name:'Rajat Traders',        openingFine:300,    openingAmount:14000,  lastBillDate:'' },
        { id:'SV5', name:'Vikram Silvers',       openingFine:800,    openingAmount:40000,  lastBillDate:'' },
      ],
      goldItems: [
        { id:'GI1', name:'Necklace',    weight:45.5,  dabbaWeight:5.2, totalWeight:50.7, description:'' },
        { id:'GI2', name:'Bracelet',    weight:18.2,  dabbaWeight:2.1, totalWeight:20.3, description:'' },
        { id:'GI3', name:'Ring',        weight:4.5,   dabbaWeight:0.8, totalWeight:5.3,  description:'' },
        { id:'GI4', name:'Earrings',    weight:8.6,   dabbaWeight:1.4, totalWeight:10.0, description:'' },
        { id:'GI5', name:'Bangle Set',  weight:35.0,  dabbaWeight:4.5, totalWeight:39.5, description:'' },
        { id:'GI6', name:'Chain',       weight:12.5,  dabbaWeight:1.8, totalWeight:14.3, description:'' },
        { id:'GI7', name:'Pendant',     weight:6.2,   dabbaWeight:0.9, totalWeight:7.1,  description:'' },
        { id:'GI8', name:'Anklet',      weight:9.8,   dabbaWeight:1.2, totalWeight:11.0, description:'' },
        { id:'GI9', name:'Nose Pin',    weight:1.2,   dabbaWeight:0.3, totalWeight:1.5,  description:'' },
        { id:'GI10',name:'Kada',        weight:28.0,  dabbaWeight:3.5, totalWeight:31.5, description:'' },
      ],
      silverItems: [
        { id:'SI1', name:'Payal',       weight:120.0, dabbaWeight:15.0,totalWeight:135.0,description:'' },
        { id:'SI2', name:'Glass Set',   weight:450.0, dabbaWeight:50.0,totalWeight:500.0,description:'' },
        { id:'SI3', name:'Thali',       weight:200.0, dabbaWeight:25.0,totalWeight:225.0,description:'' },
        { id:'SI4', name:'Idol',        weight:300.0, dabbaWeight:40.0,totalWeight:340.0,description:'' },
        { id:'SI5', name:'Bracelet',    weight:80.0,  dabbaWeight:10.0,totalWeight:90.0, description:'' },
        { id:'SI6', name:'Ring',        weight:15.0,  dabbaWeight:2.5, totalWeight:17.5, description:'' },
        { id:'SI7', name:'Earrings',    weight:25.0,  dabbaWeight:4.0, totalWeight:29.0, description:'' },
        { id:'SI8', name:'Chain',       weight:60.0,  dabbaWeight:8.0, totalWeight:68.0, description:'' },
        { id:'SI9', name:'Bowl',        weight:350.0, dabbaWeight:45.0,totalWeight:395.0,description:'' },
        { id:'SI10',name:'Plate',       weight:500.0, dabbaWeight:60.0,totalWeight:560.0,description:'' },
      ],
    };
  },

  load() {
    if (this._data) return this._data;
    const s = localStorage.getItem(this._key);
    this._data = s ? JSON.parse(s) : this._default();
    return this._data;
  },

  save() {
    localStorage.setItem(this._key, JSON.stringify(this._data));
  },

  get(key) { return this.load()[key] || []; },

  set(key, val) {
    const d = this.load();
    d[key] = val;
    this._data = d;
    this.save();
  },

  addItem(cat, item) {
    const key = cat === 'Gold' ? 'goldItems' : 'silverItems';
    const arr = this.get(key);
    item.id = `${cat[0]}I${Date.now()}`;
    arr.push(item);
    this.set(key, arr);
    return item;
  },

  addVendor(cat, vendor) {
    const key = cat === 'Gold' ? 'goldVendors' : 'silverVendors';
    const arr = this.get(key);
    vendor.id = `${cat[0]}V${Date.now()}`;
    arr.push(vendor);
    this.set(key, arr);
    return vendor;
  },

  getItems(cat) { return this.get(cat === 'Gold' ? 'goldItems' : 'silverItems'); },
  getVendors(cat) { return this.get(cat === 'Gold' ? 'goldVendors' : 'silverVendors'); },
};

// ── Toast ────────────────────────────────────────────────────────
function toast(msg, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success:'✅', error:'❌', info:'ℹ️' };
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${icons[type]||'•'}</span><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => el.remove(), duration);
}

// ── Loader ───────────────────────────────────────────────────────
function showLoader() {
  let l = document.getElementById('loader-overlay');
  if (!l) {
    l = document.createElement('div');
    l.id = 'loader-overlay';
    l.className = 'loader-overlay';
    l.innerHTML = '<div class="loader"></div>';
    document.body.appendChild(l);
  }
  l.classList.add('show');
}
function hideLoader() {
  document.getElementById('loader-overlay')?.classList.remove('show');
}

// ── Helpers ──────────────────────────────────────────────────────
function fmt(n, dec=3) { return (parseFloat(n)||0).toFixed(dec); }
function fmtMoney(n)   { return '₹' + (parseFloat(n)||0).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2}); }
function fmtDate(d)    { if(!d) return ''; const dt=new Date(d); return dt.toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}); }
function todayISO()    { return new Date().toISOString().split('T')[0]; }
function uid()         { return Math.random().toString(36).slice(2,10); }

// ── Populate dropdown ────────────────────────────────────────────
function fillSelect(sel, items, valKey='name', labelKey='name', placeholder='Select…') {
  sel.innerHTML = `<option value="">${placeholder}</option>`;
  items.forEach(it => {
    const opt = document.createElement('option');
    opt.value = it[valKey];
    opt.textContent = it[labelKey];
    sel.appendChild(opt);
  });
}

// ── Topbar init ──────────────────────────────────────────────────
function initTopbar() {
  const u = Auth.current();
  if (!u) return;
  const el = document.getElementById('topbar-user-name');
  if (el) el.textContent = u.name;
  const av = document.getElementById('topbar-avatar');
  if (av) av.textContent = u.name[0].toUpperCase();
  // Mark active sidebar link
  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(l => {
    if (l.getAttribute('href') && window.location.pathname.endsWith(l.getAttribute('href').replace('../','').replace('./',''))) {
      l.classList.add('active');
    }
  });
}

// ── Settings modal ───────────────────────────────────────────────
function openSettings() {
  document.getElementById('modal-script-url').value = Config.scriptUrl;
  document.getElementById('settings-modal').classList.add('open');
}
function closeSettings() {
  document.getElementById('settings-modal')?.classList.remove('open');
}
function saveSettings() {
  const url = document.getElementById('modal-script-url').value.trim();
  Config.scriptUrl = url;
  toast('Settings saved!', 'success');
  closeSettings();
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSettings();
});
