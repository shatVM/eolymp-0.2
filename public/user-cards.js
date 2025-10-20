const users = window.USER_LIST;
const container = document.getElementById('user-cards');
let userDataList = [];

function renderCollapsible(usersData) {
  container.innerHTML = `<ul class="collapsible" id="user-collapsible"></ul>`;
  const collapsible = document.getElementById('user-collapsible');
  usersData.forEach((data, idx) => {
      let tasksHtml = '';
      (data.tasks||[]).forEach(task => {
        tasksHtml += `<li class="collection-item" style="display:flex; align-items:center; justify-content:space-between;">
          <span class="task-title" style="flex:1;">
            <a class="task-link" href="https://basecamp.eolymp.com/uk/problems/${task.number}" target="_blank" rel="noopener noreferrer">${task.title} <span class="grey-text">(#${task.number})</span></a>
          </span>
          <span style="display:flex; align-items:center;">
            <span class="task-time grey-text" style="margin-right:1em;">${task.time || ''}</span>
            <span class="task-tries badge blue white-text" style="margin-left:0.5em;">${task.tries || ''}</span>
          </span>
        </li>`;
    });
      const taskCount = data.tasks ? data.tasks.length : 0;
      const header = `<div style="display:flex; align-items:center; justify-content:space-between; width:100%">
        <a class="card-title-link" href="https://basecamp.eolymp.com/uk/users/${data.user}" target="_blank" rel="noopener noreferrer" style="flex:1;">
          ${data.fio ? data.fio : ''}
          ${data.login ? `<span class='grey-text' style='font-size:0.9em; margin-left:0.5em;'>(${data.login})</span>` : ''}
        </a>
        <span class="badge blue white-text" style="margin-left:1em;">${taskCount}</span>
      </div>`;
    const body = `${data.error ? `<p class="red-text">${data.error}</p>` : ''}
      <div class="card-task-list">
        <ul class="collection">${tasksHtml}</ul>
      </div>`;
    const li = document.createElement('li');
    li.innerHTML = `<div class="collapsible-header">${header}</div><div class="collapsible-body">${body}</div>`;
    collapsible.appendChild(li);
  });
  M.Collapsible.init(collapsible, {accordion: false});
  // Collapse all by default
  const items = collapsible.querySelectorAll('.collapsible-header');
  items.forEach((header, i) => {
    if (header.parentElement.classList.contains('active')) {
      header.parentElement.classList.remove('active');
    }
  });
}

function fetchAllUsers() {
  userDataList = [];
  let completed = 0;
  users.forEach((user, idx) => {
    setTimeout(() => {
      fetch(`/api/user/${user}`)
        .then(r => r.json())
        .then(data => {
          // Додаємо парсинг eolymp профілю
          fetch(`https://basecamp.eolymp.com/uk/users/${user}`)
            .then(r => r.text())
            .then(html => {
              const parser = new DOMParser();
              const doc = parser.parseFromString(html, 'text/html');
              let tasksCount = 0, submissionsCount = 0;
              doc.querySelectorAll('.MuiStack-root.ui-1kpp1xi').forEach(stack => {
                const label = stack.querySelector('.MuiTypography-labelLarge');
                const value = stack.querySelector('.MuiTypography-headlineMedium');
                if (label && value) {
                  if (label.textContent.trim() === 'Задачі') tasksCount = parseInt(value.textContent.trim(), 10);
                  if (label.textContent.trim() === 'Відправки') submissionsCount = parseInt(value.textContent.trim(), 10);
                }
              });
              data.tasksCount = tasksCount;
              data.submissionsCount = submissionsCount;
              userDataList.push(data);
              completed++;
              if (completed === users.length) {
                renderCollapsible(userDataList);
              }
            })
            .catch(() => {
              userDataList.push(data);
              completed++;
              if (completed === users.length) {
                renderCollapsible(userDataList);
              }
            });
        });
    }, idx * 400);
  });
}

