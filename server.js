// server.js
// Backend for Taskify
// Handles all the API routes for tasks and stores data in a JSON file

var express = require('express');
var cors = require('cors');
var fs = require('fs');
var path = require('path');

var app = express();
var PORT = process.env.PORT || 3001;
var DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// create the data file if it doesn't exist yet
function setupDatabase() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ tasks: [], nextId: 1 }, null, 2));
  }
}
setupDatabase();

function loadData() {
  var raw = fs.readFileSync(DATA_FILE, 'utf8');
  return JSON.parse(raw);
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ---------- ROUTES ----------

// GET all tasks
app.get('/api/tasks', function (req, res) {
  var data = loadData();
  var tasks = data.tasks.slice().sort(function (a, b) {
    return b.id - a.id;
  });
  res.json(tasks);
});

// GET one task
app.get('/api/tasks/:id', function (req, res) {
  var data = loadData();
  var id = parseInt(req.params.id);
  var task = null;

  for (var i = 0; i < data.tasks.length; i++) {
    if (data.tasks[i].id === id) {
      task = data.tasks[i];
      break;
    }
  }

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json(task);
});

// POST add a new task
app.post('/api/tasks', function (req, res) {
  var body = req.body;

  // validation - title and due date are required
  if (!body.title || body.title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (!body.due_date || body.due_date.trim() === '') {
    return res.status(400).json({ error: 'Due date is required' });
  }

  var data = loadData();

  var newTask = {
    id: data.nextId,
    title: body.title.trim(),
    description: body.description ? body.description.trim() : '',
    due_date: body.due_date,
    priority: body.priority || 'normal',
    status: body.status || 'pending',
    created_at: new Date().toISOString()
  };

  data.tasks.push(newTask);
  data.nextId = data.nextId + 1;
  saveData(data);

  res.status(201).json(newTask);
});

// PUT edit a task
app.put('/api/tasks/:id', function (req, res) {
  var id = parseInt(req.params.id);
  var body = req.body;

  if (!body.title || body.title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (!body.due_date || body.due_date.trim() === '') {
    return res.status(400).json({ error: 'Due date is required' });
  }

  var data = loadData();
  var found = false;

  for (var i = 0; i < data.tasks.length; i++) {
    if (data.tasks[i].id === id) {
      data.tasks[i].title = body.title.trim();
      data.tasks[i].description = body.description ? body.description.trim() : '';
      data.tasks[i].due_date = body.due_date;
      data.tasks[i].priority = body.priority || data.tasks[i].priority;
      data.tasks[i].status = body.status || data.tasks[i].status;
      found = true;
      saveData(data);
      return res.json(data.tasks[i]);
    }
  }

  if (!found) {
    return res.status(404).json({ error: 'Task not found' });
  }
});

// DELETE a task
app.delete('/api/tasks/:id', function (req, res) {
  var id = parseInt(req.params.id);
  var data = loadData();

  var newTasks = data.tasks.filter(function (t) {
    return t.id !== id;
  });

  if (newTasks.length === data.tasks.length) {
    return res.status(404).json({ error: 'Task not found' });
  }

  data.tasks = newTasks;
  saveData(data);

  res.json({ message: 'Task removed' });
});

app.listen(PORT, function () {
  console.log('Taskify server is running on port ' + PORT);
});
