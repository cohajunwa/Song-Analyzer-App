import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import './App.css'
import Landing from './pages/Landing.tsx';
import SpotifyCallback from './pages/SpotifyCallback.tsx';

function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing/>} />
        <Route path="/callback" element={<SpotifyCallback/>} />
      </Routes>
      
    </Router>  
  )
}

export default App
