import { useState, useEffect } from 'react';
import MatrixBackground from "./components/MatrixBackground";
import LoginForm from "./components/LoginForm";
import Dashboard from "./components/Dashboard";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check for saved session on app start
  useEffect(() => {
    const savedSession = localStorage.getItem('cybr_admin_session');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        const now = new Date().getTime();
        
        // Check if session is still valid (24 hours)
        if (session.expires > now) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('cybr_admin_session');
        }
      } catch (error) {
        localStorage.removeItem('cybr_admin_session');
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = () => {
    // Save session to localStorage (expires in 24 hours)
    const session = {
      timestamp: new Date().getTime(),
      expires: new Date().getTime() + (24 * 60 * 60 * 1000), // 24 hours
      user: 'admin'
    };
    localStorage.setItem('cybr_admin_session', JSON.stringify(session));
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('cybr_admin_session');
    setIsAuthenticated(false);
  };

  // Show loading screen while checking session
  if (isLoading) {
    return (
      <div className="min-h-screen bg-cyber-dark relative overflow-hidden flex items-center justify-center">
        <MatrixBackground />
        <div className="relative z-10 text-center">
          <div className="inline-block w-8 h-8 border-2 border-cyber-green border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-cyber-green font-mono">INITIALIZING SYSTEM...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return <Dashboard onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-cyber-dark relative overflow-hidden">
      {/* Matrix background with effects */}
      <MatrixBackground />

      {/* Main login form */}
      <LoginForm onLogin={handleLogin} />
    </div>
  );
}

export default App;
