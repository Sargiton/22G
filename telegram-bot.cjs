const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const OWNER_IDS = [1424509648, 393422971, 2134847831]; // Массив разрешённых Telegram user ID
const TELEGRAM_TOKEN = '7882415806:AAGKIWslOZtVsK-EIHyHdIrM0jNS73BAnkM';
const WHATSAPP_PM2_NAME = 'whatsapp-bot';

const bot = new TelegramBot(TELEGRAM_TOKEN, { polling: true });

function onlyOwner(msg) {
  if (!OWNER_IDS.includes(msg.from.id)) {
    bot.sendMessage(msg.chat.id, 'Нет доступа.');
    return false;
  }
  return true;
}

function readQrBufferSafe(qrPath) {
  try {
    if (!fs.existsSync(qrPath)) return null;
    const stat = fs.statSync(qrPath);
    if (!stat || stat.size === 0) return null;
    return fs.readFileSync(qrPath);
  } catch {
    return null;
  }
}

function getMtimeMs(filePath) {
  try {
    return fs.existsSync(filePath) ? fs.statSync(filePath).mtimeMs : 0;
  } catch { return 0; }
}

async function waitForQr(qrPath, timeoutMs = 90000, pollMs = 1000, minMtimeMs = 0) {
  const start = Date.now();
  return new Promise((resolve) => {
    const tryOnce = () => {
      try {
        if (fs.existsSync(qrPath)) {
          const s = fs.statSync(qrPath);
          if (s.size > 0 && s.mtimeMs > minMtimeMs) {
            return resolve(fs.readFileSync(qrPath));
          }
        }
      } catch {}
      if (Date.now() - start >= timeoutMs) return resolve(null);
      setTimeout(tryOnce, pollMs);
    };
    tryOnce();
  });
}

async function waitForStableQr(qrPath, timeoutMs = 90000, pollMs = 500, minMtimeMs = 0) {
  const start = Date.now();
  return new Promise((resolve) => {
    let lastSize = -1;
    const tick = () => {
      try {
        if (fs.existsSync(qrPath)) {
          const st = fs.statSync(qrPath);
          if (st.mtimeMs > minMtimeMs && st.size > 0) {
            if (lastSize === st.size) {
              return resolve(fs.readFileSync(qrPath));
            }
            lastSize = st.size;
          }
        }
      } catch {}
      if (Date.now() - start >= timeoutMs) return resolve(null);
      setTimeout(tick, pollMs);
    };
    tick();
  });
}

// Получить QR-код (показывает текущий, предупреждает если старый)
bot.onText(/\/get_qr/, async (msg) => {
  if (!onlyOwner(msg)) return;
  const qrPath = path.join(__dirname, 'qr.png');
  const mtime = getMtimeMs(qrPath);
  const buf = readQrBufferSafe(qrPath) || await waitForQr(qrPath, 10000, 800);
  if (buf) {
    const ageSec = mtime ? Math.round((Date.now() - mtime) / 1000) : null;
    const caption = ageSec != null ? `QR (возраст ~${ageSec} сек)` : 'QR';
    try {
      await bot.sendPhoto(msg.chat.id, { source: fs.createReadStream(qrPath) }, { caption: caption + (ageSec > 90 ? ' — возможно устарел, используйте /new_qr' : '') });
    } catch (e) {
      try {
        await bot.sendDocument(msg.chat.id, { source: fs.createReadStream(qrPath), filename: `qr_${Date.now()}.png` }, { caption });
      } catch (e2) {
        bot.sendMessage(msg.chat.id, 'Ошибка отправки QR: ' + (e2?.message || e?.message || 'unknown'));
      }
    }
  } else {
    bot.sendMessage(msg.chat.id, 'QR ещё не готов. Используйте /new_qr для генерации свежего.');
  }
});

