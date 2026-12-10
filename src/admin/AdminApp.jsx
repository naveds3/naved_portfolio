import React, { useEffect, useState, Suspense, lazy } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { adminApi } from './adminApi';
import AdminLogin from './AdminLogin';

const AdminDashboard = lazy(() => import('./AdminDashboard'));

const AdminApp = ({ themeMode, onToggleTheme, onBackToSite, onContentSaved }) => {
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    adminApi
      .getSession()
      .then((res) => {
        if (!active) return;
        if (res?.authenticated) {
          setUser(res.user);
        }
      })
      .catch(() => {
        // Show login screen on unauthenticated or timeout
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (authLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, bgcolor: 'background.default', color: 'text.secondary' }}>
        <CircularProgress size={30} />
        <Typography variant="body2">Checking Admin Session...</Typography>
      </Box>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onLoginSuccess={(loggedInUser) => setUser(loggedInUser)}
        onBackToSite={onBackToSite}
        themeMode={themeMode}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  return (
    <Suspense
      fallback={
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, bgcolor: 'background.default', color: 'text.secondary' }}>
          <CircularProgress size={30} />
          <Typography variant="body2">Loading Admin Dashboard...</Typography>
        </Box>
      }
    >
      <AdminDashboard
        user={user}
        themeMode={themeMode}
        onToggleTheme={onToggleTheme}
        onBackToSite={onBackToSite}
        onContentSaved={onContentSaved}
        onSignedOut={() => setUser(null)}
      />
    </Suspense>
  );
};

export default AdminApp;
