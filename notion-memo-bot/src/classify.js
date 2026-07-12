import Anthropic from '@anthropic-ai/sdk';
import { config } from './config.js';

const anthropic = new Anthropic({ apiKey: config.anthropicApiKey });

const SYSTEM_PROMPT_BASE = `당신은 사용자가 텔레그램으로 보낸 메모를 분류하는 도우미입니다.
주어진 메모 내용을 읽고 아래 JSON 형식으로만 응답하세요. 다른 설명은 절대 추가하지 마세요.

{
  "category": "카테고리명",
  "title": "메모를 한 줄로 요약한 제목 (15자 이내)",
  "isNewCategory": true 또는 false
}`;

function buildSystemPrompt() {
  const list = config.categories.map((c) => `- ${c}`).join('\n');
  const newCategoryRule = config.allowNewCategories
    ? '주어진 카테고리 목록에 적절한 항목이 없다면 새로운 카테고리를 자유롭게 만들어도 됩니다. 이 경우 isNewCategory를 true로 설정하세요.'
    : '반드시 아래 카테고리 목록 중 하나를 선택하세요. 적절한 것이 없다면 "기타"를 사용하세요. isNewCategory는 항상 false로 설정하세요.';

  return `${SYSTEM_PROMPT_BASE}

기존 카테고리 목록:
${list}

${newCategoryRule}`;
}

function extractJson(text) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end === -1) {
    throw new Error(`Claude 응답에서 JSON을 찾을 수 없습니다: ${text}`);
  }
  return text.slice(start, end + 1);
}

export async function classifyMemo(text) {
  const message = await anthropic.messages.create({
    model: config.claudeModel,
    max_tokens: 300,
    system: buildSystemPrompt(),
    messages: [{ role: 'user', content: text }],
  });

  const raw = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();

  const parsed = JSON.parse(extractJson(raw));

  if (!parsed.category || !parsed.title) {
    throw new Error(`Claude 응답을 해석할 수 없습니다: ${raw}`);
  }

  return {
    category: parsed.category,
    title: parsed.title,
    isNewCategory: Boolean(parsed.isNewCategory),
  };
}
