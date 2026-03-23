import { useState } from 'react';
import LandingPage from './components/landing/LandingPage';
import Dashboard from './components/dashboard/Dashboard';

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-blue-500/30">
      {showDashboard ? (
        <Dashboard />
      ) : (
        <LandingPage onStart={() => setShowDashboard(true)} />
      )}
    </div>
  );
}
