/**
 * LiveCodeSync - Backend Server
 * Real-time code synchronization server using Socket.IO
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
  maxHttpBufferSize: 1e7, // 10MB max payload
});

app.use(cors());
app.use(express.json());

// ─── In-Memory Store ───────────────────────────────────────────
const sessions = new Map();   // sessionId -> SessionData
const users = new Map();      // socketId  -> UserData

/**
 * Session data structure:
 * {
 *   id: string,
 *   hostId: string,              // socket id of the host
 *   password: string | null,     // optional room password
 *   createdAt: Date,
 *   files: Map<string, FileData>,// filename -> { content, language }
 *   activeFile: string,          // currently active filename
 *   cursors: Map<string, CursorData>,
 * }
 *
 * FileData: { content: string, language: string }
 * CursorData: { line: number, column: number, userId: string, username: string, color: string }
 */

const USER_COLORS = [
  '#6C5CE7', '#00B894', '#E17055', '#0984E3',
  '#FDCB6E', '#E84393', '#00CEC9', '#FF7675',
  '#A29BFE', '#55EFC4', '#FAB1A0', '#74B9FF',
  '#FFEAA7', '#FD79A8', '#81ECEC', '#DFE6E9',
];

function getRandomColor() {
  return USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)];
}

function generateSessionId() {
  // 6-character alphanumeric code
  return uuidv4().replace(/-/g, '').substring(0, 6).toUpperCase();
}

// ─── REST API Routes ───────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', sessions: sessions.size, timestamp: new Date() });
});

app.get('/api/session/:id', (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  const userList = [];
  for (const [, user] of users) {
    if (user.sessionId === req.params.id) {
      userList.push({ id: user.id, username: user.username, color: user.color });
    }
  }

  res.json({
    id: session.id,
    hasPassword: !!session.password,
    userCount: userList.length,
    createdAt: session.createdAt,
  });
});

// ─── WebRTC Signaling ──────────────────────────────────────────

function setupWebRTCSignaling(socket) {
  socket.on('webrtc:offer', ({ targetId, offer }) => {
    io.to(targetId).emit('webrtc:offer', {
      senderId: socket.id,
      offer,
    });
  });

  socket.on('webrtc:answer', ({ targetId, answer }) => {
    io.to(targetId).emit('webrtc:answer', {
      senderId: socket.id,
      answer,
    });
  });

  socket.on('webrtc:ice-candidate', ({ targetId, candidate }) => {
    io.to(targetId).emit('webrtc:ice-candidate', {
      senderId: socket.id,
      candidate,
    });
  });
}

