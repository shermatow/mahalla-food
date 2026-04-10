import fs from 'node:fs/promises';
import path from 'node:path';
import TelegramBot from 'node-telegram-bot-api';
import localtunnel from 'localtunnel';
import cron from 'node-cron';
import { fileURLToPath } from 'node:url';

const isProduction = process.env.NODE_ENV === 'production';
const token = process.env.BOT_TOKEN;
const configuredMiniAppUrl = process.env.MINIAPP_URL || (isProduction ? '' : 'http://localhost:5174');
const tunnelSubdomain = process.env.LT_SUBDOMAIN || 'mahallafoodbot';
const adminChatIds = new Set(
  (process.env.ADMIN_CHAT_IDS || '')
    .split(',')
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value !== 0),
);
const timezone = 'Asia/Tashkent';
const dailyBroadcastText = 'Bugun abetga nima yeymiz, boshliq?';
const dailyBroadcastButtonText = 'MENU';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const usersFilePath = path.join(__dirname, 'data', 'bot-users.json');

let bot;
let miniAppUrl = configuredMiniAppUrl;
let tunnel;
const registeredUsers = new Map();

const LANGUAGE_UZ = 'uz';
const LANGUAGE_RU = 'ru';
const userLanguages = new Map();

const languageKeyboard = {
  keyboard: [[{ text: "🇺🇿 O'zbek" }, { text: '🇷🇺 Русский' }]],
  resize_keyboard: true,
  one_time_keyboard: true,
};

const contentByLanguage = {
  [LANGUAGE_UZ]: {
    languageSelected: 'Til muvaffaqiyatli tanlandi!',
    menuPrompt: "Buyurtma berish uchun quyidagi 'Menuni ko\'rish' tugmasini bosing.",
    menuButtonText: "Menyuni ko'rish",
    menuShortcutPrompt: "Buyurtma berish uchun pastdagi 'Menuni ko\'rish' tugmasini bosing.",
  },
  [LANGUAGE_RU]: {
    languageSelected: 'Язык успешно выбран!',
    menuPrompt: "Чтобы оформить заказ, нажмите кнопку 'Посмотреть меню' ниже.",
    menuButtonText: 'Посмотреть меню',
    menuShortcutPrompt: "Чтобы оформить заказ, нажмите кнопку 'Посмотреть меню' ниже.",
  },
};

function requireEnvValue(name, value) {
  if (value) {
    return value;
  }

  throw new Error(`${name} environment variable is required.`);
}

function getLanguage(chatId, fallbackLanguageCode) {
  if (userLanguages.has(chatId)) {
    return userLanguages.get(chatId);
  }

  return fallbackLanguageCode?.startsWith('ru') ? LANGUAGE_RU : LANGUAGE_UZ;
}

function isPrivateChat(msg) {
  return msg.chat?.type === 'private';
}

function getCurrentTimestamp() {
  return new Date().toISOString();
}

function isAdminUser(msg) {
  const fromId = msg.from?.id;
  const chatId = msg.chat?.id;

  return (
    (Number.isInteger(fromId) && adminChatIds.has(fromId)) ||
    (Number.isInteger(chatId) && adminChatIds.has(chatId))
  );
}

function getUsersStatsText() {
  const users = [...registeredUsers.values()];
  const activeUsersCount = users.filter((user) => user.isActive).length;
  const inactiveUsersCount = users.length - activeUsersCount;

  return [
    'Admin panel',
    `Jami foydalanuvchilar: ${users.length}`,
    `Aktiv foydalanuvchilar: ${activeUsersCount}`,
    `Noaktiv foydalanuvchilar: ${inactiveUsersCount}`,
    `Scheduler: har kuni 11:00 (${timezone})`,
    `Mini app URL: ${miniAppUrl}`,
  ].join('\n');
}

async function ensureAdmin(msg) {
  if (isAdminUser(msg)) {
    return true;
  }

  await bot.sendMessage(msg.chat.id, 'Sizda bu komandani ishlatish huquqi yo‘q.');
  return false;
}

async function ensureUsersStorage() {
  await fs.mkdir(path.dirname(usersFilePath), { recursive: true });

  try {
    await fs.access(usersFilePath);
  } catch {
    await fs.writeFile(usersFilePath, '[]\n', 'utf8');
  }
}

