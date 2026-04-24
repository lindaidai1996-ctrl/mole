#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const sessionId = input.session_id;
if (!sessionId) process.exit(0);

const moleDir = path.join(process.env.HOME || process.env.USERPROFILE, '.mole');
const pendingFile = path.join(moleDir, 'pending', sessionId + '.json');
const dataFile = path.join(moleDir, 'data.jsonl');

if (!fs.existsSync(pendingFile)) process.exit(0);

const pending = JSON.parse(fs.readFileSync(pendingFile, 'utf8'));
const duration = ((Date.now() - pending.start) / 1000).toFixed(1);

const record = {
  ts: new Date().toISOString(),
  duration: parseFloat(duration),
  prompt_preview: pending.preview,
  session: sessionId,
  project: pending.project
};

fs.appendFileSync(dataFile, JSON.stringify(record) + '\n');
fs.unlinkSync(pendingFile);
