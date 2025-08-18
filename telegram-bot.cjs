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

// Получить QR-код
bot.onText(/\/get_qr/, (msg) => {
  if (!onlyOwner(msg)) return;
  const qrPath = path.join(__dirname, 'qr.png');
  if (fs.existsSync(qrPath)) {
    try {
      const stats = fs.statSync(qrPath);
      const ageMs = Date.now() - stats.mtimeMs;
      const fresh = ageMs < 90 * 1000; // новее 90 секунд
      const buffer = fs.readFileSync(qrPath);
      const file = { filename: `qr_${Date.now()}.png`, content: buffer };
      bot.sendPhoto(msg.chat.id, file, { caption: fresh ? 'Свежий QR' : 'QR возможно устаревший (старше 90 сек). Для нового используйте /full_reset' });
    } catch (e) {
      bot.sendMessage(msg.chat.id, 'Ошибка чтения QR: ' + e.message);
    }
  } else {
    bot.sendMessage(msg.chat.id, 'Файл qr.png не найден. Сгенерируйте QR в WhatsApp-боте.');
  }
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
  const beforeMtime = fs.existsSync(qrPath) ? fs.statSync(qrPath).mtimeMs : 0;
  exec(`pm2 restart ${WHATSAPP_PM2_NAME}`, (err, stdout, stderr) => {
    if (err) return bot.sendMessage(msg.chat.id, 'Ошибка при перезапуске WhatsApp-бота: ' + stderr);
    // Ждём появления нового QR: опрашиваем файл до 60 секунд
    const started = Date.now();
    const interval = setInterval(() => {
      try {
        if (fs.existsSync(qrPath)) {
          const s = fs.statSync(qrPath);
          if (s.mtimeMs > beforeMtime && (Date.now() - s.mtimeMs) < 120 * 1000) {
            const buffer = fs.readFileSync(qrPath);
            clearInterval(interval);
            const file = { filename: `qr_${Date.now()}.png`, content: buffer };
            return bot.sendPhoto(msg.chat.id, file, { caption: 'Свежий QR' });
          }
        }
      } catch {}
      if (Date.now() - started > 60 * 1000) {
        clearInterval(interval);
        bot.sendMessage(msg.chat.id, 'Не удалось получить свежий QR за 60 сек. Убедитесь, что бот печатает QR в консоли.');
      }
    }, 1500);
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
  bot.sendMessage(msg.chat.id, `Привет! Я бот для управления WhatsApp-ботом.\n\nДоступные команды:\n/get_qr — получить QR-код\n/reset_session — сбросить сессию (удалить LynxSession)\n/restart_whatsapp — перезапустить WhatsApp-бота\n/start_whatsapp — запустить WhatsApp-бота\n/stop_whatsapp — остановить WhatsApp-бота\n/status — статус WhatsApp-бота\n/logs — последние логи WhatsApp-бота\n/update_code — git pull\n/npm_install — npm install\n/full_reset — полный сброс и получение QR-кода\n/help — список команд`);
}); 