import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import App, { AppView } from './App.tsx';
import LoginPage from './components/auth/LoginPage';
import CustomerDashboard from './components/customer/NashikPilgrimDashboard';
import GaneshaWelcome from './components/GaneshaWelcome';
import ModuleSelection, { SelectedModule } from './components/ModuleSelection';
import { UserProfile } from './types/auth';
import { LanguageProvider } from './lib/language';
import { WorkspaceNavigationProvider, useWorkspaceNavigation } from './lib/workspaceNavigation';
import './index.css';

function Root() {
  const [welcomeComplete, setWelcomeComplete] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [selectedModule, setSelectedModule] = useState<SelectedModule>('operations');
  const { route, navigate, reset } = useWorkspaceNavigation();

  const [initialSource, setInitialSource] = useState<'camera' | 'file' | 'network' | null>(null);
  const [initialView] = useState<AppView>('operations');

  // Sync user state to localStorage
  const handleSetUser = (user: UserProfile | null) => {
    setSelectedModule('operations');
    reset();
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
          setWelcomeComplete(true);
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

  const switchWorkspace = () => {
    setSelectedModule('operations');
    navigate({ workspace: 'selection', screen: 'overview' });
  };

  if (route.workspace === 'selection') {
    return <ModuleSelection selected={selectedModule} onSelect={setSelectedModule} onContinue={() => navigate({ workspace: selectedModule, screen: 'overview' })} />;
  }

  if (route.workspace === 'visitor') {
    return (
      <CustomerDashboard
        user={currentUser}
        onLogout={() => { handleSetUser(null); setWelcomeComplete(true); }}
        onSwitchWorkspace={switchWorkspace}
      />
    );
  }

  // Operations workspace for the signed-in administrator.
  return (
    <App
      initialSource={initialSource}
      initialView={initialView}
      adminUser={currentUser}
      onLogout={() => {
          handleSetUser(null);
          setWelcomeComplete(true);
      }}
      onSwitchToCustomer={switchWorkspace}
      onBack={() => navigate({ workspace: 'operations', screen: 'overview' })}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <WorkspaceNavigationProvider><Root /></WorkspaceNavigationProvider>
    </LanguageProvider>
  </StrictMode>,
);
