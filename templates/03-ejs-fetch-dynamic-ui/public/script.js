// EXAM PATTERN: Vanilla JS fetch() + async/await + DOM updates + inline error banner
const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const taskList = document.getElementById('task-list');
const errorBanner = document.getElementById('error-banner');

function showError(message) {
  errorBanner.textContent = message;
  errorBanner.hidden = !message;
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.dataset.id = task.id;
  if (task.done) li.classList.add('done');

  const span = document.createElement('span');
  span.className = 'task-title';
  span.textContent = task.title;

  const actions = document.createElement('div');
  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.dataset.toggle = task.id;
  toggleBtn.textContent = task.done ? 'Undo' : 'Done';

  const delBtn = document.createElement('button');
  delBtn.type = 'button';
  delBtn.className = 'danger';
  delBtn.dataset.delete = task.id;
  delBtn.textContent = 'Delete';

  actions.append(toggleBtn, ' ', delBtn);
  li.append(span, actions);
  return li;
}

// Intercept form submission
form.addEventListener('submit', async e => {
  e.preventDefault();
  showError('');

  try {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: titleInput.value })
    });
    const data = await res.json();
    if (!res.ok) return showError(data.error || 'Could not add task.');

    taskList.prepend(createTaskElement(data.task));
    titleInput.value = '';
  } catch {
    showError('Network error. Please try again.');
  }
});

// Event delegation for toggle & delete buttons
taskList.addEventListener('click', async e => {
  const toggleId = e.target.dataset.toggle;
  const deleteId = e.target.dataset.delete;
  showError('');

  if (toggleId) {
    try {
      const res = await fetch(`/api/tasks/${toggleId}`, { method: 'PATCH' });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Update failed.');

      const li = taskList.querySelector(`li[data-id="${toggleId}"]`);
      li.classList.toggle('done', data.task.done);
      e.target.textContent = data.task.done ? 'Undo' : 'Done';
    } catch {
      showError('Network error.');
    }
  } else if (deleteId) {
    try {
      const res = await fetch(`/api/tasks/${deleteId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Delete failed.');

      taskList.querySelector(`li[data-id="${deleteId}"]`)?.remove();
    } catch {
      showError('Network error.');
    }
  }
});
