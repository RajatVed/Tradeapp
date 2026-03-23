// ════════════════════════════════════════════════════════════════
//  GOLD & SILVER TRADE MANAGER — Google Apps Script Backend
//  Version: 1.0 | Designed for Google Sheets integration
//
//  SETUP:
//  1. Open Google Sheets → Extensions → Apps Script
//  2. Paste this entire file, replacing any existing code
//  3. Save (Ctrl+S)
//  4. Deploy → New Deployment → Web App
//     - Execute as: Me
//     - Who has access: Anyone
//  5. Copy the Web App URL → paste into app Settings
// ════════════════════════════════════════════════════════════════

// ── Sheet Names ──────────────────────────────────────────────────
const SHEETS = {
  PURCHASE:      'Purchase',
  SALES:         'Sales',
  VENDOR_BHAV:   'VendorBhavCut',
  ITEM_MASTER:   'ItemsMaster',
  VENDOR_MASTER: 'VendorsMaster',
  AUDIT_LOG:     'AuditLog',
};

// ── Column definitions ───────────────────────────────────────────
const COLS = {
  PURCHASE: [
    'Timestamp','Submitted By','Date','Category','Vendor',
    'Item Name','Weight (g)','Less Weight (g)','Net Weight (g)',
    'Fine (g)','Purity (%)','Pieces','Photo Count'
  ],
  SALES: [
    'Timestamp','Submitted By','Date','Category','Item',
    'Weight (g)','Less Weight (g)','Net Weight (g)','Pieces','Amount (₹)','Remarks'
  ],
  VENDOR_BHAV: [
    'Timestamp','Submitted By','Date','Category','Vendor',
    'Fine Weight (g)','Rate (₹/g)','Amount (₹)','Amount Given (₹)','Remarks'
  ],
  ITEM_MASTER: [
    'Timestamp','Submitted By','Action','Category','Item Name',
    'Weight (g)','Dabba Weight (g)','Total Weight (g)','Description'
  ],
  VENDOR_MASTER: [
    'Timestamp','Submitted By','Action','Category','Vendor Name',
    'Opening Fine (g)','Opening Amount (₹)','Last Bill Date','Notes'
  ],
  AUDIT_LOG: [
    'Timestamp','User','User ID','Form','Action','Details'
  ],
};

// ── Handle POST ──────────────────────────────────────────────────
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss   = SpreadsheetApp.getActiveSpreadsheet();
    let result = {};

    switch (data.form) {
      case 'Purchase':      result = handlePurchase(ss, data);     break;
      case 'Sales':         result = handleSales(ss, data);        break;
      case 'VendorBhavCut': result = handleVendorBhav(ss, data);   break;
      case 'ItemMaster':    result = handleItemMaster(ss, data);   break;
      case 'VendorMaster':  result = handleVendorMaster(ss, data); break;
      default: result = { status:'error', message:'Unknown form: '+data.form };
    }

    // Audit log
    logAudit(ss, data._user||'unknown', data._uid||'—', data.form, data.action||'submit', JSON.stringify(result));

    return jsonResponse({ status:'ok', ...result });

  } catch (err) {
    Logger.log('Error: ' + err.message + '\n' + err.stack);
    return jsonResponse({ status:'error', message: err.message });
  }
}

// ── Handle GET (for future data fetching) ───────────────────────
function doGet(e) {
  try {
    const action = e.parameter.action;
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (action === 'ping') {
      return jsonResponse({ status:'ok', message:'Trade Manager API v1.0 running', timestamp: new Date().toISOString() });
    }

    return jsonResponse({ status:'ok', message:'API ready' });
  } catch(err) {
    return jsonResponse({ status:'error', message: err.message });
  }
}

// ── Purchase ─────────────────────────────────────────────────────
function handlePurchase(ss, data) {
  const sheet = getOrCreate(ss, SHEETS.PURCHASE, COLS.PURCHASE);
  const ts    = new Date().toLocaleString('en-IN');
  let count   = 0;

  (data.rows || []).forEach(row => {
    sheet.appendRow([
      ts,
      data._user || '',
      data.date,
      data.category,
      data.vendor,
      row.itemName,
      toNum(row.weight),
      toNum(row.lessWeight),
      toNum(row.netWeight),
      toNum(row.fine),
      toNum(row.purity),
      toInt(row.pieces),
      toInt(row.photoCount),
    ]);
    count++;
  });

  autoFormat(sheet);
  return { rowsAdded: count };
}

