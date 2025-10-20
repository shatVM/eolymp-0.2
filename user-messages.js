// ...існуючий код...

// Додавання нового користувача через POST /api/add-user
// (переміщено після створення app)


// Periodic user data polling and change detection
import express from 'express';
import axios from 'axios';
import * as cheerio from 'cheerio';
import path from 'path';
import hbs from 'hbs';
import fs from 'fs';


const users = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'users.json'), 'utf-8'));

const app = express();

import apiRouter from './routes/api.js';
app.use('/api', apiRouter);


let lastUserData = {};
// Ініціалізація lastUserData з user-stats при старті
const statsDirInit = path.join(process.cwd(), 'user-stats');
if (fs.existsSync(statsDirInit)) {
  const statFiles = fs.readdirSync(statsDirInit).filter(f => f.endsWith('.json'));
  for (const file of statFiles) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(statsDirInit, file), 'utf-8'));
      lastUserData[data.id || file.replace('.json','')] = data;
    } catch {}
  }
}
let lastUpdateTime = null;
let newTasks = [];

async function pollUserData() {
  // Вивід вмісту users.json у консоль
  try {
    const usersRaw = fs.readFileSync(path.join(process.cwd(), 'users.json'), 'utf-8');
    console.log('[SERVER] users.json:', usersRaw);
  } catch (err) {
    console.log('[SERVER] Не вдалося прочитати users.json:', err.message);
  }
  const statsDir = path.join(process.cwd(), 'user-stats');
  if (!fs.existsSync(statsDir)) fs.mkdirSync(statsDir);
  lastUserData = {};
  // Оновлюємо масив користувачів з users.json при кожному poll
  let usersArr = [];
  try {
    usersArr = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'users.json'), 'utf-8'));
  } catch {}
  for (const user of usersArr) {
    const filePath = path.join(statsDir, `${user}.json`);
    let data = null;
    try {
      data = await fetchUserData(user);
    } catch {}
    let prevStats = { completedTasks: [], newTasks: [] };
    if (fs.existsSync(filePath)) {
      try {
        prevStats = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch {}
    } else {
      // Якщо файл не існує, створюємо базову структуру
      const emptyStats = {
        id: user,
        fio: user,
        completedTasks: [],
        newTasks: [],
        updated: new Date().toISOString()
      };
      fs.writeFileSync(filePath, JSON.stringify(emptyStats, null, 2), 'utf-8');
      prevStats = emptyStats;
    }
    let completedTasks = [];
    let fio = user;
    if (data && Array.isArray(data.tasks)) {
      completedTasks = data.tasks.map(t => ({
        id: t.number,
        title: t.title,
        time: t.time,
        tries: t.tries ? Number(t.tries) : null
      }));
      fio = data.fio || data.login || user;
    }
    const prevIds = prevStats.completedTasks ? prevStats.completedTasks.map(t => t.id) : [];
    const currentIds = completedTasks.map(t => t.id);
    const newTasks = currentIds.filter(id => !prevIds.includes(id));
    const statsObj = {
      id: user,
      fio,
      completedTasks,
      newTasks,
      updated: new Date().toISOString()
    };
    fs.writeFileSync(filePath, JSON.stringify(statsObj, null, 2), 'utf-8');
    lastUserData[user] = statsObj;
    // --- Логування даних користувача ---
    console.log(`[USER] ${user}: задач отримано: ${completedTasks.length}, нових: ${newTasks.length}`);
  }
  lastUpdateTime = new Date().toLocaleTimeString('uk-UA', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
  console.log(`[SERVER] Оновлення: ${lastUpdateTime}`);
  console.log(`[SERVER] Дані успішно отримано для всіх користувачів! (${users.length}) о ${new Date().toLocaleTimeString()}`);
}
  // --- Динамічний інтервал оновлення ---
  let pollIntervalMin = 5;
  let pollTimer = null;

  function getIntervalFromState() {
    return pollIntervalMin || 5;
  }

  function startPolling() {
  if (pollTimer) clearInterval(pollTimer);
  pollTimer = setInterval(pollUserData, pollIntervalMin * 60 * 1000);
  }

  startPolling();

// Initial poll
// --- Видалено, тепер polling через startPolling ---


async function fetchUserData(user) {
  const url = `https://basecamp.eolymp.com/uk/users/${user}`;
  try {
    const { data } = await axios.get(url);
    console.log(`[SERVER] Відповідь від сайту ОК для користувача ${user}`);
    const $ = cheerio.load(data);
    let fio = $('div.MuiStack-root.ui-1ofqig9 .MuiTypography-bodyLarge').first().text().trim();
    const login = $('div.MuiStack-root.ui-1ofqig9 .MuiTypography-headlineLarge').first().text().trim();
    const tasks = [];
    $('div.MuiButtonBase-root.ui-lawvka').each((i, el) => {
      const $el = $(el);
      const problemLink = $el.find('a[href^="/uk/problems/"]');
      const problemTitle = problemLink.text().replace(/ \(#\d+\)/, '').trim();
      const problemNumberMatch = problemLink.attr('href') ? problemLink.attr('href').match(/\/(\d+)/) : null;
      const problemNumber = problemNumberMatch ? problemNumberMatch[1] : '';
      let tries = '';
      const triesText = $el.find('.MuiTypography-bodyLarge').text();
      if (triesText.includes('з першої спроби')) {
        tries = '1';
      } else {
        const triesMatch = triesText.match(/з (\d+) спроби/);
        if (triesMatch) {
          tries = triesMatch[1];
        }
      }
      const time = $el.find('.MuiTypography-bodyMedium span').attr('title') || $el.find('.MuiTypography-bodyMedium span').text();
      if (problemNumber && problemTitle) {
        tasks.push({
          title: problemTitle,
          number: problemNumber,
          tries,
          time
        });
      }
    });
    // Якщо користувач не знайдений (немає задач і немає ПІБ)
    if (!fio && tasks.length === 0) {
      console.log(`[SERVER] Користувач ${user} не знайдений або не має задач.`);
      return null;
    }
    return { user, fio, login, tasks };
  } catch (err) {
    console.log(`[SERVER] Користувач ${user} не знайдений: ${err.message}`);
    return null;
  }
}


app.use(express.static(path.join(process.cwd(), 'public')));
app.set('view engine', 'hbs');
app.set('views', path.join(process.cwd(), 'views_hbs'));
hbs.registerHelper('json', function(context) {
  return JSON.stringify(context);
});


app.get('/', (req, res) => {
  res.render('index', { users });
});

// Сторінка задач
app.get('/tasks', async (req, res) => {
  // Збираємо дані для задач під час опрацювання користувачів
  const taskMap = {};
  for (const user of users) {
    const data = await fetchUserData(user);
    for (const task of data.tasks) {
      if (!taskMap[task.number]) {
        taskMap[task.number] = {
          number: task.number,
          title: task.title,
          users: []
        };
      }
      taskMap[task.number].users.push({
        user: data.user,
        name: data.name || data.user,
        tries: task.tries
      });
    }
  }
  const tasks = Object.values(taskMap);
  console.log('TASKS:', JSON.stringify(tasks, null, 2));
  res.render('tasks', { tasks });
});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  const restartTime = new Date().toLocaleTimeString('uk-UA', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
  console.log(`[SERVER] Перезапуск: ${restartTime}`);
  console.log(`Server running on http://localhost:${PORT}`);
});