// Сгенерировать свежий QR: перезапуск WA и ожидание нового и стабильного файла
bot.onText(/\/new_qr/, async (msg) => {
  if (!onlyOwner(msg)) return;
  const qrPath = path.join(__dirname, 'qr.png');
  const before = getMtimeMs(qrPath);
  try { if (fs.existsSync(qrPath)) fs.unlinkSync(qrPath); } catch {}
  bot.sendMessage(msg.chat.id, 'Перезапускаю WhatsApp-бота и жду новый QR...');
  exec(`pm2 restart ${WHATSAPP_PM2_NAME}`, async (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка перезапуска: ' + stderr);
    const buf = await waitForStableQr(qrPath, 120000, 500, before);
    if (buf) {
      try {
        await bot.sendPhoto(msg.chat.id, { source: fs.createReadStream(qrPath) }, { caption: 'Свежий QR' });
      } catch (e) {
        try {
          await bot.sendDocument(msg.chat.id, { source: fs.createReadStream(qrPath), filename: `qr_${Date.now()}.png` }, { caption: 'Свежий QR' });
        } catch (e2) {
          bot.sendMessage(msg.chat.id, 'Ошибка отправки QR: ' + (e2?.message || e?.message || 'unknown'));
        }
      }
    } else {
      bot.sendMessage(msg.chat.id, 'Не удалось получить свежий QR за 120 сек. Проверьте логи WA-бота.');
    }
  });
});

// Сбросить сессию
bot.onText(/\/reset_session/, (msg) => {
  if (!onlyOwner(msg)) return;
  const sessionPath = path.join(__dirname, 'LynxSession');
  if (fs.existsSync(sessionPath)) {
    fs.rmSync(sessionPath, { recursive: true, force: true });
    bot.sendMessage(msg.chat.id, 'Папка LynxSession удалена. Перезапусти WhatsApp-бота для генерации нового QR-кода.');
  } else {
    bot.sendMessage(msg.chat.id, 'Папка LynxSession не найдена.');
  }
});

// Перезапустить WhatsApp-бота
bot.onText(/\/restart_whatsapp/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec(`pm2 restart ${WHATSAPP_PM2_NAME}`, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при перезапуске: ' + stderr);
    bot.sendMessage(msg.chat.id, 'WhatsApp-бот перезапущен.');
  });
});

// Запустить WhatsApp-бота
bot.onText(/\/start_whatsapp/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec(`pm2 start ${WHATSAPP_PM2_NAME}`, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при запуске: ' + stderr);
    bot.sendMessage(msg.chat.id, 'WhatsApp-бот запущен.');
  });
});

// Остановить WhatsApp-бота
bot.onText(/\/stop_whatsapp/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec(`pm2 stop ${WHATSAPP_PM2_NAME}`, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при остановке: ' + stderr);
    bot.sendMessage(msg.chat.id, 'WhatsApp-бот остановлен.');
  });
});

// Статус WhatsApp-бота
bot.onText(/\/status/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec(`pm2 show ${WHATSAPP_PM2_NAME}`, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при получении статуса: ' + stderr);
    bot.sendMessage(msg.chat.id, 'Статус WhatsApp-бота:\n' + stdout);
  });
});

// Логи WhatsApp-бота
bot.onText(/\/logs/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec(`pm2 logs ${WHATSAPP_PM2_NAME} --lines 30 --nostream`, { maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при получении логов: ' + stderr);
    bot.sendMessage(msg.chat.id, 'Последние логи WhatsApp-бота:\n' + stdout.slice(-4000));
  });
});

// Обновить код (git pull)
bot.onText(/\/update_code/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec('git pull', (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка git pull: ' + stderr);
    bot.sendMessage(msg.chat.id, 'Результат git pull:\n' + stdout);
  });
});

// Установить зависимости (npm install)
bot.onText(/\/npm_install/, (msg) => {
  if (!onlyOwner(msg)) return;
  exec('npm install', (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка npm install: ' + stderr);
    bot.sendMessage(msg.chat.id, 'Результат npm install:\n' + stdout);
  });
});

// Полный сброс: удалить сессию, перезапустить WhatsApp-бота, прислать QR
bot.onText(/\/full_reset/, async (msg) => {
  if (!onlyOwner(msg)) return;
  const sessionPath = path.join(__dirname, 'LynxSession');
  if (fs.existsSync(sessionPath)) {
    fs.rmSync(sessionPath, { recursive: true, force: true });
    bot.sendMessage(msg.chat.id, 'Папка LynxSession удалена. Перезапускаю WhatsApp-бота...');
  } else {
    bot.sendMessage(msg.chat.id, 'Папка LynxSession не найдена. Перезапускаю WhatsApp-бота...');
  }
  const qrPath = path.join(__dirname, 'qr.png');
  try { if (fs.existsSync(qrPath)) fs.unlinkSync(qrPath); } catch {}
  exec(`pm2 restart ${WHATSAPP_PM2_NAME}`, async (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при перезапуске WhatsApp-бота: ' + stderr);
    const before = Date.now();
    const buf = await waitForStableQr(qrPath, 120000, 500, before);
    if (buf) {
      try {
        await bot.sendPhoto(msg.chat.id, { source: fs.createReadStream(qrPath) }, { caption: 'Свежий QR' });
      } catch (e) {
        try {
          await bot.sendDocument(msg.chat.id, { source: fs.createReadStream(qrPath), filename: `qr_${Date.now()}.png` }, { caption: 'Свежий QR' });
        } catch (e2) {
          bot.sendMessage(msg.chat.id, 'Ошибка отправки QR: ' + (e2?.message || e?.message || 'unknown'));
        }
      }
    } else {
      bot.sendMessage(msg.chat.id, 'Не удалось получить QR за 120 сек. Проверьте логи WhatsApp-бота.');
    }
  });
});

