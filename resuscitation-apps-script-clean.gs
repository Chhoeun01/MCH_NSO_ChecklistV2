function resusConfig() {
  return {
    sheetId: "1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0",
    sheetName: "Resuscitation Checklist",
    headers: [
      "Saved At",
      "Checklist ID",
      "Month",
      "Year",
      "Room",
      "Sign Name",
      "General Notes",
      "Section",
      "No",
      "Item",
      "Amount",
      "Day Check",
      "Day Remark",
      "Night Check",
      "Night Remark"
    ]
  };
}

function testSetup() {
  var sheet = resusGetSheet();
  resusEnsureHeader(sheet);
  return "Resuscitation checklist setup ready.";
}

function doGet(e) {
  var callback = e && e.parameter ? e.parameter.callback : "";
  var action = e && e.parameter ? e.parameter.action : "list";
  var payload = { ok: true, action: action };

  try {
    if (action === "list") {
      payload.records = resusReadRecords();
    }
  } catch (error) {
    payload = { ok: false, error: String(error) };
  }

  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + JSON.stringify(payload) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var payload = resusParsePayload(e);
  var result = { ok: true };

  try {
    if (payload.action === "save") {
      resusDeleteRecord(payload.record.id);
      resusAppendRecord(payload.record);
      result.record = payload.record;
    } else if (payload.action === "delete") {
      resusDeleteRecord(payload.id);
      result.deleted = payload.id;
    } else {
      result.ok = false;
      result.error = "Unknown action";
    }
  } catch (error) {
    result = { ok: false, error: String(error) };
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function resusParsePayload(e) {
  if (e && e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }
  return {};
}

function resusGetSheet() {
  var config = resusConfig();
  var spreadsheet = SpreadsheetApp.openById(config.sheetId);
  var sheet = spreadsheet.getSheetByName(config.sheetName);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(config.sheetName);
  }
  resusEnsureHeader(sheet);
  return sheet;
}

function resusEnsureHeader(sheet) {
  var headers = resusConfig().headers;
  var range = sheet.getRange(1, 1, 1, headers.length);
  var current = range.getValues()[0];
  var needsHeader = current.join("") === "" || current[0] !== headers[0];
  if (needsHeader) {
    range.setValues([headers]);
    range.setFontWeight("bold");
    range.setBackground("#dff3ef");
    sheet.setFrozenRows(1);
  }
}

function resusAppendRecord(record) {
  if (!record || !record.id) {
    throw new Error("Missing checklist record.");
  }
  var sheet = resusGetSheet();
  var rows = [];
  var items = record.items || [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    rows.push([
      record.savedAt || new Date().toISOString(),
      record.id,
      record.month || "",
      record.year || "",
      record.room || "",
      record.signName || "",
      record.generalNotes || "",
      item.section || "",
      item.no || "",
      item.item || "",
      item.amount || "",
      item.dayChecked ? "Yes" : "No",
      item.dayRemark || "",
      item.nightChecked ? "Yes" : "No",
      item.nightRemark || ""
    ]);
  }
  if (rows.length) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
}

function resusDeleteRecord(id) {
  if (!id) {
    return;
  }
  var sheet = resusGetSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return;
  }
  var values = sheet.getRange(2, 2, lastRow - 1, 1).getValues();
  for (var i = values.length - 1; i >= 0; i--) {
    if (String(values[i][0]) === String(id)) {
      sheet.deleteRow(i + 2);
    }
  }
}

function resusReadRecords() {
  var sheet = resusGetSheet();
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow < 2) {
    return [];
  }

  var values = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  var map = {};
  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var id = String(row[1] || "");
    if (!id) {
      continue;
    }
    if (!map[id]) {
      map[id] = {
        id: id,
        savedAt: resusDateToIso(row[0]),
        month: row[2] || "",
        year: row[3] || "",
        room: row[4] || "",
        signName: row[5] || "",
        generalNotes: row[6] || "",
        items: []
      };
    }
    map[id].items.push({
      section: row[7] || "",
      no: row[8] || "",
      item: row[9] || "",
      amount: row[10] || "",
      dayChecked: row[11] === "Yes" || row[11] === true,
      dayRemark: row[12] || "",
      nightChecked: row[13] === "Yes" || row[13] === true,
      nightRemark: row[14] || ""
    });
  }

  var records = [];
  for (var key in map) {
    records.push(map[key]);
  }
  records.sort(function(a, b) {
    return new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime();
  });
  return records;
}

function resusDateToIso(value) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return value.toISOString();
  }
  return value || "";
}
