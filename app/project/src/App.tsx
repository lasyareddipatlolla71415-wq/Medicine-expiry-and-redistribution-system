import { useAuth } from './contexts/AuthContext';
import { SharedDataProvider } from './contexts/SharedDataContext';
import { AuthForm } from './components/AuthForm';
import { Dashboard } from './components/Dashboard';
import { useState, useEffect } from 'react';
import { initializeAIServices, cleanupAIServices } from './utils/initializeAI';

function App() {
  const { user, loading } = useAuth();
  const [showDemo, setShowDemo] = useState(false);

  // Initialize AI services and auto-show demo after 3 seconds if still loading
  useEffect(() => {
    // Initialize AI services
    initializeAIServices();
    
    const timer = setTimeout(() => {
      if (loading) {
        setShowDemo(true);
      }
    }, 3000);
    
    // Cleanup function
    return () => {
      clearTimeout(timer);
      cleanupAIServices();
    };
  }, [loading]);

  if (loading && !showDemo) {
    return (
      <div className="min-h-screen hero-bg medical-bg flex items-center justify-center relative overflow-hidden">
        <div className="floating-elements"></div>
        <div className="text-center relative z-10">
          <div className="relative inline-flex items-center justify-center mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-teal-400 to-blue-500 rounded-3xl pulse-ring"></div>
            <div className="relative w-20 h-20 bg-gradient-to-r from-teal-500 to-blue-600 rounded-3xl flex items-center justify-center shadow-2xl">
              <svg className="w-10 h-10 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-4">MedGuardians</h1>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-teal-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
          <p className="text-gray-600 mt-4 font-medium">Loading your medical network...</p>
        </div>
      </div>
    );
  }

  // Show dashboard if user exists or demo mode
  if (user || showDemo) {
    return (
      <SharedDataProvider>
        <Dashboard />
      </SharedDataProvider>
    );
  }
  
  return <AuthForm />;
}

export default App;
