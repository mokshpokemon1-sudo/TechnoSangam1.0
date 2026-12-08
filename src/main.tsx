import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App, { AppView } from './App.tsx';
// Use the bundled AnimatedLanding component so the front page works
// without running the landing project's dev server.
import AnimatedLanding from './animated_landing/AnimatedLanding';
import LoginPage from './components/auth/LoginPage';
import CustomerDashboard from './components/customer/NashikPilgrimDashboard';
import { UserProfile } from './types/auth';
import './index.css';

function Root() {
  const [entered, setEntered] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('crowdsense_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [initialSource, setInitialSource] = useState<'camera' | 'file' | 'network' | null>(null);
  const [initialView, setInitialView] = useState<AppView>('graph');

  // Sync user state to localStorage
  const handleSetUser = (user: UserProfile | null) => {
    setCurrentUser(user);
    if (user) {
      try {
        localStorage.setItem('crowdsense_user', JSON.stringify(user));
      } catch (e) {
        console.warn('Failed to save user session:', e);
      }
    } else {
      try {
        localStorage.removeItem('crowdsense_user');
      } catch (e) {
        console.warn('Failed to remove user session:', e);
      }
    }
  };

  // If user hasn't entered from landing page and is not logged in:
  if (!entered && !currentUser) {
    return (
      <AnimatedLanding
        onEnter={(source?: 'camera' | 'file' | 'network', view: AppView = 'graph') => {
          setInitialSource(source || null);
          setInitialView(view);
          setEntered(true);
        }}
      />
    );
  }

  // If entered but no user is logged in, show LoginPage
  if (!currentUser) {
    return (
      <LoginPage
        onLoginSuccess={(user) => {
          handleSetUser(user);
        }}
        onBackToLanding={() => {
          setEntered(false);
        }}
      />
    );
  }

  // If logged in for visitor guidance:
  if (currentUser.role === 'customer') {
    return (
      <CustomerDashboard
        user={currentUser}
        onLogout={() => {
          handleSetUser(null);
          setEntered(false);
        }}
        onSwitchToAdmin={() => {
          handleSetUser({
            id: 'usr_admin_demo',
            name: 'Operations Director',
            email: 'admin@crowdsense.ai',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
            role: 'admin',
            authProvider: 'password',
          });
        }}
      />
    );
  }

  // If logged in as Administrator (access to video feeds, camera setup, CCTV streams, and topology edit):
  return (
    <App
      initialSource={initialSource}
      initialView={initialView}
      adminUser={currentUser}
      onLogout={() => {
        handleSetUser(null);
        setEntered(false);
      }}
      onSwitchToCustomer={() => {
        handleSetUser({
          id: 'usr_cust_demo',
          name: currentUser.name || 'Temple Visitor',
          email: 'maya.lin@gmail.com',
          avatar: currentUser.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
          role: 'customer',
          authProvider: 'google',
        });
      }}
      onBack={() => {
        handleSetUser(null);
        setEntered(false);
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
