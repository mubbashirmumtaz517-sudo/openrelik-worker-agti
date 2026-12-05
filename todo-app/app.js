(() => {
  'use strict';

  const STORAGE_KEY = 'daylist.tasks.v1';
  const form = document.querySelector('#add-form');
  const input = document.querySelector('#task-input');
  const list = document.querySelector('#task-list');
  const emptyState = document.querySelector('#empty-state');
  const emptyTitle = document.querySelector('#empty-title');
  const emptyDescription = document.querySelector('#empty-description');
  const allCount = document.querySelector('#all-count');
  const remainingCount = document.querySelector('#remaining-count');
  const clearCompletedButton = document.querySelector('#clear-completed');
  const announcement = document.querySelector('#announcement');
  const filterButtons = [...document.querySelectorAll('.filter-button')];

  let tasks = loadTasks();
  let currentFilter = 'all';

  function loadTasks() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((task) => task && typeof task.id === 'string' && typeof task.text === 'string')
        .map((task) => ({ id: task.id, text: task.text, completed: Boolean(task.completed) }));
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      announce('Unable to save tasks. Your browser storage may be full or unavailable.');
    }
  }

  function announce(message) {
    announcement.textContent = '';
    window.setTimeout(() => { announcement.textContent = message; }, 20);
  }

  function render() {
    const visibleTasks = tasks.filter((task) => {
      if (currentFilter === 'active') return !task.completed;
      if (currentFilter === 'completed') return task.completed;
      return true;
    });
    const remaining = tasks.filter((task) => !task.completed).length;

    list.replaceChildren();
    visibleTasks.forEach((task) => {
      const item = document.createElement('li');
      item.className = `task-item${task.completed ? ' is-completed' : ''}`;

      const toggle = document.createElement('button');
      toggle.className = 'task-toggle';
      toggle.type = 'button';
      toggle.setAttribute('aria-label', `${task.completed ? 'Mark as to do' : 'Mark as done'}: ${task.text}`);
      toggle.setAttribute('aria-pressed', String(task.completed));
      toggle.addEventListener('click', () => toggleTask(task.id));

      const text = document.createElement('span');
      text.className = 'task-text';
      text.textContent = task.text;

      const remove = document.createElement('button');
      remove.className = 'delete-button';
      remove.type = 'button';
      remove.setAttribute('aria-label', `Delete task: ${task.text}`);
      remove.innerHTML = '<span aria-hidden="true">×</span>';
      remove.addEventListener('click', () => deleteTask(task.id));

      item.append(toggle, text, remove);
      list.append(item);
    });

    allCount.textContent = String(tasks.length);
    remainingCount.textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'} left`;
    clearCompletedButton.hidden = !tasks.some((task) => task.completed);
    emptyState.hidden = visibleTasks.length > 0;

    if (tasks.length === 0) {
      emptyTitle.textContent = 'A fresh start.';
      emptyDescription.textContent = 'Add your first task above and take it one step at a time.';
    } else if (currentFilter === 'active' && visibleTasks.length === 0) {
      emptyTitle.textContent = 'All caught up.';
      emptyDescription.textContent = 'You’ve finished everything on your list.';
    } else if (currentFilter === 'completed' && visibleTasks.length === 0) {
      emptyTitle.textContent = 'Nothing done just yet.';
      emptyDescription.textContent = 'Completed tasks will show up here.';
    }
  }

  function toggleTask(id) {
    tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
    saveTasks();
    render();
  }

  function deleteTask(id) {
    const task = tasks.find((item) => item.id === id);
    tasks = tasks.filter((item) => item.id !== id);
    saveTasks();
    render();
    if (task) announce(`Deleted task: ${task.text}`);
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, completed: false });
    saveTasks();
    render();
    input.value = '';
    input.focus();
    announce('Task added.');
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter;
      filterButtons.forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle('is-active', active);
        filter.setAttribute('aria-pressed', String(active));
      });
      render();
    });
  });

  clearCompletedButton.addEventListener('click', () => {
    const count = tasks.filter((task) => task.completed).length;
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
    announce(`Cleared ${count} completed ${count === 1 ? 'task' : 'tasks'}.`);
  });

  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  document.querySelector('#today-label').textContent = today.format(new Date()).toUpperCase();
  render();
})();
