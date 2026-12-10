import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Alert,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import RestoreIcon from '@mui/icons-material/Restore';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { adminApi } from '../adminApi';

const BackupsPanel = ({ portfolio, caseStudies, onImportPortfolio, onImportCaseStudies, onReloadAll, onNotify }) => {
  const [backups, setBackups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const importPortfolioRef = useRef(null);
  const importCaseStudiesRef = useRef(null);

  const loadBackups = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listBackups();
      setBackups(res.backups || []);
    } catch (err) {
      setError(err.message || 'Failed to load backups');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBackups();
  }, []);

  const downloadJson = (data, filename) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e, handler, label) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        handler(parsed);
        onNotify?.(`${label} imported into editor. Click "Save & Publish" to push live.`);
      } catch {
        setError(`Invalid JSON file selected for ${label}.`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleRestore = async (backup) => {
    setBusyId(backup.id);
    setError('');
    try {
      await adminApi.restoreBackup(backup.id);
      await onReloadAll();
      await loadBackups();
      onNotify?.(`Restored ${backup.type} snapshot from ${new Date(backup.timestamp).toLocaleString()}`);
    } catch (err) {
      setError(err.message || 'Failed to restore backup');
    } finally {
      setBusyId('');
    }
  };

  const handleResetDefaults = async () => {
    setResetDialogOpen(false);
    setBusyId('reset');
    setError('');
    try {
      await adminApi.resetContent('all');
      await onReloadAll();
      await loadBackups();
      onNotify?.('Portfolio & Case Studies reset to default bundled JSON (previous version backed up).');
    } catch (err) {
      setError(err.message || 'Reset failed');
    } finally {
      setBusyId('');
    }
  };

  return (
    <Stack spacing={3}>
      {error && <Alert severity="error">{error}</Alert>}

      {/* Export / Import */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Export &amp; Import JSON
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Download a local copy of your live content or import a JSON file into the editor.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => downloadJson(portfolio, 'portfolio.json')}
            >
              Export portfolio.json
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={() => downloadJson(caseStudies, 'case-studies.json')}
            >
              Export case-studies.json
            </Button>

            <input
              ref={importPortfolioRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => handleImportFile(e, onImportPortfolio, 'Portfolio JSON')}
            />
            <Button
              variant="outlined"
              startIcon={<UploadFileIcon />}
              onClick={() => importPortfolioRef.current?.click()}
            >
              Import portfolio.json
            </Button>

            <input
              ref={importCaseStudiesRef}
              type="file"
              accept="application/json"
              style={{ display: 'none' }}
              onChange={(e) => handleImportFile(e, onImportCaseStudies, 'Case Studies JSON')}
            />
            <Button
              variant="outlined"
              startIcon={<UploadFileIcon />}
              onClick={() => importCaseStudiesRef.current?.click()}
            >
              Import case-studies.json
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Auto-Saved Snapshots */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Auto-Saved Snapshots ({backups.length})
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Every time you publish changes, the previous live version is automatically saved here so you can roll back with one click.
          </Typography>

          {loading ? (
            <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={28} />
            </Box>
          ) : backups.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
              No snapshots yet — your first backup will appear here after your first save.
            </Typography>
          ) : (
            <Stack spacing={1.25}>
              {backups.map((b) => (
                <Box
                  key={b.id}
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
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Chip
                      label={b.type === 'case-studies' ? 'Case Studies' : 'Portfolio'}
                      size="small"
                      color={b.type === 'case-studies' ? 'secondary' : 'primary'}
                      variant="outlined"
                    />
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {new Date(b.timestamp).toLocaleString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {b.note}
                      </Typography>
                    </Box>
                  </Stack>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={busyId === b.id ? <CircularProgress size={14} /> : <RestoreIcon />}
                    disabled={!!busyId}
                    onClick={() => handleRestore(b)}
                  >
                    Restore
                  </Button>
                </Box>
              ))}
            </Stack>
          )}
        </CardContent>
      </Card>

      {/* Danger Zone: Reset */}
      <Card variant="outlined" sx={{ borderColor: 'error.main' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} color="error.main" gutterBottom>
            Reset to Original Bundled Defaults
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Clears live KV overrides so your portfolio falls back to the static files bundled in Git. Your current live version is automatically backed up first.
          </Typography>
          <Button
            variant="outlined"
            color="error"
            startIcon={<RestartAltIcon />}
            disabled={!!busyId}
            onClick={() => setResetDialogOpen(true)}
          >
            Reset All Content to Defaults
          </Button>
        </CardContent>
      </Card>

      <Dialog open={resetDialogOpen} onClose={() => setResetDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Reset to Defaults?</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            Your current live portfolio and case studies will be saved into Snapshots, and the site will revert to the default bundled JSON files.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleResetDefaults}>
            Yes, Reset
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default BackupsPanel;
