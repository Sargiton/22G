# 🚀 ИНСТРУКЦИЯ ДЛЯ ЗАПУСКА БОТА НА СЕРВЕРЕ

## ✅ ПРОВЕРКА НА ЛОКАЛЬНОМ КОМПЬЮТЕРЕ
- ✅ Все файлы на месте
- ✅ config.js настроен с номером 79253186102
- ✅ handler.js работает
- ✅ telegram-bot.cjs готов
- ✅ Основные зависимости установлены

## 🔧 КОМАНДЫ ДЛЯ СЕРВЕРА

### 1. Остановите все боты
```bash
pm2 stop all
pm2 delete all
```

### 2. Перейдите в папку проекта
```bash
cd ~/22G
```

### 3. Загрузите последние изменения
```bash
git pull origin main
```

### 4. Очистите старые зависимости
```bash
rm -rf node_modules package-lock.json
rm -rf LynxSession qr.png
```

### 5. Установите зависимости (важно!)
```bash
npm install
```

### 6. Создайте папки для сессий
```bash
mkdir -p LynxSession LynxJadiBot BackupSession
```

### 7. Запустите WhatsApp бот
```bash
pm2 start start-qr.js --name "whatsapp-bot" --max-memory-restart 300M --node-args="--max-old-space-size=250"
```

### 8. Запустите Telegram бот
```bash
pm2 start telegram-bot.cjs --name "telegram-bot"
```

### 9. Проверьте статус
```bash
pm2 status
pm2 logs whatsapp-bot --lines 30
```

## 🎯 ОЖИДАЕМЫЙ РЕЗУЛЬТАТ

После запуска вы должны увидеть:
- ✅ QR-код в логах WhatsApp бота
- ✅ Telegram бот отвечает на команды
- ✅ Команда `/get_qr` отправляет QR-код
- ✅ WhatsApp бот отвечает на `#меню`

## 🔍 ДИАГНОСТИКА ПРОБЛЕМ

### Если QR-код не генерируется:
```bash
pm2 restart whatsapp-bot
pm2 logs whatsapp-bot --lines 50
```

### Если Telegram бот не отвечает:
```bash
pm2 restart telegram-bot
pm2 logs telegram-bot --lines 20
```

### Если бот не отвечает на команды:
```bash
pm2 restart all
```

## 📱 ВАШ НОМЕР АДМИНИСТРАТОРА
**79253186102** - настроен в config.js

## 🎉 ГОТОВО!
Бот должен работать полностью на сервере!
