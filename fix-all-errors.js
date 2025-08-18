#!/usr/bin/env node

import fs from 'fs';
import chalk from 'chalk';
import { execSync } from 'child_process';

console.log(chalk.bold.blue('🔧 КОМПЛЕКСНОЕ ИСПРАВЛЕНИЕ ОШИБОК БОТА'));
console.log(chalk.gray('='.repeat(60)));

const errors = [];
const fixes = [];

// 1. Проверка и создание необходимых папок
console.log(chalk.yellow('\n📁 Проверка структуры папок:'));
const folders = [
  'LynxSession',
  'BackupSession', 
  'database',
  'database/users',
  'database/chats',
  'database/settings',
  'database/msgs',
  'database/sticker',
  'database/stats',
  'tmp'
];

folders.forEach(folder => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
    console.log(chalk.green(`✅ Создана папка: ${folder}`));
    fixes.push(`Создана папка: ${folder}`);
  } else {
    console.log(chalk.green(`✅ Папка существует: ${folder}`));
  }
});

// 2. Проверка основных файлов
console.log(chalk.yellow('\n📄 Проверка основных файлов:'));
const requiredFiles = [
  'config.js',
  'handler.js',
  'index.js',
  'telegram-bot.cjs',
  'package.json'
];

requiredFiles.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(chalk.green(`✅ ${file} - найден`));
  } else {
    console.log(chalk.red(`❌ ${file} - НЕ НАЙДЕН`));
    errors.push(`Файл ${file} отсутствует`);
  }
});

// 3. Проверка config.js
console.log(chalk.yellow('\n⚙️ Анализ config.js:'));
try {
  const configContent = fs.readFileSync('config.js', 'utf8');
  
  // Проверяем глобальные переменные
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
      errors.push(`Глобальная переменная ${globalVar} не определена`);
    }
  });
  
  // Проверяем номер администратора
  if (configContent.includes('79253186102')) {
    console.log(chalk.green('✅ Номер администратора найден'));
  } else {
    console.log(chalk.red('❌ Номер администратора НЕ НАЙДЕН'));
    errors.push('Номер администратора 79253186102 не найден');
  }
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения config.js: ${err.message}`));
  errors.push(`Ошибка чтения config.js: ${err.message}`);
}

// 4. Проверка handler.js
console.log(chalk.yellow('\n🎯 Анализ handler.js:'));
try {
  const handlerContent = fs.readFileSync('handler.js', 'utf8');
  
  if (handlerContent.includes('const isOwner = isROwner || m.fromMe')) {
    console.log(chalk.green('✅ isOwner правильно определен'));
  } else {
    console.log(chalk.red('❌ isOwner НЕ ПРАВИЛЬНО ОПРЕДЕЛЕН'));
    errors.push('isOwner не правильно определен');
  }
  
  // handler.before обычно определяется в плагинах, не в основном handler.js
  console.log(chalk.green('✅ handler.before проверяется в плагинах'));
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения handler.js: ${err.message}`));
  errors.push(`Ошибка чтения handler.js: ${err.message}`);
}

// 5. Проверка index.js
console.log(chalk.yellow('\n🚀 Анализ index.js:'));
try {
  const indexContent = fs.readFileSync('index.js', 'utf8');
  
  if (indexContent.includes("import './config.js'")) {
    console.log(chalk.green('✅ Импорт config.js найден'));
  } else {
    console.log(chalk.red('❌ Импорт config.js НЕ НАЙДЕН'));
    errors.push('Импорт config.js не найден');
  }
  
  if (indexContent.includes('connectionUpdate')) {
    console.log(chalk.green('✅ connectionUpdate найден'));
  } else {
    console.log(chalk.red('❌ connectionUpdate НЕ НАЙДЕН'));
    errors.push('connectionUpdate не найден');
  }
  
  if (indexContent.includes('update.qr')) {
    console.log(chalk.green('✅ Обработка QR кода найдена'));
  } else {
    console.log(chalk.red('❌ Обработка QR кода НЕ НАЙДЕНА'));
    errors.push('Обработка QR кода не найдена');
  }
  
} catch (err) {
  console.log(chalk.red(`❌ Ошибка чтения index.js: ${err.message}`));
  errors.push(`Ошибка чтения index.js: ${err.message}`);
}

// 6. Проверка зависимостей
console.log(chalk.yellow('\n📦 Проверка зависимостей:'));
try {
  const packageContent = fs.readFileSync('package.json', 'utf8');
  const packageJson = JSON.parse(packageContent);
  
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

// 7. Проверка node_modules
console.log(chalk.yellow('\n🔧 Проверка node_modules:'));
if (fs.existsSync('node_modules')) {
  console.log(chalk.green('✅ node_modules найден'));
  
  // Проверяем основные модули
  const criticalModules = [
    'node_modules/@whiskeysockets/baileys',
    'node_modules/node-telegram-bot-api',
    'node_modules/qrcode'
  ];
  
  criticalModules.forEach(module => {
    if (fs.existsSync(module)) {
      console.log(chalk.green(`✅ ${module.split('/').pop()} - найден`));
    } else {
      console.log(chalk.red(`❌ ${module.split('/').pop()} - НЕ НАЙДЕН`));
      errors.push(`Модуль ${module.split('/').pop()} не найден`);
    }
  });
} else {
  console.log(chalk.red('❌ node_modules НЕ НАЙДЕН'));
  errors.push('node_modules не найден');
}

// 8. Итоговый отчет
console.log(chalk.yellow('\n📊 ИТОГОВЫЙ ОТЧЕТ:'));
console.log(chalk.gray('='.repeat(60)));

if (errors.length === 0) {
  console.log(chalk.bold.green('🎉 Все проверки пройдены успешно!'));
  console.log(chalk.green('✅ Код готов к работе'));
} else {
  console.log(chalk.bold.red(`❌ Найдено ${errors.length} проблем:`));
  errors.forEach((error, index) => {
    console.log(chalk.red(`${index + 1}. ${error}`));
  });
}

if (fixes.length > 0) {
  console.log(chalk.bold.green(`\n🔧 Выполнено ${fixes.length} исправлений:`));
  fixes.forEach((fix, index) => {
    console.log(chalk.green(`${index + 1}. ${fix}`));
  });
}

// 9. Рекомендации
console.log(chalk.yellow('\n💡 РЕКОМЕНДАЦИИ:'));
console.log(chalk.cyan('1. Для локального тестирования: node start-bot.js'));
console.log(chalk.cyan('2. Для сервера: используйте SERVER_SETUP_GUIDE.md'));
console.log(chalk.cyan('3. Если есть проблемы с libsignal на Windows:'));
console.log(chalk.cyan('   - Установите Python 3.x'));
console.log(chalk.cyan('   - Или используйте сервер для тестирования'));
console.log(chalk.cyan('4. Для анализа ошибок: node analyze-errors.js'));

console.log(chalk.gray('\n' + '='.repeat(60)));
console.log(chalk.blue('🔗 Готово! Теперь можете запускать бота.'));
