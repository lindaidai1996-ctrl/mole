#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const sessionId = input.session_id;
if (!sessionId) process.exit(0);

const moleDir = path.join(process.env.HOME || process.env.USERPROFILE, '.mole');
const pendingDir = path.join(moleDir, 'pending');
fs.mkdirSync(pendingDir, { recursive: true });

const preview = (input.prompt || '').slice(0, 30);
const data = {
  start: Date.now(),
  ts: new Date().toISOString(),
  preview,
  project: input.cwd || ''
};

fs.writeFileSync(path.join(pendingDir, sessionId + '.json'), JSON.stringify(data));