// ── Sales ────────────────────────────────────────────────────────
function handleSales(ss, data) {
  const sheet = getOrCreate(ss, SHEETS.SALES, COLS.SALES);
  sheet.appendRow([
    new Date().toLocaleString('en-IN'),
    data._user || '',
    data.date,
    data.category,
    data.item,
    toNum(data.weight),
    toNum(data.lessWeight),
    toNum(data.netWeight),
    toInt(data.pieces),
    toNum(data.amount),
    data.remarks || '',
  ]);
  autoFormat(sheet);
  return { rowsAdded: 1 };
}

// ── Vendor Bhav Cut ───────────────────────────────────────────────
function handleVendorBhav(ss, data) {
  const sheet = getOrCreate(ss, SHEETS.VENDOR_BHAV, COLS.VENDOR_BHAV);
  sheet.appendRow([
    new Date().toLocaleString('en-IN'),
    data._user || '',
    data.date,
    data.category,
    data.vendor,
    toNum(data.fineWeight),
    toNum(data.rate),
    toNum(data.amount),
    toNum(data.amountGiven),
    data.remarks || '',
  ]);
  autoFormat(sheet);
  return { rowsAdded: 1 };
}

// ── Item Master ───────────────────────────────────────────────────
function handleItemMaster(ss, data) {
  const sheet = getOrCreate(ss, SHEETS.ITEM_MASTER, COLS.ITEM_MASTER);
  sheet.appendRow([
    new Date().toLocaleString('en-IN'),
    data._user || '',
    data.action || 'add',
    data.category,
    data.name,
    toNum(data.weight),
    toNum(data.dabbaWeight),
    toNum(data.totalWeight),
    data.description || '',
  ]);
  autoFormat(sheet);
  return { rowsAdded: 1 };
}

// ── Vendor Master ─────────────────────────────────────────────────
function handleVendorMaster(ss, data) {
  const sheet = getOrCreate(ss, SHEETS.VENDOR_MASTER, COLS.VENDOR_MASTER);
  sheet.appendRow([
    new Date().toLocaleString('en-IN'),
    data._user || '',
    data.action || 'add',
    data.category,
    data.name,
    toNum(data.openingFine),
    toNum(data.openingAmount),
    data.lastBillDate || '',
    data.notes || '',
  ]);
  autoFormat(sheet);
  return { rowsAdded: 1 };
}

// ── Audit Log ─────────────────────────────────────────────────────
function logAudit(ss, user, uid, form, action, details) {
  try {
    const sheet = getOrCreate(ss, SHEETS.AUDIT_LOG, COLS.AUDIT_LOG);
    sheet.appendRow([new Date().toLocaleString('en-IN'), user, uid, form, action, details]);
  } catch(e) { /* Silent fail for audit */ }
}

// ── Helpers ───────────────────────────────────────────────────────
function getOrCreate(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    const hRange = sheet.getRange(1, 1, 1, headers.length);
    hRange.setValues([headers]);
    hRange.setBackground('#1E1A08')
          .setFontColor('#F0C040')
          .setFontWeight('bold')
          .setFontSize(11);
    sheet.setFrozenRows(1);
    sheet.setFrozenColumns(1);
    // Set column widths
    sheet.setColumnWidth(1, 160); // Timestamp
    sheet.setColumnWidth(2, 120); // User
    for (let c = 3; c <= headers.length; c++) {
      sheet.setColumnWidth(c, 120);
    }
    sheet.getRange(1,1,1,headers.length).createFilter();
    SpreadsheetApp.flush();
  }
  return sheet;
}

function autoFormat(sheet) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const dataRange = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn());
  // Alternate row shading
  const rule1 = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=MOD(ROW(),2)=0')
    .setBackground('#FBF5E0')
    .setRanges([dataRange]).build();
  sheet.setConditionalFormatRules([rule1]);
}

function toNum(v) { return parseFloat(v) || 0; }
function toInt(v) { return parseInt(v)   || 0; }
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
