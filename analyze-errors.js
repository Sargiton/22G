#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import chalk from 'chalk';

console.log(chalk.bold.blue('🔍 АНАЛИЗ ОШИБОК В КОДЕ БОТА'));
console.log(chalk.gray('='.repeat(50)));

// Проверяем основные файлы
const filesToCheck = [
  'config.js',
  'handler.js', 
  'index.js',
  'telegram-bot.cjs'
];

const errors = [];

// Проверка наличия файлов
console.log(chalk.yellow('\n📁 Проверка наличия файлов:'));
filesToCheck.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(chalk.green(`✅ ${file} - найден`));
  } else {
    console.log(chalk.red(`❌ ${file} - НЕ НАЙДЕН`));
    errors.push(`Файл ${file} отсутствует`);
  }
});

// Проверка config.js
console.log(chalk.yellow('\n⚙️ Анализ config.js:'));
try {
  const configContent = fs.readFileSync('config.js', 'utf8');
  
  // Проверяем наличие глобальных переменных
  const requiredGlobals = [
    'global.owner',
    'global.lenguajeGB',
    'global.baileys',
    'global.wm',
    'global.packname',
    'global.author',
    'global.vs'
  ];
  
  requiredGlobals.forEach(globalVar => {
    if (configContent.includes(globalVar)) {
      console.log(chalk.green(`✅ ${globalVar} - определен`));
    } else {
      console.log(chalk.red(`❌ ${globalVar} - НЕ ОПРЕДЕЛЕН`));
      errors.push(`Глобальная переменная ${globalVar} не определена в config.js`);
    }
  });
  
  // Проверяем номер администратора
  if (configContent.includes('79253186102')) {
    console.log(chalk.green('✅ Номер администратора найден'));
  } else {
    console.log(chalk.red('❌ Номер администратора НЕ НАЙДЕН'));
    errors.push('Номер администратора 79253186102 не найден в config.js');
  }
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения config.js: ${err.message}`));
  errors.push(`Ошибка чтения config.js: ${err.message}`);
}

// Проверка handler.js
console.log(chalk.yellow('\n🎯 Анализ handler.js:'));
try {
  const handlerContent = fs.readFileSync('handler.js', 'utf8');
  
  // Проверяем определение isOwner
  if (handlerContent.includes('const isOwner = isROwner || m.fromMe')) {
    console.log(chalk.green('✅ isOwner правильно определен'));
  } else {
    console.log(chalk.red('❌ isOwner НЕ ПРАВИЛЬНО ОПРЕДЕЛЕН'));
    errors.push('isOwner не правильно определен в handler.js');
  }
  
  // Проверяем наличие основных функций
  if (handlerContent.includes('handler.before')) {
    console.log(chalk.green('✅ handler.before найден'));
  } else {
    console.log(chalk.red('❌ handler.before НЕ НАЙДЕН'));
    errors.push('handler.before не найден в handler.js');
  }
  
  if (handlerContent.includes('handler.all')) {
    console.log(chalk.green('✅ handler.all найден'));
  } else {
    console.log(chalk.red('❌ handler.all НЕ НАЙДЕН'));
    errors.push('handler.all не найден в handler.js');
  }
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения handler.js: ${err.message}`));
  errors.push(`Ошибка чтения handler.js: ${err.message}`);
}

