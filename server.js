// server.js - Combined backend + static server + Socket.IO
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_PATH = path.join(__dirname, 'data.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ensure data file exists
function ensureData() {
  if (!fs.existsSync(DATA_PATH)) {
    fs.writeFileSync(DATA_PATH, JSON.stringify({ polls: {} }, null, 2));
  }
}
ensureData();

function readData() {
  try {
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    console.error('readData error', e);
    return { polls: {} };
  }
}

function writeData(data) {
  try {
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('writeData error', e);
  }
}

// Serve static frontend
app.use(express.static(PUBLIC_DIR));

// REST endpoints (fallback)
app.get('/api/polls/:id', (req, res) => {
  const data = readData();
  const poll = data.polls[req.params.id];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });
  res.json(poll);
});

app.post('/api/polls/:id/vote', (req, res) => {
  const { selections, name } = req.body;
  if (!Array.isArray(selections) || !name) return res.status(400).json({ error: 'Bad request' });

  const data = readData();
  const poll = data.polls[req.params.id];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  selections.forEach(idx => {
    if (typeof idx === 'number' && poll.options[idx]) {
      poll.options[idx].votes = (poll.options[idx].votes || 0) + 1;
      poll.options[idx].voters = poll.options[idx].voters || [];
      if (!poll.options[idx].voters.includes(name)) poll.options[idx].voters.push(name);
    }
  });

  poll.totalVotes = poll.options.reduce((a, o) => a + (o.votes || 0), 0);
  data.polls[req.params.id] = poll;
  writeData(data);

  io.to(`poll:${req.params.id}`).emit('poll_update', poll);
  res.json(poll);
});

app.post('/api/polls/:id/option', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Bad request' });

  const data = readData();
  const poll = data.polls[req.params.id];
  if (!poll) return res.status(404).json({ error: 'Poll not found' });

  poll.options.push({ text: text.trim(), votes: 0, voters: [] });
  data.polls[req.params.id] = poll;
  writeData(data);

  io.to(`poll:${req.params.id}`).emit('poll_update', poll);
  res.json(poll);
});

// Socket.IO
io.on('connection', socket => {
  console.log('socket connected', socket.id);

  socket.on('join_poll', (pollId) => {
    socket.join(`poll:${pollId}`);
    const data = readData();
    const poll = data.polls[pollId];
    if (poll) socket.emit('poll_update', poll);
  });

  socket.on('cast_vote', ({ pollId, selections, name }) => {
    if (!pollId || !Array.isArray(selections) || !name) {
      socket.emit('error', { message: 'Bad request' });
      return;
    }
    const data = readData();
    const poll = data.polls[pollId];
    if (!poll) {
      socket.emit('error', { message: 'Poll not found' });
      return;
    }
    selections.forEach(idx => {
      if (typeof idx === 'number' && poll.options[idx]) {
        poll.options[idx].votes = (poll.options[idx].votes || 0) + 1;
        poll.options[idx].voters = poll.options[idx].voters || [];
        if (!poll.options[idx].voters.includes(name)) poll.options[idx].voters.push(name);
      }
    });
    poll.totalVotes = poll.options.reduce((a, o) => a + (o.votes || 0), 0);
    data.polls[pollId] = poll;
    writeData(data);

    io.to(`poll:${pollId}`).emit('poll_update', poll);

    // additionally notify admin room if present
    io.to(`admin:${pollId}`).emit('admin_update', poll);
  });

  socket.on('add_option', ({ pollId, text }) => {
    if (!pollId || !text) return;
    const data = readData();
    const poll = data.polls[pollId];
    if (!poll) {
      socket.emit('error', { message: 'Poll not found' });
      return;
    }
    poll.options.push({ text: text.trim(), votes: 0, voters: [] });
    data.polls[pollId] = poll;
    writeData(data);
    io.to(`poll:${pollId}`).emit('poll_update', poll);
    io.to(`admin:${pollId}`).emit('admin_update', poll);
  });

  // admin joining for live updates
  socket.on('join_admin', (pollId) => {
    socket.join(`admin:${pollId}`);
    const data = readData();
    const poll = data.polls[pollId];
    if (poll) socket.emit('admin_update', poll);
  });

  socket.on('disconnect', () => {
    // no-op
  });
});

// start server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
