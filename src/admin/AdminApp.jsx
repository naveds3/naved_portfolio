import React, { useEffect, useState, Suspense, lazy } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { adminApi } from './adminApi';
import AdminLogin from './AdminLogin';

const ADMIN_HINT_KEY = 'portfolio-admin-session-hint';
const loadAdminDashboard = () => import('./AdminDashboard');
const AdminDashboard = lazy(loadAdminDashboard);

const AdminApp = ({ themeMode, onToggleTheme, onBackToSite, onContentSaved }) => {
  const hasHint = typeof window !== 'undefined' && localStorage.getItem(ADMIN_HINT_KEY) === '1';
  // If user has no active session hint, render Login screen immediately (0ms spinner!)
  const [authLoading, setAuthLoading] = useState(hasHint);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let active = true;
    // If likely already signed in, preload AdminDashboard chunk in parallel with session check
    if (hasHint) {
      loadAdminDashboard();
    }

    const sessionPromise =
      typeof window !== 'undefined' && window.__adminSessionPromise
        ? window.__adminSessionPromise
        : adminApi.getSession();

    // Consume one-shot bootstrap promise so future navigations check fresh
    if (typeof window !== 'undefined' && window.__adminSessionPromise) {
      delete window.__adminSessionPromise;
    }

    sessionPromise
      .then((res) => {
        if (!active) return;
        if (res?.authenticated) {
          localStorage.setItem(ADMIN_HINT_KEY, '1');
          setUser(res.user);
        } else {
          localStorage.removeItem(ADMIN_HINT_KEY);
          setUser(null);
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem(ADMIN_HINT_KEY);
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasHint]);

  if (authLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1.5, bgcolor: 'background.default', color: 'text.secondary' }}>
        <CircularProgress size={30} />
        <Typography variant="body2">Opening Admin Portal...</Typography>
      </Box>
    );
  }

  if (!user) {
    return (
      <AdminLogin
        onLoginSuccess={(loggedInUser) => {
          localStorage.setItem(ADMIN_HINT_KEY, '1');
          loadAdminDashboard();
          setUser(loggedInUser);
        }}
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
        onSignedOut={() => {
          localStorage.removeItem(ADMIN_HINT_KEY);
          setUser(null);
        }}
      />
    </Suspense>
  );
};

export default AdminApp;
