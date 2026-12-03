export const QA_SHEET_ID = '1fuqVVTYtO0u1HOGh5er2GM0slp4kYLnCqGlo19iTteQ';
export const QA_SHEET_URL =
  'https://docs.google.com/spreadsheets/d/1fuqVVTYtO0u1HOGh5er2GM0slp4kYLnCqGlo19iTteQ/edit?usp=sharing';
const QA_SHEET_CSV_URL =
  `https://docs.google.com/spreadsheets/d/${QA_SHEET_ID}/gviz/tq?tqx=out:csv`;

const QA_WEBHOOK_KEY = 'aws_scd_2026_qa_webhook_v1';
const QA_LOCAL_SUBMISSIONS_KEY = 'aws_scd_2026_qa_submissions_v1';
const QA_EVENT = 'scd-qa-updated';

export const APPS_SCRIPT_CODE = `const SHEET_ID = '${QA_SHEET_ID}';

function doGet() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheets()[0];
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, count: 0, rows: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const values = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
  const rows = [];
  for (let i = 0; i < values.length; i++) {
    const r = values[i];
    if (!r[0] && !r[1] && !r[2] && !r[3] && !r[4]) continue;
    rows.push({
      rowNumber: i + 2,
      timestamp: r[0] ? String(r[0]) : '',
      name: r[1] ? String(r[1]) : '',
      contact: r[2] ? String(r[2]) : '',
      email: r[3] ? String(r[3]) : '',
      question: r[4] ? String(r[4]) : ''
    });
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, count: rows.length, rows: rows.reverse() }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const sheet = ss.getSheets()[0];
  const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

  if (body.action === 'delete') {
    const lastRow = sheet.getLastRow();
    let target = Number(body.rowNumber) || 0;
    if (target >= 2 && target <= lastRow) {
      const check = sheet.getRange(target, 1, 1, 5).getValues()[0];
      const matches = (!body.email || String(check[3]) === String(body.email)) &&
                      (!body.question || String(check[4]) === String(body.question));
      if (!matches) target = 0;
    } else {
      target = 0;
    }
    if (!target && lastRow >= 2) {
      const all = sheet.getRange(2, 1, lastRow - 1, 5).getValues();
      for (let i = all.length - 1; i >= 0; i--) {
        if (String(all[i][3]) === String(body.email || '') && String(all[i][4]) === String(body.question || '')) {
          target = i + 2;
          break;
        }
      }
    }
    if (target >= 2) {
      sheet.deleteRow(target);
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, deleted: true, count: Math.max(0, sheet.getLastRow() - 1) }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: 'Row not found' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Timestamp', 'Name', 'Contact Number', 'Email', 'Question']);
  }
  sheet.appendRow([
    new Date().toISOString(),
    body.name || '',
    body.contact || '',
    body.email || '',
    body.question || ''
  ]);
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, count: Math.max(0, sheet.getLastRow() - 1) }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export function getQaWebhookUrl() {
  try {
    const saved = window.localStorage.getItem(QA_WEBHOOK_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch { }
  return (import.meta.env.VITE_QA_SHEET_WEBHOOK_URL || '').trim();
}

export function saveQaWebhookUrl(url) {
  const clean = (url || '').trim();
  if (!clean) {
    window.localStorage.removeItem(QA_WEBHOOK_KEY);
    window.dispatchEvent(new CustomEvent(QA_EVENT));
    return '';
  }
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    throw new Error('Please enter a valid https:// Google Apps Script Web App URL.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Webhook URL must start with https://');
  }
  window.localStorage.setItem(QA_WEBHOOK_KEY, clean);
  window.dispatchEvent(new CustomEvent(QA_EVENT));
  return clean;
}

export function loadLocalQaSubmissions() {
  try {
    const raw = window.localStorage.getItem(QA_LOCAL_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalQaSubmissions(list) {
  window.localStorage.setItem(QA_LOCAL_SUBMISSIONS_KEY, JSON.stringify(list.slice(0, 100)));
  window.dispatchEvent(new CustomEvent(QA_EVENT));
}

export function deleteLocalQaSubmission(id) {
  const next = loadLocalQaSubmissions().filter((item) => item.id !== id);
  saveLocalQaSubmissions(next);
  return next;
}

export function subscribeQaUpdates(onChange) {
  const handler = () => onChange();
  window.addEventListener(QA_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(QA_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

function parseCsvRows(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (lines.length <= 1) return [];
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    if (!cols.some(Boolean)) continue;
    rows.push({
      rowNumber: i + 1,
      timestamp: cols[0] || '',
      name: cols[1] || '',
      contact: cols[2] || '',
      email: cols[3] || '',
      question: cols[4] || '',
    });
  }
  return rows.reverse();
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 5500) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchSheetQuestionCount() {
  const webhookUrl = getQaWebhookUrl();
  const local = loadLocalQaSubmissions();

  if (webhookUrl) {
    try {
      const response = await fetchWithTimeout(webhookUrl, { method: 'GET' });
      if (response.ok) {
        const data = await response.json();
        if (typeof data?.count === 'number') {
          if (Array.isArray(data.rows)) {
            return {
              count: data.count,
              rows: data.rows,
              supportsRemoteDelete: true,
              source: 'apps-script',
              synced: true,
              error: '',
            };
          }
          // Older Apps Script deployed (count only): try public CSV for row preview
          let csvRows = [];
          try {
            const csvResp = await fetchWithTimeout(QA_SHEET_CSV_URL, { method: 'GET' });
            if (csvResp.ok) {
              const text = await csvResp.text();
              if (!text.trim().startsWith('<!DOCTYPE') && !text.trim().startsWith('<html')) {
                csvRows = parseCsvRows(text);
              }
            }
          } catch { }
          return {
            count: data.count,
            rows: csvRows,
            supportsRemoteDelete: false,
            source: 'apps-script',
            synced: true,
            error: '',
          };
        }
      }
    } catch {
      // Fall through to CSV / local fallback
    }
  }

  try {
    const csvResp = await fetchWithTimeout(QA_SHEET_CSV_URL, { method: 'GET' });
    if (csvResp.ok) {
      const text = await csvResp.text();
      if (!text.trim().startsWith('<!DOCTYPE') && !text.trim().startsWith('<html')) {
        const rows = parseCsvRows(text);
        return {
          count: rows.length,
          rows,
          supportsRemoteDelete: false,
          source: 'public-csv',
          synced: Boolean(webhookUrl),
          error: '',
        };
      }
    }
  } catch {
    // Sheet may require Apps Script endpoint
  }

  return {
    count: local.length,
    rows: [],
    supportsRemoteDelete: false,
    source: 'local',
    synced: false,
    error: webhookUrl
      ? 'Could not reach the Apps Script endpoint right now. Showing local count.'
      : 'Connect the Google Apps Script Web App URL below to sync live rows with your Google Sheet.',
  };
}

export async function deleteSheetQuestionRow(row) {
  const webhookUrl = getQaWebhookUrl();
  if (!webhookUrl) {
    throw new Error('Connect and save the Google Apps Script Web App URL first to delete rows from the Google Sheet.');
  }

  const payload = JSON.stringify({
    action: 'delete',
    rowNumber: row.rowNumber,
    timestamp: row.timestamp || '',
    email: row.email || '',
    question: row.question || '',
  });

  let deleted = false;
  try {
    const resp = await fetchWithTimeout(
      webhookUrl,
      {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload,
      },
      7000
    );
    if (resp.ok) {
      const data = await resp.json();
      if (data?.deleted) {
        deleted = true;
      } else if (data?.ok && !data?.deleted) {
        throw new Error(
          'Your deployed Apps Script does not have the delete handler yet. Copy the updated script and deploy a new version in Apps Script.'
        );
      } else {
        throw new Error(data?.error || 'Could not find that row in the Google Sheet.');
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message && !err.message.includes('Failed to fetch')) {
      throw err;
    }
    await fetchWithTimeout(
      webhookUrl,
      {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: payload,
      },
      7000
    );
    deleted = true;
  }

  if (deleted) {
    const remainingLocal = loadLocalQaSubmissions().filter(
      (item) => !(item.email === row.email && item.question === row.question)
    );
    saveLocalQaSubmissions(remainingLocal);
  }
  return deleted;
}

export async function submitQaQuestion({ name, contact, email, question }) {
  const cleanName = (name || '').trim();
  const cleanContact = (contact || '').trim();
  const cleanEmail = (email || '').trim();
  const cleanQuestion = (question || '').trim();

  if (!cleanName) throw new Error('Please enter your name.');
  if (!/^[+\d\s()-]{7,20}$/.test(cleanContact)) {
    throw new Error('Please enter a valid contact number.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (cleanQuestion.length < 5) {
    throw new Error('Please enter your question (at least 5 characters).');
  }

  const entry = {
    id: `qa-${Date.now().toString(36)}`,
    name: cleanName,
    contact: cleanContact,
    email: cleanEmail,
    question: cleanQuestion,
    createdAt: new Date().toISOString(),
    syncedToSheet: false,
  };

  const webhookUrl = getQaWebhookUrl();
  if (webhookUrl) {
    const payload = JSON.stringify({
      name: cleanName,
      contact: cleanContact,
      email: cleanEmail,
      question: cleanQuestion,
    });

    try {
      const resp = await fetchWithTimeout(
        webhookUrl,
        {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: payload,
        },
        7000
      );
      if (resp.ok) entry.syncedToSheet = true;
    } catch {
      await fetchWithTimeout(
        webhookUrl,
        {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: payload,
        },
        7000
      );
      entry.syncedToSheet = true;
    }
  }

  const existing = loadLocalQaSubmissions();
  saveLocalQaSubmissions([entry, ...existing]);
  return entry;
}


const QA_DONE_KEY = 'aws_scd_2026_qa_done_v1';

export function getQaItemKey(item) {
  if (!item) return '';
  if (item.id) return String(item.id);
  return [
    (item.timestamp || '').trim(),
    (item.email || '').trim().toLowerCase(),
    (item.question || '').trim(),
  ].join('|');
}

export function loadDoneQaKeys() {
  try {
    const raw = window.localStorage.getItem(QA_DONE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDoneQaKeys(keys) {
  const unique = Array.from(new Set(keys)).slice(-300);
  window.localStorage.setItem(QA_DONE_KEY, JSON.stringify(unique));
  window.dispatchEvent(new CustomEvent(QA_EVENT));
  return unique;
}

export function markQaDone(item) {
  const key = getQaItemKey(item);
  if (!key) return loadDoneQaKeys();
  const current = loadDoneQaKeys();
  if (current.includes(key)) return current;
  return saveDoneQaKeys([...current, key]);
}

export function toggleQaDone(item) {
  const key = getQaItemKey(item);
  if (!key) return loadDoneQaKeys();
  const current = loadDoneQaKeys();
  if (current.includes(key)) {
    return saveDoneQaKeys(current.filter((k) => k !== key));
  }
  return saveDoneQaKeys([...current, key]);
}

export function clearDoneQaKeys() {
  window.localStorage.removeItem(QA_DONE_KEY);
  window.dispatchEvent(new CustomEvent(QA_EVENT));
  return [];
}
