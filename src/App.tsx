import React, { useState } from 'react';
import Sidebar from './components/Layout/Sidebar';
import TitleBar from './components/Layout/TitleBar';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import Quarantine from './pages/Quarantine';
import Monitor from './pages/Monitor';
import Logs from './pages/Logs';
import Settings from './pages/Settings';
import type { PageKey } from './components/Layout/Sidebar';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard');

  function renderPage() {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard onNavigate={(p) => setCurrentPage(p as PageKey)} />;
      case 'scanner':
        return <Scanner />;
      case 'quarantine':
        return <Quarantine />;
      case 'monitor':
        return <Monitor />;
      case 'logs':
        return <Logs />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={(p) => setCurrentPage(p as PageKey)} />;
    }
  }

  return (
    <div style={{ display: 'flex', width: '100%', height: '100vh' }}>
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TitleBar currentPage={currentPage} />
        <main style={{ flex: 1, overflow: 'hidden' }}>
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