async function loadUsers() {
  await ensureUsersStorage();

  const fileContent = await fs.readFile(usersFilePath, 'utf8');
  const storedUsers = JSON.parse(fileContent);

  registeredUsers.clear();

  for (const user of storedUsers) {
    if (!user?.chatId) {
      continue;
    }

    registeredUsers.set(user.chatId, user);

    if (user.language) {
      userLanguages.set(user.chatId, user.language);
    }
  }
}

async function saveUsers() {
  await ensureUsersStorage();

  const storedUsers = [...registeredUsers.values()].sort((left, right) => left.chatId - right.chatId);
  await fs.writeFile(usersFilePath, `${JSON.stringify(storedUsers, null, 2)}\n`, 'utf8');
}

function mergeUser(chatId, updates = {}) {
  const currentTimestamp = getCurrentTimestamp();
  const currentUser = registeredUsers.get(chatId) || {
    chatId,
    startedAt: currentTimestamp,
    isActive: true,
  };

  const nextUser = {
    ...currentUser,
    ...updates,
    chatId,
    startedAt: currentUser.startedAt || currentTimestamp,
    updatedAt: currentTimestamp,
  };

  registeredUsers.set(chatId, nextUser);

  if (nextUser.language) {
    userLanguages.set(chatId, nextUser.language);
  }

  return nextUser;
}

async function registerActiveUser(msg, updates = {}) {
  if (!isPrivateChat(msg)) {
    return;
  }

  const chatId = msg.chat.id;
  const language = updates.language || getLanguage(chatId, msg.from?.language_code);

  mergeUser(chatId, {
    language,
    isActive: true,
    username: msg.from?.username || null,
    firstName: msg.from?.first_name || null,
    lastName: msg.from?.last_name || null,
    lastInteractionAt: getCurrentTimestamp(),
  });

  await saveUsers();
}

function getDailyBroadcastReplyMarkup() {
  return {
    keyboard: [[{
      text: dailyBroadcastButtonText,
      web_app: {
        url: miniAppUrl,
      },
    }]],
    resize_keyboard: true,
  };
}

function isInactiveChatError(error) {
  const errorMessage = error?.message?.toLowerCase() || '';

  return (
    errorMessage.includes('bot was blocked by the user') ||
    errorMessage.includes('user is deactivated') ||
    errorMessage.includes('chat not found')
  );
}

async function sendDailyBroadcast() {
  const activeUsers = [...registeredUsers.values()].filter((user) => user.isActive);

  if (activeUsers.length === 0) {
    console.log('Kunlik xabar uchun aktiv foydalanuvchilar topilmadi.');
    return;
  }

  let sentCount = 0;

  for (const user of activeUsers) {
    try {
      await bot.sendMessage(user.chatId, dailyBroadcastText, {
        reply_markup: getDailyBroadcastReplyMarkup(),
      });

      mergeUser(user.chatId, {
        isActive: true,
        lastBroadcastAt: getCurrentTimestamp(),
        lastBroadcastStatus: 'sent',
      });
      sentCount += 1;
    } catch (error) {
      mergeUser(user.chatId, {
        isActive: !isInactiveChatError(error),
        lastBroadcastAt: getCurrentTimestamp(),
        lastBroadcastStatus: 'failed',
        lastError: error?.message || String(error),
      });
      console.error(`Broadcast xatoligi chat ${user.chatId}:`, error?.message || error);
    }
  }

  await saveUsers();
  console.log(`Kunlik broadcast yakunlandi: ${sentCount}/${activeUsers.length} foydalanuvchiga yuborildi.`);
}

function scheduleDailyBroadcast() {
  cron.schedule('0 11 * * *', async () => {
    await sendDailyBroadcast();
  }, {
    timezone,
  });

  console.log(`Kunlik broadcast rejalashtirildi: har kuni 11:00 (${timezone}).`);
}

function getMenuReplyMarkup(language) {
  return {
    keyboard: [[{
      text: contentByLanguage[language].menuButtonText,
      web_app: {
        url: miniAppUrl,
      },
    }]],
    resize_keyboard: true,
  };
}

async function sendMenuAccess(chatId, language) {
  const content = contentByLanguage[language];

  await bot.sendMessage(chatId, content.languageSelected);
  await bot.sendMessage(chatId, content.menuPrompt, {
    reply_markup: getMenuReplyMarkup(language),
  });
}

function isHttpsUrl(url) {
  return typeof url === 'string' && url.startsWith('https://');
}

