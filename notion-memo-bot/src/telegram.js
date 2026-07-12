import TelegramBot from 'node-telegram-bot-api';
import { config } from './config.js';
import { classifyMemo } from './classify.js';
import { saveMemo } from './notion.js';
import { logger } from './logger.js';

function isAllowed(msg) {
  return String(msg.from?.id) === String(config.allowedUserId);
}

export function startBot() {
  const bot = new TelegramBot(config.telegramToken, { polling: true });

  bot.on('polling_error', (err) => {
    logger.error(`polling_error: ${err.message}`);
  });

  bot.onText(/^\/start$/, (msg) => {
    if (!isAllowed(msg)) return;
    bot.sendMessage(msg.chat.id, '메모를 보내면 자동으로 분류해서 Notion에 저장할게요.');
  });

  bot.on('message', async (msg) => {
    if (!isAllowed(msg)) {
      logger.info(`허용되지 않은 사용자 접근 차단: ${msg.from?.id} (${msg.from?.username ?? '알수없음'})`);
      return;
    }

    const text = msg.text;
    if (!text || text.startsWith('/')) return;

    try {
      const { category, title, isNewCategory } = await classifyMemo(text);
      await saveMemo({ title, category, content: text });

      const suffix = isNewCategory ? ' (새 카테고리 생성)' : '';
      await bot.sendMessage(msg.chat.id, `✅ [${category}]${suffix} 로 저장했어요.\n📝 ${title}`);
      logger.info(`저장 완료: category=${category}, title=${title}`);
    } catch (err) {
      logger.error(`처리 실패: ${err.message}`);
      await bot.sendMessage(msg.chat.id, `⚠️ 저장에 실패했어요: ${err.message}`);
    }
  });

  logger.info('텔레그램 봇 폴링을 시작했습니다.');
  return bot;
}
