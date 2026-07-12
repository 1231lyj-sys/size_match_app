import { Client } from '@notionhq/client';
import { config } from './config.js';

const notion = new Client({ auth: config.notionApiKey });

const NOTION_RICH_TEXT_CHUNK_SIZE = 2000;

function chunkText(text, size = NOTION_RICH_TEXT_CHUNK_SIZE) {
  const chunks = [];
  for (let i = 0; i < text.length; i += size) {
    chunks.push(text.slice(i, i + size));
  }
  return chunks.length > 0 ? chunks : [''];
}

export async function saveMemo({ title, category, content, source = 'Telegram' }) {
  return notion.pages.create({
    parent: { database_id: config.notionDatabaseId },
    properties: {
      Name: {
        title: [{ text: { content: title } }],
      },
      Category: {
        select: { name: category },
      },
      Content: {
        rich_text: chunkText(content).map((chunk) => ({ text: { content: chunk } })),
      },
      Source: {
        select: { name: source },
      },
      Date: {
        date: { start: new Date().toISOString() },
      },
    },
  });
}
