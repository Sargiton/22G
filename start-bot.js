#!/usr/bin/env node

// Скрипт для запуска WhatsApp бота с правильными параметрами
import { spawn } from 'child_process';
import chalk from 'chalk';

console.log(chalk.bold.blue('🚀 Запуск WhatsApp бота...'));

// Параметры для запуска
const args = [
  '--max-old-space-size=512',
  '--no-warnings',
  '--expose-gc',
  'index.js'
];

// Запускаем бота
const bot = spawn('node', args, {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_TLS_REJECT_UNAUTHORIZED: '0',
    NODE_OPTIONS: '--max-old-space-size=512'
  }
});

bot.on('error', (err) => {
  console.error(chalk.red('❌ Ошибка запуска бота:'), err);
});

bot.on('close', (code) => {
  console.log(chalk.yellow(`📱 Бот завершил работу с кодом: ${code}`));
});

// Обработка сигналов для корректного завершения
process.on('SIGINT', () => {
  console.log(chalk.yellow('\n🛑 Получен сигнал завершения...'));
  bot.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log(chalk.yellow('\n🛑 Получен сигнал завершения...'));
  bot.kill('SIGTERM');
  process.exit(0);
});