// Проверка index.js
console.log(chalk.yellow('\n🚀 Анализ index.js:'));
try {
  const indexContent = fs.readFileSync('index.js', 'utf8');
  
  // Проверяем импорт config
  if (indexContent.includes("import './config.js'")) {
    console.log(chalk.green('✅ Импорт config.js найден'));
  } else {
    console.log(chalk.red('❌ Импорт config.js НЕ НАЙДЕН'));
    errors.push('Импорт config.js не найден в index.js');
  }
  
  // Проверяем импорт handler
  if (indexContent.includes("import './handler.js'")) {
    console.log(chalk.green('✅ Импорт handler.js найден'));
  } else {
    console.log(chalk.red('❌ Импорт handler.js НЕ НАЙДЕН'));
    errors.push('Импорт handler.js не найден в index.js');
  }
  
  // Проверяем connectionUpdate
  if (indexContent.includes('connectionUpdate')) {
    console.log(chalk.green('✅ connectionUpdate найден'));
  } else {
    console.log(chalk.red('❌ connectionUpdate НЕ НАЙДЕН'));
    errors.push('connectionUpdate не найден в index.js');
  }
  
  // Проверяем QR код
  if (indexContent.includes('update.qr')) {
    console.log(chalk.green('✅ Обработка QR кода найдена'));
  } else {
    console.log(chalk.red('❌ Обработка QR кода НЕ НАЙДЕНА'));
    errors.push('Обработка QR кода не найдена в index.js');
  }
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения index.js: ${err.message}`));
  errors.push(`Ошибка чтения index.js: ${err.message}`);
}

// Проверка telegram-bot.cjs
console.log(chalk.yellow('\n📱 Анализ telegram-bot.cjs:'));
try {
  const telegramContent = fs.readFileSync('telegram-bot.cjs', 'utf8');
  
  // Проверяем основные команды
  const commands = ['/start', '/get_qr', '/new_qr', '/restart', '/status', '/memory'];
  commands.forEach(cmd => {
    if (telegramContent.includes(cmd)) {
      console.log(chalk.green(`✅ Команда ${cmd} найдена`));
    } else {
      console.log(chalk.red(`❌ Команда ${cmd} НЕ НАЙДЕНА`));
      errors.push(`Команда ${cmd} не найдена в telegram-bot.cjs`);
    }
  });
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения telegram-bot.cjs: ${err.message}`));
  errors.push(`Ошибка чтения telegram-bot.cjs: ${err.message}`);
}

// Проверка package.json
console.log(chalk.yellow('\n📦 Анализ package.json:'));
try {
  const packageContent = fs.readFileSync('package.json', 'utf8');
  const packageJson = JSON.parse(packageContent);
  
  // Проверяем основные зависимости
  const requiredDeps = [
    '@whiskeysockets/baileys',
    'node-telegram-bot-api',
    'qrcode',
    'chalk',
    'cfonts'
  ];
  
  requiredDeps.forEach(dep => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      console.log(chalk.green(`✅ ${dep} - установлен`));
    } else {
      console.log(chalk.red(`❌ ${dep} - НЕ УСТАНОВЛЕН`));
      errors.push(`Зависимость ${dep} не установлена`);
    }
  });
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения package.json: ${err.message}`));
  errors.push(`Ошибка чтения package.json: ${err.message}`);
}

// Итоговый отчет
console.log(chalk.yellow('\n📊 ИТОГОВЫЙ ОТЧЕТ:'));
console.log(chalk.gray('='.repeat(50)));

if (errors.length === 0) {
  console.log(chalk.bold.green('🎉 Все проверки пройдены успешно!'));
  console.log(chalk.green('✅ Код готов к работе на сервере'));
} else {
  console.log(chalk.bold.red(`❌ Найдено ${errors.length} проблем:`));
  errors.forEach((error, index) => {
    console.log(chalk.red(`${index + 1}. ${error}`));
  });
  
  console.log(chalk.yellow('\n🔧 РЕКОМЕНДАЦИИ:'));
  console.log(chalk.cyan('1. Исправьте все найденные ошибки'));
  console.log(chalk.cyan('2. Убедитесь, что все глобальные переменные определены в config.js'));
  console.log(chalk.cyan('3. Проверьте правильность импортов в index.js'));
  console.log(chalk.cyan('4. Установите все необходимые зависимости'));
  console.log(chalk.cyan('5. Для локального тестирования на Windows может потребоваться Python для компиляции libsignal'));
}

console.log(chalk.gray('\n' + '='.repeat(50)));
console.log(chalk.blue('🔗 Для работы на сервере используйте SERVER_SETUP_GUIDE.md'));
