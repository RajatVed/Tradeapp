# 💎 Gold & Silver Trade Manager
### Free Web Application — Complete Deployment Guide

---

## 📁 File Structure

```
tradeapp/
├── index.html              ← Login page (entry point)
├── css/
│   └── style.css           ← All shared styles
├── js/
│   └── app.js              ← Shared JS: auth, API, store, helpers
├── pages/
│   ├── dashboard.html      ← Home dashboard
│   ├── purchase.html       ← Purchase entry form
│   ├── sales.html          ← Sales entry form
│   ├── vendor.html         ← Vendor bhav cut form
│   ├── items.html          ← Items master (opening balance)
│   └── vendors.html        ← Vendors master (opening fine/amount)
└── Code.gs                 ← Google Apps Script backend
```

---

## 🚀 Deployment (100% Free)

### Step 1 — Host on GitHub Pages (Free)

1. Go to [github.com](https://github.com) → Create a free account
2. Create a new repository: `trade-manager` (set to **Public**)
3. Upload ALL files maintaining the folder structure above
4. Go to **Settings → Pages → Branch: main → / (root) → Save**
5. Your app will be live at: `https://YOUR-USERNAME.github.io/trade-manager/`

### Step 2 — Connect Google Sheets (Free)

1. Open a new Google Sheet at [sheets.google.com](https://sheets.google.com)
2. Go to **Extensions → Apps Script**
3. Delete any existing code
4. Paste the entire content of `Code.gs`
5. Save (Ctrl+S), name it "Trade Manager API"
6. Click **Deploy → New deployment**
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy** → authorize when prompted → **Copy the Web App URL**
8. Open your live app → click **⚙ Settings** → paste the URL → **Save**

✅ Done! All form submissions will now save to your Google Sheets automatically.

---

## 👥 Users (5 Pre-configured)

| Name   | Username | PIN  | Role   |
|--------|----------|------|--------|
| Admin  | admin    | 1234 | Admin  |
| Ravi   | ravi     | 2222 | Staff  |
| Priya  | priya    | 3333 | Staff  |
| Suresh | suresh   | 4444 | Staff  |
| Meena  | meena    | 5555 | Viewer |

**Roles:**
- **Admin** — Full access including delete
- **Staff** — Can add/edit all forms and master data
- **Viewer** — Read-only access

**To change PINs:** Edit the `USERS` array in `js/app.js`

---

## 📊 Google Sheets Created Automatically

When you first submit data, these sheets are auto-created:
- **Purchase** — All purchase entries
- **Sales** — All sales transactions
- **VendorBhavCut** — All bhav cut settlements
- **ItemsMaster** — Item opening balance changes log
- **VendorsMaster** — Vendor opening balance changes log
- **AuditLog** — Who submitted what and when

---

## 💡 Features

- ✅ 5-user PIN-based authentication
- ✅ Purchase form with dynamic item rows + photo attachment tracking
- ✅ Auto-calculated Net Weight, Purity %, and Bhav Cut amounts
- ✅ Category-filtered dropdowns (Gold/Silver → Vendors/Items)
- ✅ Items master with opening weight, dabba weight, total weight
- ✅ Vendors master with opening fine and opening amount
- ✅ All master data synced to Google Sheets
- ✅ Toast notifications and loading states
- ✅ Audit log of all submissions with user attribution
- ✅ Mobile-responsive layout

---

## 🔧 Customization

### To add/change vendors or items:
→ Use the **Items Master** and **Vendors Master** pages in the app

### To add a new user:
→ Edit the `USERS` array in `js/app.js`:
```js
{ id:'U6', name:'NewUser', username:'newuser', pin:'6666', role:'staff' }
```

### To add new form fields:
1. Add the field to the HTML form
2. Include it in the payload object in the submit function
3. Add the column to `COLS` in `Code.gs`
4. Add the value to the `appendRow()` call in `Code.gs`
5. Redeploy the Apps Script

---

## ⚠️ Important Notes

- **No server costs** — GitHub Pages (frontend) + Google Apps Script (backend) are both completely free
- **Data storage** — All data lives in Google Sheets (15GB free with Google account)
- **Photos** — Photo files are tracked by count; actual upload to Google Drive requires additional Apps Script setup (ask for the upgrade)
- **Offline** — The app requires internet to submit data to Sheets; master data (items/vendors) is cached in browser localStorage
- **Security** — PIN auth is client-side and suitable for internal business use; for higher security, upgrade to Google OAuth

---

## 📈 Future Upgrades

This app is designed to be extended. Possible additions:
- 📊 Reports & analytics dashboard
- 📷 Photo upload to Google Drive
- 📱 PWA (install on phone like an app)
- 🔔 WhatsApp/Email notifications on submission
- 📤 Export to PDF/Excel
- 🔒 Google OAuth login
- 📅 Date-range filters and search

Contact your developer to request any upgrade.
