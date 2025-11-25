// Simple front-end only behavior

// Fake login redirect for demo
function wireAuthForms() {
  const userForm = document.getElementById('user-login-form');
  const adminForm = document.getElementById('admin-login-form');
  const registerForm = document.getElementById('register-form');

  if (userForm) {
    userForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'dashboard.html';
    });
  }

  if (adminForm) {
    adminForm.addEventListener('submit', (e) => {
      e.preventDefault();
      window.location.href = 'dashboard.html';
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      // In this front-end only version we just "fake" registration
      // and send the user back to the login page.
      window.location.href = 'index.html';
    });
  }
}

// Basic in-memory task manager
const TaskStore = (() => {
  let tasks = [];
  let idCounter = 1;

  const save = () => {
    try {
      localStorage.setItem('todo_tasks', JSON.stringify(tasks));
    } catch (err) {
      console.warn('Unable to persist tasks', err);
    }
  };

  const load = () => {
    try {
      const raw = localStorage.getItem('todo_tasks');
      tasks = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(tasks)) tasks = [];
    } catch {
      tasks = [];
    }
  };

  const add = (task) => {
    tasks.push({ id: idCounter++, ...task });
    save();
  };

  const remove = (id) => {
    tasks = tasks.filter((t) => t.id !== id);
    save();
  };

  const toggleDone = (id) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    save();
  };

  const update = (id, updates) => {
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...updates } : t));
    save();
  };

  const all = () => tasks.slice();

  load();

  return { add, remove, toggleDone, update, all };
})();

function renderTasks(filterText = '') {
  const list = document.getElementById('task-list');
  if (!list) return;

  const text = filterText.trim().toLowerCase();
  const tasks = TaskStore.all().filter((t) => {
    if (!text) return true;
    return (
      t.title.toLowerCase().includes(text) ||
      (t.description || '').toLowerCase().includes(text)
    );
  });

  list.innerHTML = '';

  if (!tasks.length) {
    const empty = document.createElement('li');
    empty.className = 'task-item';
    empty.innerHTML = '<div class="task-main"><span class="task-title">No tasks yet</span><span class="task-desc">Add your first task using the form on the left.</span></div>';
    list.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'task-item';

    const color = document.createElement('div');
    color.className = 'task-color';

    const main = document.createElement('div');
    main.className = 'task-main';

    const titleRow = document.createElement('div');
    titleRow.className = 'task-title-row';

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const badge = document.createElement('span');
    badge.className = `task-priority priority-${task.priority}`;
    badge.textContent = task.priority;

    titleRow.appendChild(title);
    titleRow.appendChild(badge);

    const desc = document.createElement('span');
    desc.className = 'task-desc';
    desc.textContent = task.description || 'No description';

    main.appendChild(titleRow);
    main.appendChild(desc);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const doneBtn = document.createElement('button');
    doneBtn.className = 'icon-btn';
    doneBtn.title = 'Mark complete';
    doneBtn.textContent = task.done ? '✓' : '▢';
    doneBtn.addEventListener('click', () => {
      TaskStore.toggleDone(task.id);
      renderTasks(filterText);
    });

    const editBtn = document.createElement('button');
    editBtn.className = 'icon-btn';
    editBtn.title = 'Edit task';
    editBtn.textContent = '✎';
    editBtn.addEventListener('click', () => {
      const newTitle = window.prompt('Edit task title:', task.title);
      if (newTitle === null) return; // cancelled
      const newDesc = window.prompt(
        'Edit description (optional):',
        task.description || ''
      );
      if (newDesc === null) return; // cancelled
      const newPriority = window.prompt(
        "Priority (low, medium, high):",
        task.priority
      );
      if (!newPriority) return;
      const normalized = newPriority.toLowerCase();
      if (!['low', 'medium', 'high'].includes(normalized)) return;

      TaskStore.update(task.id, {
        title: newTitle.trim() || task.title,
        description: newDesc.trim(),
        priority: normalized,
      });
      renderTasks(filterText);
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'icon-btn';
    delBtn.title = 'Delete task';
    delBtn.textContent = '🗑';
    delBtn.addEventListener('click', () => {
      TaskStore.remove(task.id);
      renderTasks(filterText);
    });

    actions.appendChild(doneBtn);
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    if (task.done) {
      title.style.textDecoration = 'line-through';
      title.style.opacity = '0.75';
    }

    li.appendChild(color);
    li.appendChild(main);
    li.appendChild(actions);

    list.appendChild(li);
  });
}

function wireDashboard() {
  const form = document.getElementById('task-form');
  const search = document.getElementById('task-search');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-desc').value.trim();
    const priority = document.getElementById('task-priority').value;

    if (!title) return;

    TaskStore.add({ title, description, priority, done: false });
    form.reset();
    renderTasks(search ? search.value : '');
  });

  if (search) {
    search.addEventListener('input', () => {
      renderTasks(search.value);
    });
  }

  renderTasks();
}

window.addEventListener('DOMContentLoaded', () => {
  wireAuthForms();
  wireDashboard();
});
