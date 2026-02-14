// ============================
// Skeuomorphic Todo App
// ============================

(function () {
  'use strict';

  // ── State ──
  let todos = JSON.parse(localStorage.getItem('skeu-todos') || '[]');
  let currentFilter = 'all';
  let editingId = null;

  // ── DOM refs ──
  const todoInput = document.getElementById('todoInput');
  const addBtn = document.getElementById('addBtn');
  const todoList = document.getElementById('todoList');
  const emptyState = document.getElementById('emptyState');
  const dateDisplay = document.getElementById('dateDisplay');
  const statsText = document.getElementById('statsText');
  const clearCompleted = document.getElementById('clearCompleted');
  const filterTabs = document.querySelectorAll('.tab');
  const editModal = document.getElementById('editModal');
  const editInput = document.getElementById('editInput');
  const editSave = document.getElementById('editSave');
  const editCancel = document.getElementById('editCancel');
  const modalClose = document.getElementById('modalClose');

  // ── Init ──
  function init() {
    updateDateDisplay();
    render();
    bindEvents();
  }

  // ── Date display ──
  function updateDateDisplay() {
    const now = new Date();
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const year = now.getFullYear();
    dateDisplay.textContent = `${year}年${month}月${day}日 ${weekdays[now.getDay()]}`;
  }

  // ── Persistence ──
  function save() {
    localStorage.setItem('skeu-todos', JSON.stringify(todos));
  }

  // ── CRUD ──
  function addTodo(text) {
    text = text.trim();
    if (!text) return;
    todos.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
      text: text,
      completed: false,
      createdAt: Date.now()
    });
    save();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      save();
      render();
    }
  }

  function deleteTodo(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (item) {
      item.classList.add('removing');
      setTimeout(() => {
        todos = todos.filter(t => t.id !== id);
        save();
        render();
      }, 280);
    } else {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }
  }

  function updateTodo(id, newText) {
    newText = newText.trim();
    if (!newText) return;
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.text = newText;
      save();
      render();
    }
  }

  // ── Render ──
  function render() {
    const filtered = getFilteredTodos();
    todoList.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.classList.add('visible');
      if (currentFilter === 'all' && todos.length === 0) {
        emptyState.querySelector('p').textContent = '还没有待办事项';
        emptyState.querySelector('.empty-sub').textContent = '在上方输入框添加你的第一个任务吧';
      } else if (currentFilter === 'active') {
        emptyState.querySelector('p').textContent = '没有待办任务';
        emptyState.querySelector('.empty-sub').textContent = '所有任务都已完成 🎉';
      } else if (currentFilter === 'completed') {
        emptyState.querySelector('p').textContent = '没有已完成的任务';
        emptyState.querySelector('.empty-sub').textContent = '完成一些任务后这里会显示';
      }
    } else {
      emptyState.classList.remove('visible');
      filtered.forEach(todo => {
        todoList.appendChild(createTodoElement(todo));
      });
    }

    updateStats();
  }

  function createTodoElement(todo) {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    const text = document.createElement('span');
    text.className = 'todo-text';
    text.textContent = todo.text;

    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit-btn';
    editBtn.innerHTML = '✏️';
    editBtn.title = '编辑';
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEditModal(todo.id);
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.innerHTML = '🗑️';
    deleteBtn.title = '删除';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTodo(todo.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(text);
    li.appendChild(actions);

    return li;
  }

  function getFilteredTodos() {
    switch (currentFilter) {
      case 'active':
        return todos.filter(t => !t.completed);
      case 'completed':
        return todos.filter(t => t.completed);
      default:
        return todos;
    }
  }

  function updateStats() {
    const active = todos.filter(t => !t.completed).length;
    const completed = todos.filter(t => t.completed).length;
    statsText.textContent = `${active} 项待办 · ${completed} 项已完成`;
    clearCompleted.style.display = completed > 0 ? 'block' : 'none';
  }

  // ── Edit Modal ──
  function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    editingId = id;
    editInput.value = todo.text;
    editModal.classList.add('active');
    setTimeout(() => editInput.focus(), 100);
  }

  function closeEditModal() {
    editModal.classList.remove('active');
    editingId = null;
    editInput.value = '';
  }

  function saveEdit() {
    if (editingId && editInput.value.trim()) {
      updateTodo(editingId, editInput.value);
    }
    closeEditModal();
  }

  // ── Event Binding ──
  function bindEvents() {
    // Add todo
    addBtn.addEventListener('click', () => {
      addTodo(todoInput.value);
      todoInput.value = '';
      todoInput.focus();
    });

    todoInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        addTodo(todoInput.value);
        todoInput.value = '';
      }
    });

    // Filter tabs
    filterTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentFilter = tab.dataset.filter;
        render();
      });
    });

    // Clear completed
    clearCompleted.addEventListener('click', () => {
      todos = todos.filter(t => !t.completed);
      save();
      render();
    });

    // Edit modal
    editSave.addEventListener('click', saveEdit);
    editCancel.addEventListener('click', closeEditModal);
    modalClose.addEventListener('click', closeEditModal);
    editModal.addEventListener('click', (e) => {
      if (e.target === editModal) closeEditModal();
    });
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveEdit();
      if (e.key === 'Escape') closeEditModal();
    });

    // ESC to close modal
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeEditModal();
    });
  }

  // ── Start ──
  init();
})();
