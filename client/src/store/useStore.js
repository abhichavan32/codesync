/**
 * Zustand store for LiveCodeSync global state
 */
import { create } from 'zustand';

const useStore = create((set, get) => ({
  // ── Connection State ──────────────────────────────────────
  isConnected: false,
  setConnected: (val) => set({ isConnected: val }),

  // ── Session State ─────────────────────────────────────────
  sessionId: null,
  currentUser: null,
  users: [],
  isHost: false,

  setSession: (sessionId, user) => set({
    sessionId,
    currentUser: user,
    isHost: user?.isHost ?? false,
  }),

  clearSession: () => set({
    sessionId: null,
    currentUser: null,
    users: [],
    isHost: false,
    files: {},
    activeFile: null,
    cursors: {},
  }),

  addUser: (user) => set((state) => ({
    users: [...state.users.filter(u => u.id !== user.id), user],
  })),

  removeUser: (userId) => set((state) => ({
    users: state.users.filter(u => u.id !== userId),
  })),

  setUsers: (users) => set({ users }),

  // ── File State ────────────────────────────────────────────
  files: {},
  activeFile: null,

  setFiles: (files) => set({ files }),

  setActiveFile: (fileName) => set({ activeFile: fileName }),

  updateFileContent: (fileName, content) => set((state) => ({
    files: {
      ...state.files,
      [fileName]: { ...state.files[fileName], content },
    },
  })),

  addFile: (fileName, fileData) => set((state) => ({
    files: { ...state.files, [fileName]: fileData },
  })),

  removeFile: (fileName) => set((state) => {
    const newFiles = { ...state.files };
    delete newFiles[fileName];
    return { files: newFiles };
  }),

  renameFile: (oldName, newName) => set((state) => {
    const newFiles = { ...state.files };
    newFiles[newName] = newFiles[oldName];
    delete newFiles[oldName];
    return {
      files: newFiles,
      activeFile: state.activeFile === oldName ? newName : state.activeFile,
    };
  }),

  // ── Cursor State ──────────────────────────────────────────
  cursors: {},

  setCursor: (userId, cursorData) => set((state) => ({
    cursors: { ...state.cursors, [userId]: cursorData },
  })),

  removeCursor: (userId) => set((state) => {
    const newCursors = { ...state.cursors };
    delete newCursors[userId];
    return { cursors: newCursors };
  }),

  // ── UI State ──────────────────────────────────────────────
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  showUserPanel: true,
  toggleUserPanel: () => set((state) => ({ showUserPanel: !state.showUserPanel })),

  notification: null,
  showNotification: (message, type = 'info') => {
    set({ notification: { message, type } });
    setTimeout(() => set({ notification: null }), 4000);
  },

  // ── Typing State ──────────────────────────────────────────
  typingUsers: {},
  setUserTyping: (userId, username, isTyping) => set((state) => {
    const newTyping = { ...state.typingUsers };
    if (isTyping) {
      newTyping[userId] = username;
    } else {
      delete newTyping[userId];
    }
    return { typingUsers: newTyping };
  }),
}));

export default useStore;
