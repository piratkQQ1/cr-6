const fetch = require('node-fetch');


const BOT_TOKEN = '8306391819:AAF__Yos4upjhQvp2qNcLPydKXHmqTp-Of0'; // Заменить на свой токен!
const BASE_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

const BALL_ANSWERS = [
    // Положительные (
    'Безусловно!',
    'Да, это так!',
    'Совершенно верно!',
    'Вероятность 100%',
    'Звезды говорят "да"',
    'Не сомневайся!',
    'Конечно же да!',
    'Абсолютно точно!',
    
    // Нейтральные 
    'Возможно',
    'Сложно сказать точно',
    'Не могу сейчас ответить',
    'Спроси позже',
    'Духи не отвечают',
    'Пока не ясно',
    'Шар туманится',
    'Может быть',
    
    // Отрицательные 
    'Нет шансов',
    'Не стоит рассчитывать',
    'Очень сомнительно',
    'Лучше не надо'
];

// === ПЕРЕМЕННЫЕ ДЛЯ ХРАНЕНИЯ ДАННЫХ ===

let userHistory = {};

// Функция отправки сообщения
async function sendMessage(chatId, text, keyboard = null) {
    const data = {
        chat_id: chatId,
        text: text,
        parse_mode: 'HTML'
    };
    
    // клавиатура
    if (keyboard) {
        data.reply_markup = JSON.stringify({
            keyboard: keyboard,
            resize_keyboard: true
        });
    }
    
    try {
        const response = await fetch(`${BASE_URL}/sendMessage`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        return await response.json();
    } catch (error) {
        console.log('❌ Ошибка отправки:', error.message);
        return null;
    }
}

// Функция получения обновлений
async function getUpdates(offset) {
    try {
        const response = await fetch(`${BASE_URL}/getUpdates?offset=${offset}&timeout=30`);
        const data = await response.json();
        
        if (data.ok && data.result) {
            return data.result;
        }
        return [];
    } catch (error) {
        console.log('❌ Ошибка получения обновлений:', error.message);
        return [];
    }
}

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
    
    console.log(`📝 Сохранен вопрос для пользователя ${userId}: ${question}`);
}

function getHistoryText(userId) {
    if (!userHistory[userId] || userHistory[userId].length === 0) {
        return '📭 У тебя еще нет истории вопросов.\nЗадай первый вопрос!';
    }
    
    let text = '📜 <b>Твои последние вопросы:</b>\n\n';
    userHistory[userId].forEach((question, index) => {
        text += `${index + 1}. ${question}\n`;
    });
    
    return text;
}

//ОСНОВНАЯ ЛОГИКА БОТА 
const MAIN_KEYBOARD = [
    [' Спросить шар'],
    [' История вопросов', 'ℹ Справка']
];


const AFTER_ANSWER_KEYBOARD = [
    [' Спросить ещё'],
    [' История вопросов', 'ℹ Справка']
];


async function handleStart(chatId, userName) {
    const welcomeText = 
        ` <b>Привет, ${userName}!</b> \n\n` +
        `Я — <b>Магический шар</b> 🎱\n` +
        `Задавай мне любые вопросы, а я дам мудрый ответ!\n\n` +
        `Напиши свой вопрос или нажми кнопку:`;
    
    await sendMessage(chatId, welcomeText, MAIN_KEYBOARD);
}


async function handleHelp(chatId) {
    const helpText =
        `📖 <b>Справка по Магическому шару</b>\n\n` +
        `🎯 <b>Как пользоваться:</b>\n` +
        `• Напиши любой вопрос\n` +
        `• Или нажми кнопку "🔮 Спросить шар"\n` +
        `• Получишь случайный ответ\n\n` +
        `📝 <b>История:</b>\n` +
        `• Бот сохраняет твои последние 5 вопросов\n` +
        `• Посмотреть можно в любой момент\n\n` +
        `💡 <b>Примеры вопросов:</b>\n` +
        `• "Сдам ли я экзамен?"\n` +
        `• "Получу ли я пятерку?"\n` +
        `• "Что ждет меня завтра?"\n` +
        `• "Стоит ли идти гулять?"`;
    
    await sendMessage(chatId, helpText, MAIN_KEYBOARD);
}


async function handleAskBall(chatId, userId, userName) {
    const answer = getRandomAnswer();
    const responseText =
        `🎱 <b>${userName}, Магический шар говорит:</b>\n\n` +
        `"<i>${answer}</i>"\n\n` +
        `Хочешь узнать что-то еще?`;
    
    await sendMessage(chatId, responseText, AFTER_ANSWER_KEYBOARD);
}

// "История вопросов"
async function handleHistory(chatId, userId) {
    const historyText = getHistoryText(userId);
    await sendMessage(chatId, historyText, MAIN_KEYBOARD);
}


async function handleQuestion(chatId, userId, userName, question) {
    // Сохраняем вопрос
    saveQuestion(userId, question);
    const answer = getRandomAnswer();
    
    // Формируем ответ
    const responseText =
        `🎱 <b>${userName}, твой вопрос:</b>\n` +
        `"<i>${question}</i>"\n\n` +
        `<b>Ответ Магического шара:</b>\n` +
        `"<i>${answer}</i>"\n\n` +
        `Есть еще вопросы?`;
    
    await sendMessage(chatId, responseText, AFTER_ANSWER_KEYBOARD);
}

// ГЛАВНАЯ ФУНКЦИЯ 
async function runBot() {
    console.log('🔮 Запуск Магического шара...');
    console.log(' Ожидание подключения...');
    
    let lastUpdateId = 0;
    
    while (true) {
        try {
            
            const updates = await getUpdates(lastUpdateId + 1);
            
            for (const update of updates) {
          
                lastUpdateId = update.update_id;
                
                // Проверяем, есть ли сообщение
                if (update.message) {
                    const message = update.message;
                    const chatId = message.chat.id;
                    const userId = message.from.id;
                    const userName = message.from.first_name || 'друг';
                    const text = message.text || '';
                    
                    console.log(`📩 Новое сообщение от ${userName}: ${text}`);
                    
                    // Обработка команд
                    if (text === '/start') {
                        await handleStart(chatId, userName);
                    }
                    else if (text === '/help') {
                        await handleHelp(chatId);
                    }
                    // Обработка кнопок
                    else if (text === '🔮 Спросить шар') {
                        await handleAskBall(chatId, userId, userName);
                    }
                    else if (text === ' Спросить ещё') {
                        await sendMessage(chatId, 'Напиши свой вопрос:', MAIN_KEYBOARD);
                    }
                    else if (text === ' История вопросов') {
                        await handleHistory(chatId, userId);
                    }
                    else if (text === 'ℹ Справка') {
                        await handleHelp(chatId);
                    }
                    // Обработка обычных вопросов 
                    else if (text && !text.startsWith('/')) {
                        await handleQuestion(chatId, userId, userName, text);
                    }
                }
            }
            
            // Пауза между проверками
            await new Promise(resolve => setTimeout(resolve, 1000));
            
        } catch (error) {
            console.log(' Ошибка в основном цикле:', error.message);
            console.log(' Повторная попытка через 5 секунд...');
            await new Promise(resolve => setTimeout(resolve, 5000));
        }
    }
}

//ЗАПУСК ПРОГРАММЫ


runBot().catch(error => {
    console.log('💥 Критическая ошибка:', error);
    process.exit(1);
});