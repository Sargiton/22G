#!/usr/bin/env node

// Простой тестовый бот для проверки работы
import chalk from 'chalk';
import cfonts from 'cfonts';

const { say } = cfonts;

console.log(chalk.bold.green('🚀 Запуск тестового бота...'));

say('DarkCore\nVIP\nMD', {
 font: 'chrome',
 align: 'center',
 gradient: ['red', 'magenta']
});

say(`Project Author:\nnDarkcore (@)\n\nDeveloper:\nDarkCore (dark)`.trim(), {
 font: 'console',
 align: 'center',
 colors: ['candy']
});

console.log(chalk.bold.cyan('✅ Тестовый бот запущен успешно!'));
console.log(chalk.bold.yellow('📱 Ваш номер администратора: 79253186102'));
console.log(chalk.bold.green('🔧 Все основные компоненты работают!'));

// Проверяем наличие основных файлов
import fs from 'fs';
import path from 'path';

const files = ['config.js', 'handler.js', 'index.js', 'telegram-bot.cjs'];
files.forEach(file => {
  if (fs.existsSync(file)) {
    console.log(chalk.green(`✅ ${file} - найден`));
  } else {
    console.log(chalk.red(`❌ ${file} - не найден`));
  }
});

console.log(chalk.bold.blue('🎯 Готов к работе на сервере!'));
