import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const categoriesPath = path.join(__dirname, '..', 'categories.json');

function loadCategories() {
  const raw = fs.readFileSync(categoriesPath, 'utf-8');
  return JSON.parse(raw);
}

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`환경변수 ${name} 가 설정되지 않았습니다. .env 파일을 확인하세요.`);
  }
  return value;
}

export const config = {
  telegramToken: required('TELEGRAM_BOT_TOKEN'),
  allowedUserId: required('TELEGRAM_ALLOWED_USER_ID'),
  anthropicApiKey: required('ANTHROPIC_API_KEY'),
  claudeModel: process.env.CLAUDE_MODEL || 'claude-sonnet-5',
  notionApiKey: required('NOTION_API_KEY'),
  notionDatabaseId: required('NOTION_DATABASE_ID'),
  allowNewCategories: (process.env.ALLOW_NEW_CATEGORIES || 'true').toLowerCase() === 'true',
  categories: loadCategories(),
};