document.addEventListener('DOMContentLoaded', function() {
  // --- Додавання нового користувача ---
  const addUserBtn = document.getElementById('add-user-btn');
  const addUserInput = document.getElementById('add-user-input');
  if (addUserBtn && addUserInput) {
    addUserBtn.onclick = function() {
      const newId = addUserInput.value.trim();
      if (!newId) return;
      fetch('/api/add-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: newId })
      })
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          addUserInput.value = '';
          location.reload();
        } else {
          alert(data.error || 'Помилка додавання користувача');
        }
      });
    };
  }

  // --- UI blocks ---
  const container = document.getElementById('user-cards');
  const mainContainer = container.closest('.container') || document.body;
  // Block for update info and interval selector
  const updateBlock = document.createElement('div');
  updateBlock.className = '';
  updateBlock.style.marginBottom = '1em';
  updateBlock.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:flex-end; gap:1em;">
      <span id="update-label" style="font-weight:500;">Оновлено:</span>
      <span id="update-time" style="margin-right:1em;"></span>
      <label for="update-interval" style="margin-right:0.5em;">Інтервал:</label>
      <select id="update-interval" style="width:auto;">
        <option value="1">1 хв</option>
        <option value="2">2 хв</option>
        <option value="5" selected>5 хв</option>
        <option value="10">10 хв</option>
      </select>
    </div>
  `;
  mainContainer.insertBefore(updateBlock, container);

  // Block for sorting
  const filterBlock = document.createElement('div');
  filterBlock.className = '';
  filterBlock.style.marginBottom = '1.5em';
  filterBlock.innerHTML = `
    <div style="display:flex; align-items:center; justify-content:flex-end; gap:1em;">
      <span style="font-weight:500;">Сортувати:</span>
      <button id="sort-surname" class="btn blue white-text">За прізвищем <span id="arrow-surname">▼</span></button>
      <button id="sort-tasks" class="btn blue white-text">За кількістю задач <span id="arrow-tasks">▼</span></button>
    </div>
  `;
  mainContainer.insertBefore(filterBlock, container);

  // Handle interval radio buttons in navbar and polling
  const radio1 = document.getElementById('nav-interval-1');
  const radio5 = document.getElementById('nav-interval-5');
  let updateInterval = localStorage.getItem('updateInterval') || '5';
  if (updateInterval === '1' && radio1) radio1.checked = true;
  else if (radio5) radio5.checked = true;
  let pollTimer = null;

  function startPolling() {
    if (pollTimer) clearInterval(pollTimer);
    pollTimer = setInterval(() => {
      fetchAllUsers();
      startTimerBar();
      updateLastUpdateTime();
    }, parseInt(updateInterval, 10) * 60 * 1000);
    startTimerBar();
    updateLastUpdateTime();
  }

  function updateLastUpdateTime() {
    const el = document.getElementById('last-update');
    if (el) {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2,'0');
      const mm = String(now.getMinutes()).padStart(2,'0');
      el.textContent = `Оновлено: ${hh}:${mm}`;
    }
  }

  function setIntervalAndPoll(val) {
    updateInterval = val;
    localStorage.setItem('updateInterval', updateInterval);
    fetch('/api/set-interval', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ interval: updateInterval })
    });
    startPolling();
  }

  // --- Смужка таймера до оновлення ---
  const timerBar = document.createElement('div');
  timerBar.id = 'update-timer-bar';
  timerBar.style.height = '4px';
  timerBar.style.background = 'linear-gradient(90deg,#1565c0,#42a5f5)';
  timerBar.style.width = '100%';
  timerBar.style.transition = 'width 0.2s linear';
  timerBar.style.marginBottom = '0.5em';
  mainContainer.insertBefore(timerBar, container);

  let timerBarFrame = null;
  function startTimerBar() {
    let duration = parseInt(updateInterval,10)*60; // seconds
    let startTime = Date.now();
    let endTime = startTime + duration*1000;
    timerBar.style.width = '100%';
    if (timerBarFrame) cancelAnimationFrame(timerBarFrame);
    function animateBar() {
      let now = Date.now();
      let percent = Math.max(0, (endTime-now)/(duration*1000))*100;
      timerBar.style.width = percent + '%';
      if (percent > 0) {
        timerBarFrame = requestAnimationFrame(animateBar);
      } else {
        timerBar.style.width = '100%';
        startTime = Date.now();
        endTime = startTime + duration*1000;
        timerBarFrame = requestAnimationFrame(animateBar);
      }
    }
    animateBar();
  }
  if (radio1) radio1.addEventListener('change', function() { if (radio1.checked) setIntervalAndPoll('1'); });
  if (radio5) radio5.addEventListener('change', function() { if (radio5.checked) setIntervalAndPoll('5'); });

  // --- Оновлення при завантаженні ---
  fetchAllUsers();
  // Таймер запускається тільки після першого отримання всіх даних
  let firstLoaded = false;
  const origRenderCollapsible = renderCollapsible;
  renderCollapsible = function(usersData) {
    origRenderCollapsible(usersData);
    if (!firstLoaded) {
      startPolling();
      firstLoaded = true;
    }
  };

  let currentSort = 'tasks';
  let sortDirection = 'desc'; // 'asc' or 'desc'
  let lastUsersData = [];

  function sortUsers(usersData) {
    if (!Array.isArray(usersData)) return [];
    let sorted;
    if (currentSort === 'surname') {
      sorted = [...usersData].sort((a, b) => {
        const aSurname = (a.fio || '').split(' ')[0] || '';
        const bSurname = (b.fio || '').split(' ')[0] || '';
        return aSurname.localeCompare(bSurname, 'uk');
      });
    } else if (currentSort === 'tasks') {
      sorted = [...usersData].sort((a, b) => {
        const aCount = Number(a.tasksCount ?? (a.tasks?.length ?? 0));
        const bCount = Number(b.tasksCount ?? (b.tasks?.length ?? 0));
        return bCount - aCount;
      });
    } else if (currentSort === 'submissions') {
      sorted = [...usersData].sort((a, b) => {
        const aCount = Number(a.submissionsCount ?? 0);
        const bCount = Number(b.submissionsCount ?? 0);
        return bCount - aCount;
      });
    }
    if (sortDirection === 'asc') sorted.reverse();
    return sorted;
  }

  function renderCollapsibleSorted(usersData) {
    // Додаю кнопку "Переглянуто все" (тільки один раз)
    var viewedAllBtn = document.getElementById('viewed-all-btn');
    if (!viewedAllBtn) {
      viewedAllBtn = document.createElement('button');
      viewedAllBtn.id = 'viewed-all-btn';
      viewedAllBtn.className = 'btn green white-text';
      viewedAllBtn.style.margin = '1em 0';
      viewedAllBtn.textContent = 'Переглянуто все';
      filterBlock.parentNode.insertBefore(viewedAllBtn, filterBlock.nextSibling);
      viewedAllBtn.onclick = function() {
        const allBadges = document.querySelectorAll('.badge.green');
        allBadges.forEach(b => b.style.display = 'none');
        // Синхронізація перегляду на сервері
        const viewed = {};
        lastUsersData.forEach(u => {
          if (Array.isArray(u.tasks)) {
            viewed[u.user] = u.tasks.map(t => t.number);
          }
        });
        fetch('/api/viewed-all', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ viewed })
        });
      };
    }
  lastUsersData = usersData;
    const sorted = sortUsers(usersData);
    // Зберігаємо стан розкриття карток
    const prevExpanded = {};
    const oldCollapsible = document.getElementById('user-collapsible');
    if (oldCollapsible) {
      oldCollapsible.querySelectorAll('.collapsible-header').forEach((header, idx) => {
        if (header.parentElement.classList.contains('active')) {
          prevExpanded[idx] = true;
        }
      });
    }
    container.innerHTML = `<ul class="collapsible" id="user-collapsible"></ul>`;
    const collapsible = document.getElementById('user-collapsible');
    sorted.forEach((data, idx) => {
      if (!data) return;
      // Формуємо tasksHtml для нової структури
      let tasksHtml = '';
      (data.completedTasks || []).forEach(task => {
        const isNew = (data.newTasks || []).includes(task.id);
        tasksHtml += `<li class="collection-item" style="display:flex; align-items:center; justify-content:space-between;">
          <span class="task-title" style="flex:1;">
            <a class="task-link" href="https://basecamp.eolymp.com/uk/problems/${task.id}" target="_blank" rel="noopener noreferrer">${task.title} <span class="grey-text">(#${task.id})</span></a>
          </span>
          <span style="display:flex; align-items:center;">
            <span class="task-time grey-text" style="margin-right:1em;">${task.time || ''}</span>
            <span class="task-tries badge blue white-text" style="margin-left:0.5em;">${task.tries || ''}</span>
            ${isNew ? '<span class="badge green white-text task-new-badge" style="margin-left:0.5em;">new</span>' : ''}
          </span>
        </li>`;
      });
      const taskCount = (data.completedTasks || []).length;
      const header = `<div style="display:flex; align-items:center; justify-content:space-between; width:100%">
        <a class="card-title-link" href="https://basecamp.eolymp.com/uk/users/${data.id}" target="_blank" rel="noopener noreferrer" style="flex:1;">
          ${data.fio ? data.fio : ''}
        </a>
        <span class="badge blue white-text" style="margin-left:1em;">${taskCount}</span>
      </div>`;
      const body = `<div class="card-task-list"><ul class="collection">${tasksHtml}</ul></div>`;
      const li = document.createElement('li');
      li.innerHTML = `<div class="collapsible-header">${header}</div><div class="collapsible-body">${body}</div>`;
      collapsible.appendChild(li);
      // Відновити стан розкриття
      if (prevExpanded[idx]) {
        li.classList.add('active');
      }
    });
    M.Collapsible.init(collapsible, {accordion: false});
    // Додаємо обробники для бейджів та розкриття (залишаємо як було)
    const items = collapsible.querySelectorAll('.collapsible-header');
    items.forEach((header, i) => {
      header.addEventListener('click', function() {
        const body = header.parentElement.querySelector('.collapsible-body');
        if (body) {
          const greenBadges = body.querySelectorAll('.badge.green');
          if (header.parentElement.classList.contains('active')) {
            greenBadges.forEach(b => b.style.display = 'inline-block');
          } else {
            greenBadges.forEach(b => b.style.display = 'none');
          }
        }
      });
    });
    // Add click handler for each green badge in task list to hide it on click
    const allGreenBadges = collapsible.querySelectorAll('.task-new-badge');
    allGreenBadges.forEach(badge => {
      badge.addEventListener('click', function(e) {
        badge.style.display = 'none';
        e.stopPropagation(); // prevent card expand on badge click
      });
    });
    // ...видалено дубльований блок...
  }

  window.renderCollapsible = renderCollapsibleSorted;
  fetchAllUsers = function() {
    userDataList = [];
    let completed = 0;
    users.forEach((user, idx) => {
      setTimeout(() => {
        fetch(`/api/user/${user}`)
          .then(r => r.json())
          .then(data => {
            userDataList.push(data);
            completed++;
            if (completed === users.length) {
              renderCollapsibleSorted(userDataList);
            }
          });
      }, idx * 400);
    });
  };

  const btnSurname = document.getElementById('sort-surname');
  const btnTasks = document.getElementById('sort-tasks');
  function updateSortButtons() {
    btnSurname.classList.remove('grey', 'lighten-2', 'yellow', 'darken-2');
    btnTasks.classList.remove('grey', 'lighten-2', 'yellow', 'darken-2');
    document.getElementById('arrow-surname').textContent = sortDirection === 'desc' ? '▼' : '▲';
    document.getElementById('arrow-tasks').textContent = sortDirection === 'desc' ? '▼' : '▲';
    if (currentSort === 'surname') {
      btnSurname.classList.add('yellow', 'darken-2');
    } else {
      btnTasks.classList.add('yellow', 'darken-2');
    }
  }
  btnSurname.onclick = function() {
    if (currentSort === 'surname') {
      sortDirection = sortDirection === 'desc' ? 'asc' : 'desc';
    } else {
      currentSort = 'surname';
      sortDirection = 'desc';
    }
    renderCollapsibleSorted(lastUsersData);
    updateSortButtons();
  };
  btnTasks.onclick = function() {
    if (currentSort === 'tasks') {
      sortDirection = sortDirection === 'desc' ? 'asc' : 'desc';
    } else {
      currentSort = 'tasks';
      sortDirection = 'desc';
    }
    renderCollapsibleSorted(lastUsersData);
    updateSortButtons();
  };
  updateSortButtons();
});
