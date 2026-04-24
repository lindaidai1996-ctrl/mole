#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const moleDir = path.join(process.env.HOME || process.env.USERPROFILE, '.mole');
const dataFile = path.join(moleDir, 'data.jsonl');

// ── helpers ──

function loadRecords() {
  if (!fs.existsSync(dataFile)) return [];
  return fs.readFileSync(dataFile, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map(line => JSON.parse(line));
}

function pad(s, n) { return String(s).padStart(n); }

function fmtDuration(secs) {
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = Math.round(secs % 60);
  if (h > 0) return `${h}小时${pad(m, 2)}分${pad(s, 2)}秒`;
  if (m > 0) return `${m}分${pad(s, 2)}秒`;
  return `${s}秒`;
}

function dateStr(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toLocalDate(isoStr) {
  return new Date(isoStr);
}

function getDatePart(isoStr) {
  return dateStr(toLocalDate(isoStr));
}

function getHour(isoStr) {
  return toLocalDate(isoStr).getHours();
}

function getTimePart(isoStr) {
  const d = toLocalDate(isoStr);
  return `${pad(d.getHours(), 2)}:${pad(d.getMinutes(), 2)}`;
}

function getMondayOfWeek(d) {
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const mon = new Date(d);
  mon.setDate(diff);
  return mon;
}

function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

// ── stats ──

function calcStats(records) {
  let total = 0;
  for (const r of records) total += r.duration;
  return { total, count: records.length };
}

function periodRecords(records, minH, maxH) {
  return records.filter(r => {
    const h = getHour(r.ts);
    return h >= minH && h < maxH;
  });
}

function printLine() {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

function printPeriod(label, records) {
  if (records.length === 0) return;
  const { total, count } = calcStats(records);
  console.log(`${label}: ${fmtDuration(total).padStart(12)} (${count}次)`);
}

function printRecent(records, n) {
  const recent = records.slice(-n);
  if (recent.length === 0) return;
  console.log('');
  console.log(`最近${Math.min(n, recent.length)}次:`);
  for (const r of recent) {
    const t = getTimePart(r.ts);
    const d = r.duration.toFixed(1).padStart(6);
    console.log(`  ${t}  ${d}s  ${r.prompt_preview}`);
  }
}

function printDayReport(title, dateLabel, records) {
  console.log(`🐟 摸了么 — ${title} (${dateLabel})`);
  printLine();

  if (records.length === 0) {
    console.log('这天没有摸鱼记录~');
    return;
  }

  printPeriod('上午 (06:00-12:00)', periodRecords(records, 6, 12));
  printPeriod('下午 (12:00-18:00)', periodRecords(records, 12, 18));
  printPeriod('晚上 (18:00-24:00)', periodRecords(records, 18, 24));
  printPeriod('凌晨 (00:00-06:00)', periodRecords(records, 0, 6));

  printLine();
  const { total, count } = calcStats(records);
  console.log(`全天合计: ${fmtDuration(total)} (${count}次)`);
  if (count > 0) {
    console.log(`平均每次: ${fmtDuration(total / count)}`);
  }

  printRecent(records, 5);
}

// ── commands ──

function cmdToday() {
  const all = loadRecords();
  const d = dateStr(new Date());
  const records = all.filter(r => getDatePart(r.ts) === d);
  printDayReport('今日摸鱼报告', d, records);
}

function cmdYesterday() {
  const all = loadRecords();
  const d = dateStr(addDays(new Date(), -1));
  const records = all.filter(r => getDatePart(r.ts) === d);
  printDayReport('昨日摸鱼报告', d, records);
}

function cmdWeek() {
  const all = loadRecords();
  const today = new Date();
  const monday = getMondayOfWeek(today);
  const startStr = dateStr(monday);
  const endStr = dateStr(today);

  const records = all.filter(r => {
    const d = getDatePart(r.ts);
    return d >= startStr && d <= endStr;
  });

  console.log(`🐟 摸了么 — 本周摸鱼报告 (${startStr} ~ ${endStr})`);
  printLine();

  if (records.length === 0) {
    console.log('本周还没有摸鱼记录~');
    return;
  }

  let cur = new Date(monday);
  while (dateStr(cur) <= endStr) {
    const ds = dateStr(cur);
    const dayRecs = records.filter(r => getDatePart(r.ts) === ds);
    if (dayRecs.length > 0) {
      const { total, count } = calcStats(dayRecs);
      const wd = '周' + WEEKDAYS[cur.getDay()];
      console.log(`${ds} (${wd}): ${fmtDuration(total).padStart(12)} (${count}次)`);
    }
    cur = addDays(cur, 1);
  }

  printLine();
  const { total, count } = calcStats(records);
  console.log(`本周合计: ${fmtDuration(total)} (${count}次)`);
  if (count > 0) {
    console.log(`平均每次: ${fmtDuration(total / count)}`);
  }
}

function cmdHistory(n) {
  const all = loadRecords();
  const records = all.slice(-n);

  if (records.length === 0) {
    console.log('还没有摸鱼记录哦~ 先用 Claude Code 聊几句吧 🐟');
    return;
  }

  console.log(`🐟 摸了么 — 最近${records.length}条记录`);
  printLine();

  for (const r of records) {
    const dt = getDatePart(r.ts) + ' ' + getTimePart(r.ts);
    const d = r.duration.toFixed(1).padStart(6);
    console.log(`  ${dt}  ${d}s  ${r.prompt_preview}`);
  }

  printLine();
  const { total, count } = calcStats(records);
  console.log(`合计: ${fmtDuration(total)} (${count}次)`);
}

function cmdTotal() {
  const all = loadRecords();

  if (all.length === 0) {
    console.log('还没有摸鱼记录哦~ 先用 Claude Code 聊几句吧 🐟');
    return;
  }

  console.log('🐟 摸了么 — 全部摸鱼统计');
  printLine();

  const { total, count } = calcStats(all);
  console.log(`总计: ${fmtDuration(total)} (${count}次)`);
  if (count > 0) {
    console.log(`平均每次: ${fmtDuration(total / count)}`);
  }

  const first = getDatePart(all[0].ts);
  const last = getDatePart(all[all.length - 1].ts);
  console.log('');
  console.log(`记录范围: ${first} ~ ${last}`);
}

function cmdHelp() {
  console.log('🐟 摸了么 (mole) — Claude Code 摸鱼时间统计');
  console.log('');
  console.log('用法: mole [命令]');
  console.log('');
  console.log('命令:');
  console.log('  today        今日统计 (默认)');
  console.log('  yesterday    昨日统计');
  console.log('  week         本周统计');
  console.log('  history [N]  最近 N 条记录 (默认20)');
  console.log('  total        全部统计');
  console.log('  help         显示帮助');
}

// ── main ──

const args = process.argv.slice(2);
const cmd = args[0] || 'today';

switch (cmd) {
  case 'today':     cmdToday(); break;
  case 'yesterday': cmdYesterday(); break;
  case 'week':      cmdWeek(); break;
  case 'history':   cmdHistory(parseInt(args[1]) || 20); break;
  case 'total':     cmdTotal(); break;
  case 'help': case '--help': case '-h': cmdHelp(); break;
  default:
    console.log(`未知命令: ${cmd}`);
    cmdHelp();
    process.exit(1);
}
