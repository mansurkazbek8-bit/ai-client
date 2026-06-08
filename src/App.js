import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TokenProvider } from './context/TokenContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import ChatterBlast from './pages/ChatterBlast';
import DreamWeaver from './pages/DreamWeaver';
import MindReader from './pages/MindReader';

export default function App() {
  return (
    <TokenProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/chatterblast" element={<ChatterBlast />} />
          <Route path="/dreamweaver" element={<DreamWeaver />} />
          <Route path="/mindreader" element={<MindReader />} />
        </Routes>
      </BrowserRouter>
    </TokenProvider>
  );
}
