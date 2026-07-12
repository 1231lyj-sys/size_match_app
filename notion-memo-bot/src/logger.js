import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logDir = path.join(__dirname, '..', 'logs');
const logFile = path.join(logDir, 'app.log');

fs.mkdirSync(logDir, { recursive: true });

function write(level, message) {
  const line = `[${new Date().toISOString()}] [${level}] ${message}`;
  console.log(line);
  fs.appendFile(logFile, line + '\n', () => {});
}

export const logger = {
  info: (message) => write('INFO', message),
  error: (message) => write('ERROR', message),
};
