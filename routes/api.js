import express from 'express';
import fs from 'fs';
import path from 'path';

const router = express.Router();

// /api/users-data
router.get('/users-data', (req, res) => {
  if (global.lastUserData && global.lastUpdateTime) {
    res.json({
      users: Object.values(global.lastUserData),
      lastUpdate: global.lastUpdateTime,
      newTasks: global.newTasks || []
    });
  } else {
    res.json({ users: [], lastUpdate: null, newTasks: [] });
  }
});

// /api/user/:id
router.get('/user/:id', (req, res) => {
  const user = req.params.id;
  const statsDir = path.join(process.cwd(), 'user-stats');
  const filePath = path.join(statsDir, `${user}.json`);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Дані для користувача не знайдено' });
  }
  let data = {};
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  } catch {
    return res.status(500).json({ error: 'Помилка читання user-stats' });
  }
  // Парсимо дані з eolymp
  fetch(`https://basecamp.eolymp.com/uk/users/${user}`)
    .then(r => r.text())
    .then(html => {
      const cheerio = require('cheerio');
      const $ = cheerio.load(html);
      let tasksCount = 0, submissionsCount = 0;
      $('.MuiStack-root.ui-1kpp1xi').each((i, el) => {
        const label = $(el).find('.MuiTypography-labelLarge').text().trim();
        const value = $(el).find('.MuiTypography-headlineMedium').text().trim();
        if (label === 'Задачі') tasksCount = parseInt(value, 10);
        if (label === 'Відправки') submissionsCount = parseInt(value, 10);
      });
      data.tasksCount = tasksCount;
      data.submissionsCount = submissionsCount;
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      res.json(data);
    })
    .catch(() => {
      res.json(data);
    });
});

// /api/add-user
router.post('/add-user', express.json(), (req, res) => {
  const { id } = req.body;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, error: 'Некоректний id користувача' });
  }
  const usersPath = path.join(process.cwd(), 'users.json');
  let usersArr = [];
  try {
    usersArr = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));
  } catch {}
  if (usersArr.includes(id)) {
    return res.status(400).json({ success: false, error: 'Користувач вже існує' });
  }
  usersArr.push(id);
  fs.writeFileSync(usersPath, JSON.stringify(usersArr, null, 2), 'utf-8');
  // Створюємо user-stats/[id].json з базовою структурою
  const statsDir = path.join(process.cwd(), 'user-stats');
  if (!fs.existsSync(statsDir)) fs.mkdirSync(statsDir);
  const statsFile = path.join(statsDir, `${id}.json`);
  const statsObj = {
    id,
    fio: '',
    nickname: id,
    tasksCount: 0,
    submissionsCount: 0,
    completedTasks: [],
    newTasks: [],
    updated: new Date().toISOString()
  };
  fs.writeFileSync(statsFile, JSON.stringify(statsObj, null, 2), 'utf-8');
  console.log(`[SERVER] Додано користувача: ${id}`);
  res.json({ success: true });
});

// /api/set-interval
router.post('/set-interval', express.json(), (req, res) => {
  const interval = parseInt(req.body.interval, 10);
  if (!isNaN(interval) && interval > 0) {
    global.pollIntervalMin = interval;
    if (global.startPolling) global.startPolling();
    console.log(`[SERVER] Змінено інтервал оновлення: ${interval} хв`);
    res.json({ success: true });
  } else {
    res.status(400).json({ success: false, error: 'Invalid interval' });
  }
});

// /api/viewed-all
router.post('/viewed-all', express.json(), (req, res) => {
  const { viewed } = req.body;
  const statsDir = path.join(process.cwd(), 'user-stats');
  if (!fs.existsSync(statsDir)) fs.mkdirSync(statsDir);
  Object.entries(viewed).forEach(([user, tasks]) => {
    const filePath = path.join(statsDir, `${user}.json`);
    let stats = {};
    if (fs.existsSync(filePath)) {
      try {
        stats = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      } catch {}
    }
    // Очищаємо newTasks
    stats.newTasks = [];
    stats.viewedTasks = tasks;
    stats.updated = new Date().toISOString();
    fs.writeFileSync(filePath, JSON.stringify(stats, null, 2), 'utf-8');
  });
  console.log(`[SERVER] Збережено стан перегляду задач та статистику у user-stats/`);
  res.json({ success: true });
});

export default router;
