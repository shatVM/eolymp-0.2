// JS для поступового завантаження задач (аналогічно user-cards.js, але для задач)
// tasks передаються через window.TASK_LIST
const tasks = window.TASK_LIST;
const container = document.getElementById('task-cards');
if (tasks && Array.isArray(tasks)) {
  tasks.forEach((task, idx) => {
    setTimeout(() => {
      const col = document.createElement('div');
          col.className = 'col s12';
      let usersHtml = '';
      (task.users||[]).forEach(user => {
            // Показуємо прізвище-ім'я, якщо є, інакше name або user
            const displayName = user.fio || user.name || user.user;
            usersHtml += `<li class="collection-item">
              <span class="task-title">
                <a class="card-title-link" href="https://basecamp.eolymp.com/uk/users/${user.user}" target="_blank" rel="noopener noreferrer">${displayName}</a>
              </span>
              <span class="task-tries">${user.tries}</span>
            </li>`;
      });
      col.innerHTML = `<div class="card">
        <div class="card-content">
          <span class="card-title">
            <a class="task-link" href="https://basecamp.eolymp.com/uk/problems/${task.number}" target="_blank" rel="noopener noreferrer">${task.title} <span class="grey-text">(#${task.number})</span></a>
          </span>
          <div class="card-task-list">
            <ul class="collection">${usersHtml}</ul>
          </div>
        </div>
      </div>`;
      container.appendChild(col);
      setTimeout(() => {
        col.querySelector('.card').classList.add('visible');
      }, 50);
    }, idx * 400);
  });
}