async function resolveMiniAppUrl() {
  requireEnvValue('MINIAPP_URL', configuredMiniAppUrl);

  if (isHttpsUrl(configuredMiniAppUrl)) {
    return configuredMiniAppUrl;
  }

  if (isProduction) {
    throw new Error('MINIAPP_URL must start with https:// in production.');
  }

  const parsedUrl = new URL(configuredMiniAppUrl);
  const defaultPort = parsedUrl.protocol === 'http:' ? 80 : 443;
  const port = Number(parsedUrl.port || defaultPort);

  tunnel = await localtunnel({
    port,
    subdomain: tunnelSubdomain,
  });
  console.log('HTTPS tunnel ochildi:', tunnel.url);

  tunnel.on('error', (error) => {
    console.error('Tunnel xatoligi:', error?.message || error);
  });

  return tunnel.url;
}

function registerBotHandlers() {
  bot.on('polling_error', (error) => {
    console.error('Polling xatoligi:', error?.message || error);
  });

  bot.on('webhook_error', (error) => {
    console.error('Webhook xatoligi:', error?.message || error);
  });

  bot.onText(/\/start/, async (msg) => {
    await registerActiveUser(msg);

    const chatId = msg.chat.id;

    await bot.sendMessage(chatId, 'Tilni tanlang', {
      reply_markup: languageKeyboard,
    });
  });

  bot.onText(/\/menu/i, async (msg) => {
    await registerActiveUser(msg);

    const chatId = msg.chat.id;
    const language = getLanguage(chatId, msg.from?.language_code);

    await bot.sendMessage(chatId, contentByLanguage[language].menuShortcutPrompt, {
      reply_markup: getMenuReplyMarkup(language),
    });
  });

  bot.onText(/\/admin/i, async (msg) => {
    if (!await ensureAdmin(msg)) {
      return;
    }

    await bot.sendMessage(msg.chat.id, [
      'Admin komandalar:',
      '/admin - admin komandalar ro‘yxati',
      '/users - foydalanuvchilar statistikasi',
      '/broadcastnow - kunlik xabarni hozir yuborish',
    ].join('\n'));
  });

  bot.onText(/\/users/i, async (msg) => {
    if (!await ensureAdmin(msg)) {
      return;
    }

    await bot.sendMessage(msg.chat.id, getUsersStatsText());
  });

  bot.onText(/\/broadcastnow/i, async (msg) => {
    if (!await ensureAdmin(msg)) {
      return;
    }

    await bot.sendMessage(msg.chat.id, 'Broadcast boshlandi...');
    await sendDailyBroadcast();
    await bot.sendMessage(msg.chat.id, 'Broadcast yakunlandi.');
  });

  bot.on('message', async (msg) => {
    if (!isPrivateChat(msg)) {
      return;
    }

    const chatId = msg.chat.id;
    const text = msg.text?.trim();

    if (!text || text.startsWith('/')) {
      return;
    }

    if (text === "🇺🇿 O'zbek") {
      userLanguages.set(chatId, LANGUAGE_UZ);
      await registerActiveUser(msg, { language: LANGUAGE_UZ });
      await sendMenuAccess(chatId, LANGUAGE_UZ);
      return;
    }

    if (text === '🇷🇺 Русский') {
      userLanguages.set(chatId, LANGUAGE_RU);
      await registerActiveUser(msg, { language: LANGUAGE_RU });
      await sendMenuAccess(chatId, LANGUAGE_RU);
      return;
    }

    await registerActiveUser(msg);

    const language = getLanguage(chatId, msg.from?.language_code);
    const normalizedText = text.toLowerCase();

    if (
      normalizedText.includes('menu') ||
      normalizedText.includes('menyu') ||
      normalizedText.includes('меню')
    ) {
      await bot.sendMessage(chatId, contentByLanguage[language].menuShortcutPrompt, {
        reply_markup: getMenuReplyMarkup(language),
      });
    }
  });
}

async function main() {
  requireEnvValue('BOT_TOKEN', token);
  miniAppUrl = await resolveMiniAppUrl();
  await loadUsers();
  bot = new TelegramBot(token, { polling: true });
  registerBotHandlers();
  scheduleDailyBroadcast();
  console.log('Telegram bot ishga tushdi. Mini app URL:', miniAppUrl);
}

main();

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error?.message || error);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error?.message || error);
});

process.on('SIGINT', () => {
  tunnel?.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  tunnel?.close();
  process.exit(0);
});
