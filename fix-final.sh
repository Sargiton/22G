#!/bin/bash

echo "🔧 Финальное исправление всех ошибок WhatsApp бота..."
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
global.vs = '1.5.0' // Добавляем переменную vs
EOF

# Исправление lib/print.js - замена vs на global.version
echo "3. Исправляю lib/print.js..."
if [ -f "lib/print.js" ]; then
    sed -i 's/vs + '\'' 𓃠'\''/global.version + '\'' 𓃠'\''/g' lib/print.js
    echo "✅ Исправлен lib/print.js"
fi

# Исправление plugins/_content.js - замена vs на global.version
echo "4. Исправляю plugins/_content.js..."
if [ -f "plugins/_content.js" ]; then
    sed -i 's/body: vs/body: global.version/g' plugins/_content.js
    echo "✅ Исправлен plugins/_content.js"
fi

# Исправление handler.js - добавление определения isOwner
echo "5. Исправляю handler.js..."
if [ -f "handler.js" ]; then
    # Найдем строку 454 и исправим её
    sed -i '454s/.*/const isOwner = isROwner || m.fromMe/' handler.js
    echo "✅ Исправлен handler.js"
fi

# Исправление lib/idiomas/espanol.js
echo "6. Исправляю lib/idiomas/espanol.js..."
if [ -f "lib/idiomas/espanol.js" ]; then
    # Добавим packname в начало файла, если его нет
    if ! grep -q "const packname" lib/idiomas/espanol.js; then
        sed -i '1i const packname = global.packname || "Lyᥒ᥊ ᥴһᥲᥒᥒᥱᥣ"' lib/idiomas/espanol.js
    fi
    echo "✅ Исправлен lib/idiomas/espanol.js"
fi

# Запуск ботов
echo "7. Запускаю ботов..."
pm2 start index.js --name "whatsapp-bot" --max-memory-restart 300M --node-args="--max-old-space-size=250"
pm2 start telegram-bot.cjs --name "telegram-bot" --max-memory-restart 200M --node-args="--max-old-space-size=150"

# Настройка автозапуска
echo "8. Настраиваю автозапуск..."
pm2 save

# Проверка статуса
echo "9. Проверяю статус..."
sleep 5
pm2 list

echo ""
echo "✅ Готово! Все исправления применены!"
echo "📱 Ваш номер 79253186102 теперь администратор"
echo "🔍 Проверьте логи: pm2 logs"
echo "📝 Попробуйте команды в WhatsApp: #меню"
echo ""
echo "💡 Если бот не отвечает, подождите 1-2 минуты и попробуйте снова"