// Мониторинг памяти
bot.onText(/\/memory/, (msg) => {
  if (!onlyOwner(msg)) return;
  
  const memUsage = process.memoryUsage();
  const rssMB = (memUsage.rss / 1024 / 1024).toFixed(1);
  const heapUsedMB = (memUsage.heapUsed / 1024 / 1024).toFixed(1);
  const heapTotalMB = (memUsage.heapTotal / 1024 / 1024).toFixed(1);
  
  exec('free -m', (err, stdout, stderr) => {
    let systemInfo = '';
    if (!err) {
      const lines = stdout.split('\n');
      const memLine = lines[1].split(/\s+/);
      const totalMB = memLine[1];
      const usedMB = memLine[2];
      const freeMB = memLine[3];
      systemInfo = `\n💻 Системная память:\n   Всего: ${totalMB}MB\n   Использовано: ${usedMB}MB\n   Свободно: ${freeMB}MB`;
    }
    
    const message = `📊 Использование памяти:\n\n🤖 Процесс:\n   RSS: ${rssMB}MB\n   Heap Used: ${heapUsedMB}MB\n   Heap Total: ${heapTotalMB}MB${systemInfo}`;
    bot.sendMessage(msg.chat.id, message);
  });
});

// Очистка памяти
bot.onText(/\/clean_memory/, (msg) => {
  if (!onlyOwner(msg)) return;
  
  exec('pm2 restart whatsapp-bot', (err, stdout, stderr) => {
    if (err) {
      bot.sendMessage(msg.chat.id, '❌ Ошибка при очистке памяти: ' + stderr);
    } else {
      bot.sendMessage(msg.chat.id, '✅ Память очищена. WhatsApp бот перезапущен.');
    }
  });
});

// Статистика системы
bot.onText(/\/system_stats/, (msg) => {
  if (!onlyOwner(msg)) return;
  
  exec('top -bn1 | grep "Cpu(s)" | sed "s/.*, *\\([0-9.]*\\)%* id.*/\\1/" | awk \'{print 100 - $1}\'', (err, cpuOutput) => {
    exec('df -h / | tail -1 | awk \'{print $5}\'', (err2, diskOutput) => {
      const cpuUsage = cpuOutput.trim() || 'N/A';
      const diskUsage = diskOutput.trim() || 'N/A';
      
      const message = `🖥️ Статистика системы:\n\n💻 CPU: ${cpuUsage}%\n💾 Диск: ${diskUsage} использовано\n\n📊 PM2 процессы:`;
      
      exec('pm2 list', (err3, pm2Output) => {
        const fullMessage = message + '\n' + (pm2Output || 'Ошибка получения статуса PM2');
        bot.sendMessage(msg.chat.id, fullMessage);
      });
    });
  });
});

// Справка
bot.onText(/\/(start|help)/, (msg) => {
  if (!onlyOwner(msg)) return;
  bot.sendMessage(msg.chat.id, `Привет! Я бот для управления WhatsApp-ботом.\n\nДоступные команды:\n/get_qr — получить QR-код\n/new_qr — перезапуск WA и получение нового QR\n/reset_session — сбросить сессию (удалить LynxSession)\n/restart_whatsapp — перезапустить WhatsApp-бота\n/start_whatsapp — запустить WhatsApp-бота\n/stop_whatsapp — остановить WhatsApp-бота\n/status — статус WhatsApp-бота\n/logs — последние логи WhatsApp-бота\n/update_code — git pull\n/npm_install — npm install\n/full_reset — полный сброс и получение QR-кода\n/help — список команд`);
}); 