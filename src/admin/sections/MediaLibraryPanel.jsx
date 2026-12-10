import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  IconButton,
  Tooltip,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { adminApi } from '../adminApi';

const MediaLibraryPanel = ({ onNotify }) => {
  const inputRef = useRef(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const loadMedia = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.listMedia();
      setItems(res.items || []);
    } catch (err) {
      setError(err.message || 'Failed to load media library');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMedia();
  }, []);

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      for (const file of files) {
        const res = await adminApi.uploadMedia(file);
        if (res?.item) {
          setItems((prev) => [res.item, ...prev]);
        }
      }
      onNotify?.(`Uploaded ${files.length} file${files.length > 1 ? 's' : ''} successfully`);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminApi.deleteMedia(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      onNotify?.('Media file deleted');
    } catch (err) {
      setError(err.message || 'Failed to delete media');
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    onNotify?.('Media URL copied to clipboard');
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Media Library ({items.length} uploaded)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Upload verified PNG, JPG, WebP, GIF images or PDF resumes (up to 10 MB each). Encrypted with AES-256-GCM in Cloudflare KV and served safely at <code>/api/media/&lt;id&gt;</code>.
              </Typography>
            </Box>
            <div>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp,image/gif,application/pdf"
                onChange={(e) => handleFiles(e.target.files)}
                style={{ display: 'none' }}
              />
              <Button
                variant="contained"
                startIcon={uploading ? <CircularProgress size={18} color="inherit" /> : <CloudUploadIcon />}
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
              >
                Upload Images / PDF
              </Button>
            </div>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {error}
            </Alert>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ py: 6, display: 'flex', justifyContent: 'center' }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 ? (
        <Card variant="outlined">
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No uploaded files yet. Upload images or a PDF resume above, or upload directly inside any section editor.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            gap: 2,
          }}
        >
          {items.map((item) => {
            const isPdf = item.contentType === 'application/pdf';
            return (
              <Card key={item.id} variant="outlined" sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{
                    height: 150,
                    bgcolor: 'action.hover',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    p: 1,
                    borderBottom: 1,
                    borderColor: 'divider',
                  }}
                >
                  {isPdf ? (
                    <PictureAsPdfIcon color="error" sx={{ fontSize: 56 }} />
                  ) : (
                    <Box
                      component="img"
                      src={item.url}
                      alt={item.filename}
                      sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                  )}
                </Box>
                <CardContent sx={{ p: 1.75, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700} noWrap title={item.filename}>
                    {item.filename}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip
                      label={isPdf ? 'PDF' : item.contentType?.split('/')[1]?.toUpperCase() || 'FILE'}
                      size="small"
                      sx={{ height: 20, fontSize: '0.68rem' }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      {Math.max(1, Math.round((item.size || 0) / 1024))} KB
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.5} sx={{ mt: 'auto', pt: 0.5 }}>
                    <Tooltip title="Copy URL">
                      <IconButton size="small" onClick={() => handleCopy(item.url)}>
                        <ContentCopyIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Open in new tab">
                      <IconButton size="small" component="a" href={item.url} target="_blank" rel="noopener noreferrer">
                        <OpenInNewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete file">
                      <IconButton size="small" color="error" onClick={() => handleDelete(item.id)} sx={{ ml: 'auto' }}>
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Stack>
  );
};

export default MediaLibraryPanel;
