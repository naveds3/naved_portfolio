import React, { useEffect, useState, useCallback, useRef, Suspense, lazy } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Chip,
  Snackbar,
  Alert,
  CircularProgress,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SaveIcon from '@mui/icons-material/Save';
import LogoutIcon from '@mui/icons-material/Logout';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import PersonIcon from '@mui/icons-material/Person';
import CategoryIcon from '@mui/icons-material/Category';
import DescriptionIcon from '@mui/icons-material/Description';
import WorkHistoryIcon from '@mui/icons-material/WorkHistory';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import PsychologyIcon from '@mui/icons-material/Psychology';
import SchoolIcon from '@mui/icons-material/School';
import ContactMailIcon from '@mui/icons-material/ContactMail';
import PermMediaIcon from '@mui/icons-material/PermMedia';
import HistoryIcon from '@mui/icons-material/History';
import SecurityIcon from '@mui/icons-material/Security';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { adminApi } from './adminApi';
import AdminLogin from './AdminLogin';

const PersonalHeroEditor = lazy(() => import('./sections/PersonalHeroEditor'));
const ExpertiseEditor = lazy(() => import('./sections/ExpertiseEditor'));
const SummaryEditor = lazy(() => import('./sections/SummaryEditor'));
const CareerEditor = lazy(() => import('./sections/CareerEditor'));
const ProjectsEditor = lazy(() => import('./sections/ProjectsEditor'));
const CaseStudiesEditor = lazy(() => import('./sections/CaseStudiesEditor'));
const SkillsEditor = lazy(() => import('./sections/SkillsEditor'));
const EducationEditor = lazy(() => import('./sections/EducationEditor'));
const ContactFooterEditor = lazy(() => import('./sections/ContactFooterEditor'));
const MediaLibraryPanel = lazy(() => import('./sections/MediaLibraryPanel'));
const BackupsPanel = lazy(() => import('./sections/BackupsPanel'));
const SecurityPanel = lazy(() => import('./sections/SecurityPanel'));

const DRAWER_WIDTH = 264;

const NAV_ITEMS = [
  { id: 'personal', label: 'Personal & Hero', icon: <PersonIcon fontSize="small" /> },
  { id: 'expertise', label: 'Domain Expertise', icon: <CategoryIcon fontSize="small" /> },
  { id: 'summary', label: 'Summary & Pillars', icon: <DescriptionIcon fontSize="small" /> },
  { id: 'career', label: 'Career & Awards', icon: <WorkHistoryIcon fontSize="small" /> },
  { id: 'projects', label: 'Projects', icon: <RocketLaunchIcon fontSize="small" /> },
  { id: 'casestudies', label: 'Case Studies', icon: <AutoStoriesIcon fontSize="small" /> },
  { id: 'skills', label: 'Skills & Tools', icon: <PsychologyIcon fontSize="small" /> },
  { id: 'education', label: 'Education & Certs', icon: <SchoolIcon fontSize="small" /> },
  { id: 'contact', label: 'Contact & Footer', icon: <ContactMailIcon fontSize="small" /> },
  { divider: true },
  { id: 'media', label: 'Media Library', icon: <PermMediaIcon fontSize="small" /> },
  { id: 'backups', label: 'Backups & Export', icon: <HistoryIcon fontSize="small" /> },
  { id: 'security', label: 'Security & Audit', icon: <SecurityIcon fontSize="small" /> },
];

