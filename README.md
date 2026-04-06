# 🚀 LiveCodeSync

**Real-time collaborative code editor** — Connect devices over WiFi and share your coding workspace instantly with multi-cursor editing, file sync, and peer-to-peer communication.

![License](https://img.shields.io/badge/license-MIT-blue)
![Node](https://img.shields.io/badge/node-%3E=18-green)

---

## ✨ Features

- 🖥️ **Monaco Editor** — VS Code-like editor with syntax highlighting for 15+ languages
- ⚡ **Real-time Sync** — Instant code updates across all connected devices via WebSocket
- 👥 **Multi-user Editing** — See remote cursors, typing indicators, and user presence
- 📁 **File System** — Create, rename, delete files with full sync across sessions
- 🔗 **Session System** — Create/join sessions with 6-character codes or QR codes
- 🔒 **Password Protection** — Optional password-protected rooms
- 📱 **QR Code Sharing** — Instantly share sessions via QR code
- 🌐 **WebRTC Support** — Peer-to-peer communication with STUN/TURN support
- 🎨 **Premium Dark UI** — Glassmorphism, smooth animations, modern design

---

## 🛠️ Tech Stack

| Layer        | Technology                          |
|-------------|--------------------------------------|
| Frontend    | React, Vite, Tailwind CSS            |
| Editor      | Monaco Editor (@monaco-editor/react) |
| State       | Zustand                              |
| Real-time   | Socket.IO                            |
| Peer-to-Peer| WebRTC (DataChannels)                |
| Backend     | Node.js, Express, Socket.IO          |
| QR Codes    | qrcode.react                         |

---

## 📁 Project Structure

```
livecodesync/
├── client/                  # React Frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── CodeEditor.jsx
│   │   │   ├── FileExplorer.jsx
│   │   │   ├── SessionBar.jsx
│   │   │   ├── UserPanel.jsx
│   │   │   ├── StatusBar.jsx
│   │   │   └── Notification.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   └── EditorPage.jsx
│   │   ├── lib/
│   │   │   ├── socket.js    # Socket.IO client
│   │   │   ├── webrtc.js    # WebRTC manager
│   │   │   └── languages.js # Language utilities
│   │   ├── store/
│   │   │   └── useStore.js  # Zustand state
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css        # Design system
│   ├── index.html
│   └── vite.config.js
├── server/                  # Node.js Backend
│   ├── server.js            # Express + Socket.IO
│   ├── .env
│   └── package.json
├── .env.example
├── package.json             # Root scripts
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9

### 1. Clone & Install

```bash
git clone <your-repo-url> livecodesync
cd livecodesync

# Install all dependencies (root + client + server)
npm run install:all
```

### 2. Configure Environment

```bash
# Copy the example env file
cp .env.example server/.env
```

Edit `server/.env` if needed:
```env
PORT=3001
CLIENT_URL=http://localhost:5173
```

### 3. Start Development

```bash
# Start both frontend and backend with a single command
npm run dev
```

This will start:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:3001

### 4. Start Coding!

1. Open http://localhost:5173 in your browser
2. Click **"Create Session"** and enter a display name
3. Share the **6-character session code** or **QR code** with others
4. Others open the same URL and click **"Join Session"**
5. Start coding together in real-time! 🎉

---

## 🔧 Available Scripts

| Command            | Description                              |
|-------------------|------------------------------------------|
| `npm run dev`     | Start frontend + backend concurrently    |
| `npm run client`  | Start only the frontend                  |
| `npm run server`  | Start only the backend                   |
| `npm run build`   | Build the frontend for production        |
| `npm run install:all` | Install deps for client and server   |

---

## 🌐 Deployment

### Frontend (Vercel / Netlify)

```bash
cd client
npm run build
# Deploy the `dist/` folder
```

Set environment variable:
```
VITE_SOCKET_URL=https://your-backend-url.com
```

### Backend (Render / Railway / AWS)

Deploy the `server/` directory with:
```
Node.js runtime
Start command: npm start
```

Set environment variables:
```
PORT=3001
CLIENT_URL=https://your-frontend-url.com
```

---

## 🤝 How It Works

1. **WebSocket Connection** — Clients connect to the server via Socket.IO
2. **Session Management** — Server creates/manages rooms with unique IDs
3. **Code Sync** — Changes are broadcast to all room members in real-time
4. **Cursor Tracking** — Each user's cursor position is shared with others
5. **File Operations** — Create, rename, delete files with full sync
6. **WebRTC (Optional)** — Direct peer-to-peer data channels for reduced latency

---

## 📄 License

MIT License. See [LICENSE](LICENSE) for details.

---

Built with ❤️ using React, Node.js, and Socket.IO
