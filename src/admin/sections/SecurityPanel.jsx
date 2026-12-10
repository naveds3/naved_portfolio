import React, { useEffect, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Chip,
  Alert,
  CircularProgress,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LogoutIcon from '@mui/icons-material/Logout';
import RefreshIcon from '@mui/icons-material/Refresh';
import { adminApi } from '../adminApi';

const EVENT_COLORS = {
  LOGIN_SUCCESS: 'success',
  LOGIN_FAILED: 'error',
  LOGIN_LOCKED: 'error',
  CSRF_BLOCKED: 'error',
  SESSIONS_REVOKED: 'warning',
  CONTENT_RESET: 'warning',
  PORTFOLIO_SAVED: 'primary',
  CASE_STUDIES_SAVED: 'primary',
  MEDIA_UPLOADED: 'info',
  MEDIA_DELETED: 'default',
  BACKUP_RESTORED: 'secondary',
  LOGOUT: 'default',
};

const SecurityPanel = ({ onSessionsRevoked, onNotify }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [revoking, setRevoking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const loadSecurity = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getSecurityStatus();
      setData(res);
    } catch (err) {
      setError(err.message || 'Failed to load security status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSecurity();
  }, []);

  const handleRevokeAll = async () => {
    setConfirmOpen(false);
    setRevoking(true);
    try {
      await adminApi.revokeAllSessions();
      onNotify?.('All active sessions have been revoked. Please sign in again.', 'info');
      onSessionsRevoked?.();
    } catch (err) {
      setError(err.message || 'Failed to revoke sessions');
    } finally {
      setRevoking(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ py: 8, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  const status = data?.status || {};
  const auditLog = data?.auditLog || [];

  const checks = [
    {
      label: 'KV Data & Media Encryption at Rest',
      value: status.encryptionAtRest,
      ok: status.encryptionAtRest === 'AES-256-GCM',
    },
    {
      label: 'Admin Session Token Protection',
      value: status.sessionEncryption,
      ok: true,
    },
    {
      label: 'Password Hashing',
      value: status.passwordProtection,
      ok: String(status.passwordProtection || '').startsWith('PBKDF2'),
    },
    {
      label: 'CSRF Defense',
      value: status.csrfProtection,
      ok: true,
    },
    {
      label: 'Upload File Signature Validation',
      value: status.mediaValidation,
      ok: true,
    },
    {
      label: 'Transport Security (TLS / HTTPS)',
      value: status.transportHttps
        ? 'HTTPS Active (__Host- Secure Cookie + HSTS)'
        : 'Local HTTP Dev Mode (HTTPS + __Host- Secure Cookie auto-enables on Cloudflare)',
      ok: status.transportHttps,
      isInfoOnly: !status.transportHttps,
    },
  ];

  return (
    <Stack spacing={3}>
      {error && <Alert severity="error">{error}</Alert>}

      {/* Security Posture */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 2.5 }}>
            <Stack direction="row" spacing={1.25} alignItems="center">
              <ShieldIcon color="primary" />
              <Box>
                <Typography variant="h6" fontWeight={700}>
                  Encryption &amp; Security Posture
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Live cryptographic and defense-in-depth status reported by the Worker.
                </Typography>
              </Box>
            </Stack>
            <Button size="small" variant="outlined" startIcon={<RefreshIcon />} onClick={loadSecurity}>
              Refresh
            </Button>
          </Box>

          <Grid container spacing={2}>
            {checks.map((check) => (
              <Grid key={check.label} size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    p: 2,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 2,
                    height: '100%',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                  }}
                >
                  {check.ok ? (
                    <CheckCircleOutlineIcon color="success" sx={{ mt: 0.25 }} />
                  ) : (
                    <WarningAmberIcon color={check.isInfoOnly ? 'info' : 'warning'} sx={{ mt: 0.25 }} />
                  )}
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {check.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                      {check.value}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Session Emergency Kill Switch */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Active Session Control
              </Typography>
              <Typography variant="body2" color="text.secondary">
                If you ever suspect unauthorized access or signed in on another device, immediately revoke all active Admin sessions everywhere.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              color="error"
              startIcon={revoking ? <CircularProgress size={16} color="inherit" /> : <LogoutIcon />}
              disabled={revoking}
              onClick={() => setConfirmOpen(true)}
            >
              Sign Out All Sessions
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Encrypted Audit Log */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Encrypted Security Audit Log ({auditLog.length} recent events)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Stored encrypted with AES-256-GCM in Cloudflare KV. Tracks logins, failed attempts, blocked CSRF requests, edits, uploads, and restores.
          </Typography>

          {auditLog.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No security events recorded yet.
            </Typography>
          ) : (
            <Stack spacing={1}>
              {auditLog.map((entry) => (
                <Box
                  key={entry.id}
                  sx={{
                    p: 1.5,
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 1,
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip
                      label={entry.event}
                      size="small"
                      color={EVENT_COLORS[entry.event] || 'default'}
                      variant="outlined"
                      sx={{ fontWeight: 700, fontSize: '0.7rem' }}
                    />
                    <Typography variant="body2" fontWeight={600}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </Typography>
                    {entry.username && (
                      <Typography variant="caption" color="text.secondary">
                        user: {entry.username}
                      </Typography>
                    )}
                    {entry.filename && (
                      <Typography variant="caption" color="text.secondary">
                        file: {entry.filename}
                      </Typography>
                    )}
                    {entry.reason && (
                      <Typography variant="caption" color="error.main">
                        {entry.reason}
                      </Typography>
                    )}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                    IP: {entry.ip}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Sign Out All Active Sessions?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Every active Admin cookie across all browsers and devices (including this one) will be invalidated immediately.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleRevokeAll}>
            Revoke All Sessions
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default SecurityPanel;
