#!/usr/bin/env node
// Fetches recent FC Barcelona (men's first team) news via Google News RSS
// and sends a deduped top-5 digest to Telegram.
'use strict';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const DRY_RUN = process.env.DRY_RUN === '1';

const MAX_ITEMS = 5;
const MAX_AGE_DAYS = 1; // today or up to 1 day ago
const DUPLICATE_SIMILARITY_THRESHOLD = 0.6;

// Excludes FC Barcelona Femení, youth/academy, basketball, handball coverage.
const EXCLUDE_KEYWORDS = [
  'women', "women's", 'woman', 'femeni', 'femení', 'femenina', 'femenino',
  'youth', 'juvenil', 'juvenile', 'academy', 'cantera', 'masia',
  'u19', 'u18', 'u17', 'u16', 'sub-19', 'sub-18', 'sub-17', 'sub19', 'sub18', 'sub17',
  'basketball', 'baloncesto', 'bàsquet', 'basket',
  'handball', 'balonmano', 'handbol',
];

function buildQuery() {
  const include = '"FC Barcelona" (football OR soccer OR Barça OR Barca OR LaLiga OR "Champions League")';
  const exclude = '-women -femenino -femení -juvenil -youth -basketball -baloncesto -bàsquet -handball -balonmano';
  return `${include} ${exclude}`;
}

function rssUrl() {
  const q = encodeURIComponent(buildQuery());
  return `https://news.google.com/rss/search?q=${q}&hl=en-US&gl=US&ceid=US:en`;
}

async function fetchRss() {
  const res = await fetch(rssUrl(), { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`RSS fetch failed: ${res.status} ${res.statusText}`);
  return res.text();
}

function decodeXmlEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function stripHtml(str) {
  return decodeXmlEntities(str.replace(/<[^>]*>/g, '')).trim();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`);
  const match = block.match(re);
  if (!match) return null;
  return match[1].replace(/^<!\[CDATA\[/, '').replace(/\]\]>$/, '');
}

function parseItems(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let m;
  while ((m = itemRegex.exec(xml)) !== null) {
    const block = m[1];
    const title = extractTag(block, 'title');
    const link = extractTag(block, 'link');
    const pubDate = extractTag(block, 'pubDate');
    const source = extractTag(block, 'source');
    if (title && link && pubDate) {
      const date = new Date(pubDate);
      if (!Number.isNaN(date.getTime())) {
        items.push({
          title: stripHtml(title),
          link: stripHtml(link),
          pubDate: date,
          source: source ? stripHtml(source) : '',
        });
      }
    }
  }
  return items;
}

function isExcluded(title) {
  const lower = title.toLowerCase();
  return EXCLUDE_KEYWORDS.some((kw) => lower.includes(kw));
}

function isRecent(pubDate, now) {
  const ageMs = now - pubDate.getTime();
  const maxAgeMs = (MAX_AGE_DAYS + 1) * 24 * 60 * 60 * 1000;
  return ageMs >= 0 && ageMs <= maxAgeMs;
}

function normalizeTitle(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(' ');
}

function similarity(normA, normB) {
  const setA = new Set(normA.split(' '));
  const setB = new Set(normB.split(' '));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) if (setB.has(w)) intersection++;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

function dedupe(items) {
  const kept = [];
  for (const item of items) {
    const norm = normalizeTitle(item.title);
    const isDup = kept.some((k) => similarity(norm, normalizeTitle(k.title)) > DUPLICATE_SIMILARITY_THRESHOLD);
    if (!isDup) kept.push(item);
  }
  return kept;
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatMessage(items) {
  const dateStr = new Date().toISOString().slice(0, 10);
  const lines = [`<b>⚽ FC Barcelona 뉴스 (${dateStr})</b>`, ''];
  items.forEach((item, idx) => {
    const title = escapeHtml(item.title);
    const link = escapeHtml(item.link);
    const source = item.source ? ` — <i>${escapeHtml(item.source)}</i>` : '';
    lines.push(`${idx + 1}. <a href="${link}">${title}</a>${source}`);
  });
  return lines.join('\n');
}

async function sendTelegram(text) {
  const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram send failed: ${JSON.stringify(data)}`);
  return data;
}

async function main() {
  if (!DRY_RUN && (!BOT_TOKEN || !CHAT_ID)) {
    console.error('Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID env vars (set DRY_RUN=1 to test without sending).');
    process.exit(1);
  }

  const now = Date.now();
  const xml = await fetchRss();
  let items = parseItems(xml);
  items = items.filter((i) => isRecent(i.pubDate, now) && !isExcluded(i.title));
  items.sort((a, b) => b.pubDate - a.pubDate);
  items = dedupe(items);
  items = items.slice(0, MAX_ITEMS);

  if (items.length === 0) {
    console.log('No recent FC Barcelona news found.');
    if (!DRY_RUN) await sendTelegram('오늘은 FC 바르셀로나 관련 새 뉴스가 없습니다.');
    return;
  }

  const message = formatMessage(items);
  if (DRY_RUN) {
    console.log('--- DRY RUN: message that would be sent ---');
    console.log(message);
    console.log(`--- ${items.length} item(s) ---`);
    return;
  }

  await sendTelegram(message);
  console.log(`Sent ${items.length} news items to Telegram.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { parseItems, isExcluded, isRecent, dedupe, formatMessage, normalizeTitle, similarity };
