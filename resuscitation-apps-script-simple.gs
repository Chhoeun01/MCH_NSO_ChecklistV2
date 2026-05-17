function testSetup() {
  var spreadsheet = SpreadsheetApp.openById("1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0");
  var sheet = spreadsheet.getSheetByName("Resuscitation Checklist");
  if (!sheet) {
    sheet = spreadsheet.insertSheet("Resuscitation Checklist");
  }

  var headers = [
    "Saved At",
    "Date of Submit",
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
  ];

  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  sheet.getRange(1, 1, 1, headers.length).setBackground("#dff3ef");
  sheet.setFrozenRows(1);
  return "Setup complete";
}

function doPost(e) {
  var result = { ok: true };
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.action === "save") {
      saveResuscitationChecklist(data.record);
      result.message = "Saved";
    } else if (data.action === "delete") {
      deleteResuscitationChecklist(data.id);
      result.message = "Deleted";
    } else {
      result.ok = false;
      result.message = "Unknown action";
    }
  } catch (err) {
    result.ok = false;
    result.message = String(err);
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var callback = e && e.parameter && e.parameter.callback ? e.parameter.callback : "";
  var result = { ok: true, records: [] };

  try {
    result.records = readResuscitationChecklists();
  } catch (err) {
    result.ok = false;
    result.message = String(err);
  }

  if (callback) {
    return ContentService
      .createTextOutput(callback + "(" + JSON.stringify(result) + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function getResuscitationSheet() {
  var spreadsheet = SpreadsheetApp.openById("1z8qHYP4VNwWHUoS16NZ9QW12T7HgYO3nu9VYT9bWpv0");
  var sheet = spreadsheet.getSheetByName("Resuscitation Checklist");
  if (!sheet) {
    sheet = spreadsheet.insertSheet("Resuscitation Checklist");
  }
  return sheet;
}

function saveResuscitationChecklist(record) {
  if (!record || !record.id) {
    throw new Error("Missing record");
  }

  deleteResuscitationChecklist(record.id);

  var sheet = getResuscitationSheet();
  var rows = [];
  var items = record.items || [];

  for (var i = 0; i < items.length; i++) {
    rows.push([
      record.savedAt || new Date().toISOString(),
      record.submitDate || "",
      record.id,
      record.month || "",
      record.year || "",
      record.room || "",
      record.signName || "",
      record.generalNotes || "",
      items[i].section || "",
      items[i].no || "",
      items[i].item || "",
      items[i].amount || "",
      items[i].dayChecked ? "Yes" : "No",
      items[i].dayRemark || "",
      items[i].nightChecked ? "Yes" : "No",
      items[i].nightRemark || ""
    ]);
  }

  if (rows.length > 0) {
    sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
  }
}

function deleteResuscitationChecklist(id) {
  if (!id) {
    return;
  }

  var sheet = getResuscitationSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return;
  }

  var ids = sheet.getRange(2, 1, lastRow - 1, Math.max(3, sheet.getLastColumn())).getValues();
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][1]) === String(id) || String(ids[i][2]) === String(id)) {
      sheet.deleteRow(i + 2);
    }
  }
}

function readResuscitationChecklists() {
  var sheet = getResuscitationSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    return [];
  }

  var values = sheet.getRange(2, 1, lastRow - 1, Math.max(15, sheet.getLastColumn())).getValues();
  var map = {};

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    var hasSubmitDate = sheet.getLastColumn() >= 16;
    var id = String(hasSubmitDate ? row[2] || "" : row[1] || "");
    if (!id) {
      continue;
    }

    if (!map[id]) {
      map[id] = {
        id: id,
        savedAt: formatResuscitationDate(row[0]),
        submitDate: hasSubmitDate ? row[1] || "" : "",
        month: row[hasSubmitDate ? 3 : 2] || "",
        year: row[hasSubmitDate ? 4 : 3] || "",
        room: row[hasSubmitDate ? 5 : 4] || "",
        signName: row[hasSubmitDate ? 6 : 5] || "",
        generalNotes: row[hasSubmitDate ? 7 : 6] || "",
        items: []
      };
    }

    map[id].items.push({
      section: row[hasSubmitDate ? 8 : 7] || "",
      no: row[hasSubmitDate ? 9 : 8] || "",
      item: row[hasSubmitDate ? 10 : 9] || "",
      amount: row[hasSubmitDate ? 11 : 10] || "",
      dayChecked: row[hasSubmitDate ? 12 : 11] === "Yes",
      dayRemark: row[hasSubmitDate ? 13 : 12] || "",
      nightChecked: row[hasSubmitDate ? 14 : 13] === "Yes",
      nightRemark: row[hasSubmitDate ? 15 : 14] || ""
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

function formatResuscitationDate(value) {
  if (Object.prototype.toString.call(value) === "[object Date]") {
    return value.toISOString();
  }
  return value || "";
}
