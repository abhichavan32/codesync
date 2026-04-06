/**
 * LiveCodeSync - Main Application
 * Real-time collaborative code editor
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import EditorPage from './pages/EditorPage';
import Notification from './components/Notification';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Notification />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/editor/:id" element={<EditorPage />} />
      </Routes>
    </BrowserRouter>
  );
}
