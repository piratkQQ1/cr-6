const Telegraf = require('telegraf');
const Extra = require('telegraf/extra');
const Markup = require('telegraf/markup');


const BOT_TOKEN = '8306391819:AAF__Yos4upjhQvp2qNcLPydKXHmqTp-Of0';


const bot = new Telegraf(BOT_TOKEN);


const BALL_ANSWERS = [
  
    'Безусловно! ✅',
    'Да, это так! 👍',
    'Совершенно верно! ✅',
    'Вероятность 100% 📈',
    'Звезды говорят "да" ⭐',
    'Не сомневайся! 💪',
    'Конечно же да! ✅',
    'Абсолютно точно! ✔️',
  
    'Возможно 🤔',
    'Сложно сказать точно 😐',
    'Не могу сейчас ответить ⏳',
    'Спроси позже ⌛',
    'Духи не отвечают 👻',
    'Пока не ясно 🌫️',
    'Шар туманится 🔮',
    'Может быть 🤷',
    
    
    'Нет шансов ❌',
    'Не стоит рассчитывать 👎',
    'Очень сомнительно 🤨',
    'Лучше не надо 🚫'
];


let userHistory = {};


function getRandomAnswer() {
    const index = Math.floor(Math.random() * BALL_ANSWERS.length);
    return BALL_ANSWERS[index];
}


function saveQuestion(userId, question) {

    if (!userHistory[userId]) {
        userHistory[userId] = [];
    }
    
    
    userHistory[userId].unshift(question);
    
 
    if (userHistory[userId].length > 5) {
        userHistory[userId] = userHistory[userId].slice(0, 5);
    }
    
    console.log(`[ИСТОРИЯ] Пользователь ${userId}: сохранен вопрос`);
}


function getHistory(userId) {
    if (!userHistory[userId] || userHistory[userId].length === 0) {
        return '📭 У тебя еще нет истории вопросов.\nЗадай первый вопрос магическому шару!';
    }
    
    let text = '📜 <b>Твои последние вопросы:</b>\n\n';
    userHistory[userId].forEach((question, index) => {
        text += `${index + 1}. ${question}\n`;
    });
    
    return text;
}


const mainKeyboard = Markup.keyboard([
    ['🔮 Спросить шар'],
    ['📜 История вопросов', 'ℹ️ Справка']
]).resize().extra();


const afterAnswerKeyboard = Markup.keyboard([
    ['✨ Спросить ещё'],
    ['📜 История вопросов', 'ℹ️ Справка']
]).resize().extra();


bot.command('start', (ctx) => {
    const userName = ctx.from.first_name || 'друг';
    
    const welcomeText = 
        `✨ <b>Привет, ${userName}!</b> ✨\n\n` +
        `Я — <b>Магический шар</b> 🎱\n` +
        `Задавай мне любые вопросы, а я дам мудрый ответ!\n\n` +
        `Можно написать вопрос или нажать кнопку ниже:`;
    
    ctx.reply(welcomeText, mainKeyboard);
});


bot.command('help', (ctx) => {
    const helpText = 
        `📖 <b>Справка по Магическому шару</b>\n\n` +
        `🎯 <b>Как пользоваться:</b>\n` +
        `• Напиши любой вопрос\n` +
        `• Или нажми кнопку "🔮 Спросить шар"\n` +
        `• Получишь случайный ответ\n\n` +
        `📝 <b>История вопросов:</b>\n` +
        `• Бот сохраняет твои последние 5 вопросов\n` +
        `• Посмотреть можно в любой момент\n\n` +
        `💡 <b>Примеры вопросов:</b>\n` +
        `• "Сдам ли я экзамен?"\n` +
        `• "Получу ли я пятерку?"\n` +
        `• "Что ждет меня завтра?"\n` +
        `• "Стоит ли идти гулять?"`;
    
    ctx.reply(helpText, mainKeyboard);
});


bot.hears('🔮 Спросить шар', (ctx) => {
    const userName = ctx.from.first_name || 'друг';
    const answer = getRandomAnswer();
    
    const responseText = 
        `🎱 <b>${userName}, Магический шар говорит:</b>\n\n` +
        `<i>"${answer}"</i>\n\n` +
        `Хочешь узнать что-то еще?`;
    
    ctx.reply(responseText, afterAnswerKeyboard);
});


bot.hears(' Спросить ещё', (ctx) => {
    ctx.reply('Напиши свой новый вопрос или нажми кнопку:', mainKeyboard);
});


bot.hears(' История вопросов', (ctx) => {
    const userId = ctx.from.id;
    const historyText = getHistory(userId);
    
    ctx.reply(historyText, mainKeyboard);
});


bot.hears('ℹ Справка', (ctx) => {
    const helpText = 
        `ℹ <b>Помощь</b>\n\n` +
        `Просто напиши любой вопрос!\n` +
        `Или нажми "🔮 Спросить шар" для быстрого ответа.\n\n` +
        `История сохраняет 5 последних вопросов.`;
    
    ctx.reply(helpText, mainKeyboard);
});



bot.on('text', (ctx) => {
    const message = ctx.message.text;
    const userId = ctx.from.id;
    const userName = ctx.from.first_name || 'друг';
    

    if (message.startsWith('/') || 
        message === '🔮 Спросить шар' ||
        message === ' Спросить ещё' ||
        message === ' История вопросов' ||
        message === 'ℹ Справка') {
        return;
    }
    
   
    saveQuestion(userId, message);
    

    const answer = getRandomAnswer();
    

    const responseText = 
        `🎱 <b>${userName}, твой вопрос:</b>\n` +
        `<i>"${message}"</i>\n\n` +
        `<b>Ответ Магического шара:</b>\n` +
        `<i>"${answer}"</i>\n\n` +
        `Есть еще вопросы?`;
    
    ctx.reply(responseText, afterAnswerKeyboard);
});


bot.catch((err) => {
    console.log('❌ Ошибка в боте:', err);
});


console.log('🔮 Магический шар запускается...');
console.log(' Ожидание сообщений...');

bot.startPolling();

console.log('✅ Бот успешно запущен!');
console.log('📱 Найди своего бота в Telegram и напиши /start');
