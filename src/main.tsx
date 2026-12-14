import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App, { AppView } from './App.tsx';
import LoginPage from './components/auth/LoginPage';
import CustomerDashboard from './components/customer/NashikPilgrimDashboard';
import GaneshaWelcome from './components/GaneshaWelcome';
import { UserProfile } from './types/auth';
import './index.css';

function Root() {
  const [welcomeComplete, setWelcomeComplete] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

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

  if (!welcomeComplete) {
    return (
      <GaneshaWelcome onComplete={() => setWelcomeComplete(true)} />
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
          setWelcomeComplete(false);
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
          setWelcomeComplete(false);
        }}
        onSwitchToAdmin={() => {
          handleSetUser({
            id: 'usr_admin_demo',
            name: 'Operations Director',
            email: 'admin@technosangam.local',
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
          setWelcomeComplete(false);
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
        setWelcomeComplete(false);
      }}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
