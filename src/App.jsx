import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import CategoriesPage from './pages/CategoriesPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import VideoPlayerPage from './pages/VideoPlayerPage';
import './styles/App.css';

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname + location.search} className="route-fade-in">
      <Routes>
        <Route path="/" element={<CategoriesPage />} />
        <Route path="/category/:channelIndex" element={<CategoryDetailPage />} />
        <Route path="/player" element={<VideoPlayerPage />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
