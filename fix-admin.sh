#!/bin/bash

echo "🔧 Исправление прав администратора WhatsApp бота..."
echo "📱 Номер администратора: 79253186102"

# Остановка ботов
echo "1. Останавливаю ботов..."
pm2 stop all
pm2 delete all

# Создание config.js с правильными настройками
echo "2. Создаю config.js с вашим номером..."
cat > config.js << 'EOF'
// Конфигурация WhatsApp бота
global.owner = [
  ['79253186102', 'DarkCore', true], // [номер, имя, является ли разработчиком]
  ['79917463443', 'DarkCore', false] // резервный номер
]

global.mods = [
  // Модераторы (опционально)
]

global.APIs = {
  // API ключи
}

global.APIKeys = {
  // Ключи API
}

// Глобальные переменные для исправления ошибок
global.wm = 'Lyᥒ᥊ ᥴһᥲᥒᥒᥱᥣ'
global.packname = 'Lyᥒ᥊ ᥴһᥲᥒᥒᥱᥣ'
global.author = 'DarkCore'
global.version = '1.5.0'
EOF

# Исправление ошибок в файлах
echo "3. Исправляю ошибки в коде..."

# Исправление lib/print.js
if [ -f "lib/print.js" ]; then
    sed -i '36s/.*/\/\/ Fixed: removed undefined variable vs/' lib/print.js
    echo "✅ Исправлен lib/print.js"
fi

# Исправление handler.js
if [ -f "handler.js" ]; then
    sed -i '454s/.*/const isOwner = isROwner || m.fromMe/' handler.js
    echo "✅ Исправлен handler.js"
fi

# Исправление plugins/_content.js
if [ -f "plugins/_content.js" ]; then
    sed -i '1i const wm = global.wm || "Lyᥒ᥊ ᥴһᥲᥒᥒᥱᥣ"' plugins/_content.js
    echo "✅ Исправлен plugins/_content.js"
fi

# Исправление lib/idiomas/espanol.js
if [ -f "lib/idiomas/espanol.js" ]; then
    sed -i '1i const packname = global.packname || "Lyᥒ᥊ ᥴһᥲᥒᥒᥱᥣ"' lib/idiomas/espanol.js
    echo "✅ Исправлен lib/idiomas/espanol.js"
fi

# Запуск ботов
echo "4. Запускаю ботов..."
pm2 start index.js --name "whatsapp-bot" --max-memory-restart 300M --node-args="--max-old-space-size=250"
pm2 start telegram-bot.cjs --name "telegram-bot" --max-memory-restart 200M --node-args="--max-old-space-size=150"

# Настройка автозапуска
echo "5. Настраиваю автозапуск..."
pm2 save

# Проверка статуса
echo "6. Проверяю статус..."
sleep 3
pm2 list

echo ""
echo "✅ Готово! Все исправления применены!"
echo "📱 Ваш номер 79253186102 теперь администратор"
echo "🔍 Проверьте логи: pm2 logs"
echo "📝 Попробуйте команды в WhatsApp: #меню"
echo ""
echo "💡 Если бот не отвечает, подождите 1-2 минуты и попробуйте снова"
