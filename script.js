// script.js
// Front-end logic for Taskify
// Talks to the backend API to load, add, edit and delete tasks

var API = '/api/tasks';

var form = document.getElementById('task-form');
var idField = document.getElementById('task-id');
var titleField = document.getElementById('title');
var descField = document.getElementById('description');
var dateField = document.getElementById('due_date');
var priorityField = document.getElementById('priority');
var statusField = document.getElementById('status');
var titleErr = document.getElementById('title-err');
var dateErr = document.getElementById('date-err');
var board = document.getElementById('board');
var noTasks = document.getElementById('no-tasks');
var panelHeading = document.getElementById('panel-heading');
var saveBtn = document.getElementById('save-btn');
var cancelBtn = document.getElementById('cancel-btn');

document.addEventListener('DOMContentLoaded', loadTasks);

form.addEventListener('submit', function (e) {
  e.preventDefault();

  var valid = true;

  // check title
  if (titleField.value.trim() === '') {
    titleErr.textContent = 'Title cannot be empty.';
    valid = false;
  } else {
    titleErr.textContent = '';
  }

  // check due date
  if (dateField.value === '') {
    dateErr.textContent = 'Please pick a due date.';
    valid = false;
  } else {
    dateErr.textContent = '';
  }

  if (!valid) {
    return;
  }

  var payload = {
    title: titleField.value.trim(),
    description: descField.value.trim(),
    due_date: dateField.value,
    priority: priorityField.value,
    status: statusField.value
  };

  var id = idField.value;

  if (id) {
    fetch(API + '/' + id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .then(function () {
        resetForm();
        loadTasks();
      });
  } else {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); })
      .then(function () {
        resetForm();
        loadTasks();
      });
  }
});

titleField.addEventListener('input', function () {
  titleErr.textContent = '';
});

dateField.addEventListener('input', function () {
  dateErr.textContent = '';
});

cancelBtn.addEventListener('click', function () {
  resetForm();
});

function loadTasks() {
  fetch(API)
    .then(function (r) { return r.json(); })
    .then(function (tasks) {
      drawBoard(tasks);
    });
}

function drawBoard(tasks) {
  board.innerHTML = '';

  if (tasks.length === 0) {
    noTasks.classList.remove('hide');
    return;
  }
  noTasks.classList.add('hide');

  tasks.forEach(function (task) {
    var card = document.createElement('div');
    card.className = 'card priority-' + task.priority;

    var main = document.createElement('div');
    main.className = 'card-main';

    var title = document.createElement('h3');
    title.textContent = task.title;
    main.appendChild(title);

    if (task.description) {
      var desc = document.createElement('p');
      desc.textContent = task.description;
      main.appendChild(desc);
    }

    var tags = document.createElement('div');
    tags.className = 'tags';

    var statusTag = document.createElement('span');
    statusTag.className = 'tag status-' + task.status;
    statusTag.textContent = task.status.replace('-', ' ');
    tags.appendChild(statusTag);

    var priorityTag = document.createElement('span');
    priorityTag.className = 'tag priority priority-' + task.priority;
    priorityTag.textContent = task.priority;
    tags.appendChild(priorityTag);

    var dueTag = document.createElement('span');
    dueTag.className = 'tag due';
    dueTag.textContent = 'Due ' + task.due_date;
    tags.appendChild(dueTag);

    main.appendChild(tags);

    var actions = document.createElement('div');
    actions.className = 'card-actions';

    var editBtn = document.createElement('button');
    editBtn.className = 'edit-action';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', function () {
      loadIntoForm(task);
    });

    var delBtn = document.createElement('button');
    delBtn.className = 'delete-action';
    delBtn.textContent = 'Delete';
    delBtn.addEventListener('click', function () {
      removeTask(task.id);
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    card.appendChild(main);
    card.appendChild(actions);
    board.appendChild(card);
  });
}

function loadIntoForm(task) {
  idField.value = task.id;
  titleField.value = task.title;
  descField.value = task.description || '';
  dateField.value = task.due_date;
  priorityField.value = task.priority;
  statusField.value = task.status;

  panelHeading.textContent = 'Edit Task';
  saveBtn.textContent = 'Update Task';
  cancelBtn.classList.remove('hide');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function removeTask(id) {
  if (!confirm('Delete this task?')) {
    return;
  }

  fetch(API + '/' + id, { method: 'DELETE' })
    .then(function (r) { return r.json(); })
    .then(function () {
      loadTasks();
    });
}

function resetForm() {
  form.reset();
  idField.value = '';
  priorityField.value = 'normal';
  statusField.value = 'pending';
  panelHeading.textContent = 'New Task';
  saveBtn.textContent = 'Save Task';
  cancelBtn.classList.add('hide');
  titleErr.textContent = '';
  dateErr.textContent = '';
}
