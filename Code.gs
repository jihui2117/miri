const SECRET_KEY = ""; // 원하면 나만의 비밀키를 입력하세요 (예: "my-secret-123")

function checkAuth_(key) {
  return !SECRET_KEY || SECRET_KEY === String(key || "");
}

function getOrCreateSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
  }
  return sh;
}

function formatMonthCell_(val) {
  if (val instanceof Date && !isNaN(val.getTime())) {
    return Utilities.formatDate(val, Session.getScriptTimeZone(), "yyyy-MM");
  }
  const s = String(val || "").trim();
  if (/^\d{4}-\d{2}$/.test(s)) return s;
  const d = new Date(s);
  if (!isNaN(d.getTime())) {
    return Utilities.formatDate(d, Session.getScriptTimeZone(), "yyyy-MM");
  }
  return s;
}

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  const key = (e && e.parameter && e.parameter.key) || "";
  if (!checkAuth_(key)) return jsonOut_({ ok: false, error: "unauthorized" });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const itemSh = getOrCreateSheet_(ss, "Items", ["id","month","name","price","qty","tags","priority","status","memo","url","createdAt"]);
  const subSh = getOrCreateSheet_(ss, "Subscriptions", ["id","name","price","cycle","billingDay","tags","memo","url","active","createdAt"]);
  const budSh = getOrCreateSheet_(ss, "Budgets", ["month","amount"]);

  const items = itemSh.getDataRange().getValues().slice(1).filter(r => r[0]).map(r => ({
    id: String(r[0]), month: formatMonthCell_(r[1]), name: String(r[2]),
    price: Number(r[3]) || 0, qty: Number(r[4]) || 1,
    tags: r[5] ? String(r[5]).split(",").map(s => s.trim()).filter(Boolean) : [],
    priority: String(r[6] || "mid"), status: String(r[7] || "planned"),
    memo: String(r[8] || ""), url: String(r[9] || ""), createdAt: Number(r[10]) || Date.now()
  }));

  const subscriptions = subSh.getDataRange().getValues().slice(1).filter(r => r[0]).map(r => ({
    id: String(r[0]), name: String(r[1]), price: Number(r[2]) || 0,
    cycle: String(r[3] || "monthly"), billingDay: Number(r[4]) || 1,
    tags: r[5] ? String(r[5]).split(",").map(s => s.trim()).filter(Boolean) : [],
    memo: String(r[6] || ""), url: String(r[7] || ""),
    active: String(r[8]) !== "false" && r[8] !== false, createdAt: Number(r[9]) || Date.now()
  }));

  const budgets = {};
  budSh.getDataRange().getValues().slice(1).filter(r => r[0]).forEach(r => {
    const mk = formatMonthCell_(r[0]);
    if (mk) budgets[mk] = Number(r[1]) || 0;
  });

  return jsonOut_({ ok: true, data: { budgets: budgets, items: items, subscriptions: subscriptions } });
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    if (!checkAuth_(body.key)) return jsonOut_({ ok: false, error: "unauthorized" });
    const data = body.data || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    const itemSh = getOrCreateSheet_(ss, "Items", ["id","month","name","price","qty","tags","priority","status","memo","url","createdAt"]);
    itemSh.clearContents();
    const itemRows = [["id","month","name","price","qty","tags","priority","status","memo","url","createdAt"]];
    (data.items || []).forEach(it => {
      itemRows.push([it.id, formatMonthCell_(it.month), it.name, it.price, it.qty, (it.tags || []).join(","), it.priority, it.status, it.memo || "", it.url || "", it.createdAt || Date.now()]);
    });
    const itemRange = itemSh.getRange(1, 1, itemRows.length, itemRows[0].length);
    itemSh.getRange(1, 2, itemRows.length, 1).setNumberFormat("@");
    itemRange.setValues(itemRows);

    const subSh = getOrCreateSheet_(ss, "Subscriptions", ["id","name","price","cycle","billingDay","tags","memo","url","active","createdAt"]);
    subSh.clearContents();
    const subRows = [["id","name","price","cycle","billingDay","tags","memo","url","active","createdAt"]];
    (data.subscriptions || []).forEach(s => {
      subRows.push([s.id, s.name, s.price, s.cycle || "monthly", s.billingDay || 1, (s.tags || []).join(","), s.memo || "", s.url || "", s.active !== false, s.createdAt || Date.now()]);
    });
    subSh.getRange(1, 1, subRows.length, subRows[0].length).setValues(subRows);

    const budSh = getOrCreateSheet_(ss, "Budgets", ["month","amount"]);
    budSh.clearContents();
    const budRows = [["month","amount"]];
    Object.keys(data.budgets || {}).forEach(m => budRows.push([formatMonthCell_(m), data.budgets[m]]));
    budSh.getRange(1, 1, budRows.length, 1).setNumberFormat("@");
    budSh.getRange(1, 1, budRows.length, 2).setValues(budRows);

    return jsonOut_({ ok: true });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}