// ─── Socket.IO Event Handlers ──────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[Connect] ${socket.id}`);

  // ── Create Session ─────────────────────────────────────────
  socket.on('session:create', ({ username, password }, callback) => {
    const sessionId = generateSessionId();
    const color = getRandomColor();

    const session = {
      id: sessionId,
      hostId: socket.id,
      password: password || null,
      createdAt: new Date(),
      files: new Map([
        ['main.js', { content: '// Welcome to LiveCodeSync!\n// Start coding here...\n\nconsole.log("Hello, World!");\n', language: 'javascript' }],
      ]),
      activeFile: 'main.js',
      cursors: new Map(),
    };

    sessions.set(sessionId, session);

    const user = {
      id: socket.id,
      username: username || 'Anonymous',
      sessionId,
      color,
      isHost: true,
    };
    users.set(socket.id, user);
    socket.join(sessionId);

    console.log(`[Session Created] ${sessionId} by ${username}`);

    callback({
      success: true,
      sessionId,
      user: { id: user.id, username: user.username, color: user.color, isHost: true },
      files: Object.fromEntries(session.files),
      activeFile: session.activeFile,
    });
  });

  // ── Join Session ───────────────────────────────────────────
  socket.on('session:join', ({ sessionId, username, password }, callback) => {
    const session = sessions.get(sessionId);

    if (!session) {
      return callback({ success: false, error: 'Session not found' });
    }

    if (session.password && session.password !== password) {
      return callback({ success: false, error: 'Incorrect password', requiresPassword: true });
    }

    const color = getRandomColor();
    const user = {
      id: socket.id,
      username: username || 'Anonymous',
      sessionId,
      color,
      isHost: false,
    };

    users.set(socket.id, user);
    socket.join(sessionId);

    // Notify others
    socket.to(sessionId).emit('user:joined', {
      id: user.id,
      username: user.username,
      color: user.color,
    });

    // Build user list
    const userList = [];
    for (const [, u] of users) {
      if (u.sessionId === sessionId) {
        userList.push({ id: u.id, username: u.username, color: u.color, isHost: u.isHost });
      }
    }

    console.log(`[Session Joined] ${sessionId} by ${username}`);

    callback({
      success: true,
      sessionId,
      user: { id: user.id, username: user.username, color: user.color, isHost: false },
      files: Object.fromEntries(session.files),
      activeFile: session.activeFile,
      users: userList,
      cursors: Object.fromEntries(session.cursors),
    });
  });

  // ── Code Changes ───────────────────────────────────────────
  socket.on('code:change', ({ fileName, changes, fullContent }) => {
    const user = users.get(socket.id);
    if (!user) return;

    const session = sessions.get(user.sessionId);
    if (!session) return;

    // Update stored content
    const file = session.files.get(fileName);
    if (file) {
      file.content = fullContent;
    }

    // Broadcast delta to other users in the session
    socket.to(user.sessionId).emit('code:change', {
      fileName,
      changes,
      fullContent,
      userId: socket.id,
      username: user.username,
    });
  });

  // ── Cursor Updates ─────────────────────────────────────────
  socket.on('cursor:update', ({ fileName, position }) => {
    const user = users.get(socket.id);
    if (!user) return;

    const session = sessions.get(user.sessionId);
    if (!session) return;

    const cursorData = {
      userId: socket.id,
      username: user.username,
      color: user.color,
      fileName,
      position,
    };

    session.cursors.set(socket.id, cursorData);

    socket.to(user.sessionId).emit('cursor:update', cursorData);
  });

  // ── File Operations ────────────────────────────────────────
  socket.on('file:create', ({ fileName, language }, callback) => {
    const user = users.get(socket.id);
    if (!user) return callback?.({ success: false });

    const session = sessions.get(user.sessionId);
    if (!session) return callback?.({ success: false });

    if (session.files.has(fileName)) {
      return callback?.({ success: false, error: 'File already exists' });
    }

    session.files.set(fileName, { content: '', language: language || 'plaintext' });

    socket.to(user.sessionId).emit('file:created', { fileName, language: language || 'plaintext' });
    callback?.({ success: true });
  });

  socket.on('file:delete', ({ fileName }, callback) => {
    const user = users.get(socket.id);
    if (!user) return callback?.({ success: false });

    const session = sessions.get(user.sessionId);
    if (!session) return callback?.({ success: false });

    session.files.delete(fileName);

    // If the deleted file was active, switch to first available
    if (session.activeFile === fileName) {
      const firstFile = session.files.keys().next().value;
      session.activeFile = firstFile || null;
    }

    socket.to(user.sessionId).emit('file:deleted', { fileName, newActiveFile: session.activeFile });
    callback?.({ success: true, newActiveFile: session.activeFile });
  });

  socket.on('file:rename', ({ oldName, newName }, callback) => {
    const user = users.get(socket.id);
    if (!user) return callback?.({ success: false });

    const session = sessions.get(user.sessionId);
    if (!session) return callback?.({ success: false });

    const fileData = session.files.get(oldName);
    if (!fileData) return callback?.({ success: false, error: 'File not found' });

    session.files.delete(oldName);
    session.files.set(newName, fileData);

    if (session.activeFile === oldName) {
      session.activeFile = newName;
    }

    socket.to(user.sessionId).emit('file:renamed', { oldName, newName });
    callback?.({ success: true });
  });

  socket.on('file:switch', ({ fileName }) => {
    const user = users.get(socket.id);
    if (!user) return;

    const session = sessions.get(user.sessionId);
    if (!session) return;

    session.activeFile = fileName;
    socket.to(user.sessionId).emit('file:switched', { fileName, userId: socket.id });
  });

  // ── User Typing Indicator ─────────────────────────────────
  socket.on('user:typing', ({ isTyping }) => {
    const user = users.get(socket.id);
    if (!user) return;

    socket.to(user.sessionId).emit('user:typing', {
      userId: socket.id,
      username: user.username,
      isTyping,
    });
  });

  // ── WebRTC Signaling ───────────────────────────────────────
  setupWebRTCSignaling(socket);

  // ── Disconnect ─────────────────────────────────────────────
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      const session = sessions.get(user.sessionId);

      if (session) {
        session.cursors.delete(socket.id);

        // Notify others
        socket.to(user.sessionId).emit('user:left', {
          id: socket.id,
          username: user.username,
        });

        // If host leaves, transfer ownership or close session
        if (session.hostId === socket.id) {
          const remainingUsers = [];
          for (const [id, u] of users) {
            if (u.sessionId === user.sessionId && id !== socket.id) {
              remainingUsers.push(id);
            }
          }

          if (remainingUsers.length > 0) {
            // Transfer host to next user
            session.hostId = remainingUsers[0];
            const newHost = users.get(remainingUsers[0]);
            if (newHost) {
              newHost.isHost = true;
              io.to(remainingUsers[0]).emit('session:host-transferred', {
                newHostId: remainingUsers[0],
              });
            }
          } else {
            // No one left, cleanup session
            sessions.delete(user.sessionId);
            console.log(`[Session Closed] ${user.sessionId}`);
          }
        }
      }

      users.delete(socket.id);
      console.log(`[Disconnect] ${socket.id} (${user.username})`);
    }
  });
});

// ─── Start Server ──────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`\n🚀 LiveCodeSync Server running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