const AdminApp = ({ themeMode, onToggleTheme, onBackToSite, onContentSaved }) => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);

  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [dataLoading, setDataLoading] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const [caseStudies, setCaseStudies] = useState(null);
  const [portfolioDirty, setPortfolioDirty] = useState(false);
  const [caseStudiesDirty, setCaseStudiesDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState('personal');
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  const onContentSavedRef = useRef(onContentSaved);
  useEffect(() => {
    onContentSavedRef.current = onContentSaved;
  }, [onContentSaved]);

  const notify = useCallback((message, severity = 'success') => {
    setSnack({ open: true, message, severity });
  }, []);

  const loadContent = useCallback(async () => {
    setDataLoading(true);
    try {
      const [p, cs] = await Promise.all([
        adminApi.getPortfolio(),
        adminApi.getCaseStudies(),
      ]);
      setPortfolio(p);
      setCaseStudies(cs);
      setPortfolioDirty(false);
      setCaseStudiesDirty(false);
      onContentSavedRef.current?.(p, cs);
    } catch (err) {
      notify(err.message || 'Failed to load content', 'error');
    } finally {
      setDataLoading(false);
    }
  }, [notify]);

  // Check session on mount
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
        // Ignore initial auth check error, show login screen
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load content once per authenticated user
  const username = user?.username;
  useEffect(() => {
    if (username) {
      loadContent();
    }
  }, [username, loadContent]);

  const hasUnsaved = portfolioDirty || caseStudiesDirty;

  const handleSave = useCallback(async () => {
    if (!hasUnsaved || saving) return;
    setSaving(true);
    try {
      const tasks = [];
      if (portfolioDirty && portfolio) {
        tasks.push(adminApi.savePortfolio(portfolio));
      }
      if (caseStudiesDirty && caseStudies) {
        tasks.push(adminApi.saveCaseStudies(caseStudies));
      }
      await Promise.all(tasks);
      setPortfolioDirty(false);
      setCaseStudiesDirty(false);
      onContentSavedRef.current?.(portfolio, caseStudies);
      notify('Changes saved & published live!', 'success');
    } catch (err) {
      if (err.status === 401) {
        setUser(null);
        notify('Session expired. Please sign in again.', 'warning');
      } else {
        notify(err.message || 'Failed to save changes', 'error');
      }
    } finally {
      setSaving(false);
    }
  }, [hasUnsaved, saving, portfolioDirty, caseStudiesDirty, portfolio, caseStudies, notify]);

  // Keyboard shortcut: Cmd/Ctrl + S
  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [user, handleSave]);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // ignore
    }
    setUser(null);
    setPortfolio(null);
    setCaseStudies(null);
    setPortfolioDirty(false);
    setCaseStudiesDirty(false);
  };

  if (authLoading) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
        <CircularProgress />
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

  const activeNav = NAV_ITEMS.find((item) => item.id === activeTab);

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Box sx={{ p: 2.25, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: 'primary.main',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontSize: '0.95rem',
          }}
        >
          NS
        </Box>
        <Box sx={{ overflow: 'hidden' }}>
          <Typography variant="subtitle1" fontWeight={800} noWrap>
            Portfolio CMS
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap display="block">
            Signed in as {user.username}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ px: 1.25, py: 1.5, flexGrow: 1, overflowY: 'auto' }}>
        {NAV_ITEMS.map((item, idx) =>
          item.divider ? (
            <Divider key={`div-${idx}`} sx={{ my: 1.25 }} />
          ) : (
            <ListItemButton
              key={item.id}
              selected={activeTab === item.id}
              onClick={() => {
                setActiveTab(item.id);
                if (isMobile) setMobileOpen(false);
              }}
              sx={{
                borderRadius: 2,
                mb: 0.5,
                '&.Mui-selected': {
                  bgcolor: 'primary.main',
                  color: '#fff',
                  '& .MuiListItemIcon-root': { color: '#fff' },
                  '&:hover': { bgcolor: 'primary.dark' },
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'text.secondary' }}>{item.icon}</ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontSize: '0.88rem', fontWeight: activeTab === item.id ? 700 : 500 }}
              />
            </ListItemButton>
          )
        )}
      </List>
      <Divider />
      <Box sx={{ p: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Button
          size="small"
          startIcon={<ArrowBackIcon />}
          onClick={onBackToSite}
          fullWidth
          sx={{ justifyContent: 'flex-start', color: 'text.secondary' }}
        >
          Return to Portfolio
        </Button>
        <Button
          size="small"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={handleLogout}
          fullWidth
          sx={{ justifyContent: 'flex-start' }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  );

  const renderSection = () => {
    if (dataLoading || !portfolio || !caseStudies) {
      return (
        <Box sx={{ py: 10, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      );
    }

    const handlePortfolioChange = (next) => {
      setPortfolio(next);
      setPortfolioDirty(true);
    };

    const handleCaseStudiesChange = (next) => {
      setCaseStudies(next);
      setCaseStudiesDirty(true);
    };

    switch (activeTab) {
      case 'personal':
        return <PersonalHeroEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'expertise':
        return <ExpertiseEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'summary':
        return <SummaryEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'career':
        return <CareerEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'projects':
        return <ProjectsEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'casestudies':
        return <CaseStudiesEditor caseStudies={caseStudies} onChange={handleCaseStudiesChange} />;
      case 'skills':
        return <SkillsEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'education':
        return <EducationEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'contact':
        return <ContactFooterEditor portfolio={portfolio} onChange={handlePortfolioChange} />;
      case 'media':
        return <MediaLibraryPanel onNotify={notify} />;
      case 'backups':
        return (
          <BackupsPanel
            portfolio={portfolio}
            caseStudies={caseStudies}
            onImportPortfolio={handlePortfolioChange}
            onImportCaseStudies={handleCaseStudiesChange}
            onReloadAll={loadContent}
            onNotify={notify}
          />
        );
      case 'security':
        return (
          <SecurityPanel
            onSessionsRevoked={() => {
              setUser(null);
              setPortfolio(null);
              setCaseStudies(null);
            }}
            onNotify={notify}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
        textAlign: 'left',
        '& .MuiCard-root': {
          backdropFilter: 'none',
          transition: 'border-color 0.15s ease',
        },
      }}
    >
      {/* Sidebar Drawer */}
      <Box component="nav" sx={{ width: { md: DRAWER_WIDTH }, flexShrink: { md: 0 } }}>
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={() => setMobileOpen(false)}
            ModalProps={{ keepMounted: true }}
            sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box' } }}
          >
            {drawerContent}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            open
            sx={{
              '& .MuiDrawer-paper': {
                width: DRAWER_WIDTH,
                boxSizing: 'border-box',
                borderRight: 1,
                borderColor: 'divider',
              },
            }}
          >
            {drawerContent}
          </Drawer>
        )}
      </Box>

      {/* Main Content Area */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <AppBar
          position="sticky"
          color="default"
          elevation={0}
          sx={{
            bgcolor: 'background.paper',
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Toolbar sx={{ gap: 1.5, justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              {isMobile && (
                <IconButton edge="start" onClick={() => setMobileOpen(true)} aria-label="Open menu">
                  <MenuIcon />
                </IconButton>
              )}
              <Typography variant="h6" fontWeight={800} noWrap>
                {activeNav?.label || 'Admin Portal'}
              </Typography>
              {hasUnsaved ? (
                <Chip label="Unsaved Changes" color="warning" size="small" sx={{ fontWeight: 700 }} />
              ) : (
                <Chip label="Synced Live" color="success" variant="outlined" size="small" sx={{ fontWeight: 600 }} />
              )}
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Tooltip title="Preview Live Site in New Tab">
                <Button
                  variant="outlined"
                  size="small"
                  endIcon={<OpenInNewIcon fontSize="small" />}
                  component="a"
                  href="/"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Live Site
                </Button>
              </Tooltip>

              <Tooltip title="Toggle Light/Dark Theme">
                <IconButton onClick={onToggleTheme} size="small" sx={{ border: 1, borderColor: 'divider' }}>
                  {themeMode === 'dark' ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Button
                variant="contained"
                size="small"
                startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                disabled={!hasUnsaved || saving}
                onClick={handleSave}
                sx={{ px: 2, py: 0.9, fontWeight: 700 }}
              >
                {saving ? 'Saving...' : 'Save & Publish'}
              </Button>
            </Box>
          </Toolbar>
        </AppBar>

        <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, maxWidth: 1080, width: '100%', mx: 'auto' }}>
          <Suspense
            fallback={
              <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
                <CircularProgress size={28} />
              </Box>
            }
          >
            {renderSection()}
          </Suspense>
        </Box>
      </Box>

      {/* Feedback Snackbar */}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnack((prev) => ({ ...prev, open: false }))}
          severity={snack.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminApp;
