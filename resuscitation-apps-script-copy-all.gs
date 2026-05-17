function testSetup() {
  var sh = getSheet();
  var h = ["Saved At","Date of Submit","Checklist ID","Month","Year","Room","Department","Shift","Sign Name","General Notes","Section","No","Item","Amount","Status","Remark"];
  sh.getRange(1, 1, 1, h.length).setValues([h]).setFontWeight("bold").setBackground("#dff3ef");
  sh.setFrozenRows(1);
  return "Setup complete";
}

function doPost(e) {
  var out = { ok: true };
  try {
    var data = JSON.parse(e.postData.contents || "{}");
    if (data.action === "save") saveRecord(data.record);
    if (data.action === "delete") deleteRecord(data.id);
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var out = { ok: true, records: [] };
  try {
    out.records = readRecords();
  } catch (err) {
    out = { ok: false, error: String(err), records: [] };
  }
  var cb = e && e.parameter && e.parameter.callback ? e.parameter.callback : "";
  if (cb) return ContentService.createTextOutput(cb + "(" + JSON.stringify(out) + ");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet() {
  var ss = SpreadsheetApp.openById("1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0");
  var sh = ss.getSheetByName("Resuscitation Checklist");
  return sh || ss.insertSheet("Resuscitation Checklist");
}

function saveRecord(r) {
  if (!r || !r.id) throw new Error("Missing record");
  deleteRecord(r.id);
  var sh = getSheet();
  var items = r.items || [];
  var rows = [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    rows.push([r.savedAt || new Date().toISOString(), r.submitDate || "", r.id, r.month || "", r.year || "", r.room || "", r.department || "", r.submitShift || "", r.signName || "", r.generalNotes || "", it.section || "", it.no || "", it.item || "", it.amount || "", it.dayChecked ? "Yes" : "No", it.dayRemark || ""]);
  }
  if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, 16).setValues(rows);
}

function deleteRecord(id) {
  if (!id) return;
  var sh = getSheet();
  var last = sh.getLastRow();
  if (last < 2) return;
  var ids = sh.getRange(2, 1, last - 1, Math.max(3, sh.getLastColumn())).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][1]) === String(id) || String(ids[i][2]) === String(id) || String(ids[i][3]) === String(id)) sh.deleteRow(i + 2);
  }
}

function readRecords() {
  var sh = getSheet();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, Math.max(15, sh.getLastColumn())).getValues();
  var map = {};
  for (var i = 0; i < v.length; i++) {
    var row = v[i], cols = sh.getLastColumn(), simpleStatusShift = cols === 16, simpleStatus = cols === 15, hasShift = cols >= 18, hasDepartment = cols >= 17 || simpleStatus || simpleStatusShift, hasSubmitDate = cols >= 15, id = String(simpleStatus || simpleStatusShift ? row[2] || "" : hasShift ? row[3] || "" : hasSubmitDate ? row[2] || "" : row[1] || "");
    if (!id) continue;
    if (!map[id]) map[id] = { id: id, savedAt: dateIso(row[0]), submitDate: row[1] || "", month: row[simpleStatus || simpleStatusShift ? 3 : hasShift ? 4 : hasSubmitDate ? 3 : 2] || "", year: row[simpleStatus || simpleStatusShift ? 4 : hasShift ? 5 : hasSubmitDate ? 4 : 3] || "", room: row[simpleStatus || simpleStatusShift ? 5 : hasShift ? 6 : hasSubmitDate ? 5 : 4] || "", department: row[simpleStatus || simpleStatusShift ? 6 : hasShift ? 7 : hasDepartment ? 6 : ""] || "", submitShift: simpleStatusShift ? row[7] || "" : "", signName: row[simpleStatusShift ? 8 : simpleStatus ? 7 : hasShift ? 8 : hasDepartment ? 7 : hasSubmitDate ? 6 : 5] || "", generalNotes: row[simpleStatusShift ? 9 : simpleStatus ? 8 : hasShift ? 9 : hasDepartment ? 8 : hasSubmitDate ? 7 : 6] || "", items: [] };
    map[id].items.push({ section: row[simpleStatusShift ? 10 : simpleStatus ? 9 : hasShift ? 10 : hasDepartment ? 9 : hasSubmitDate ? 8 : 7] || "", no: row[simpleStatusShift ? 11 : simpleStatus ? 10 : hasShift ? 11 : hasDepartment ? 10 : hasSubmitDate ? 9 : 8] || "", item: row[simpleStatusShift ? 12 : simpleStatus ? 11 : hasShift ? 12 : hasDepartment ? 11 : hasSubmitDate ? 10 : 9] || "", amount: row[simpleStatusShift ? 13 : simpleStatus ? 12 : hasShift ? 13 : hasDepartment ? 12 : hasSubmitDate ? 11 : 10] || "", dayChecked: row[simpleStatusShift ? 14 : simpleStatus ? 13 : hasShift ? 14 : hasDepartment ? 13 : hasSubmitDate ? 12 : 11] === "Yes", dayRemark: row[simpleStatusShift ? 15 : simpleStatus ? 14 : hasShift ? 15 : hasDepartment ? 14 : hasSubmitDate ? 13 : 12] || "", nightChecked: false, nightRemark: "" });
  }
  var records = [];
  for (var key in map) records.push(map[key]);
  records.sort(function(a, b) { return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(); });
  return records;
}

function dateIso(x) {
  if (Object.prototype.toString.call(x) === "[object Date]") return x.toISOString();
  return x || "";
}
