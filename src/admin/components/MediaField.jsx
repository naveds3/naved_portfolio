import React, { useRef, useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  CircularProgress,
  IconButton,
  Tooltip,
  Stack,
  Chip,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import PhotoLibraryIcon from '@mui/icons-material/PhotoLibrary';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import CloseIcon from '@mui/icons-material/Close';
import { adminApi } from '../adminApi';
import { resolveAssetUrl } from '../../utils/assets';

const MediaField = ({
  label,
  value = '',
  onChange,
  accept = 'image/png,image/jpeg,image/webp,image/gif',
  prefix = '',
  helperText = '',
  isPdf = false,
  onMediaUploaded,
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);

  const previewUrl = resolveAssetUrl(value, prefix);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const res = await adminApi.uploadMedia(file);
      if (res?.item?.url) {
        onChange(res.item.url, res.item);
        if (onMediaUploaded) onMediaUploaded(res.item);
      }
    } catch (err) {
      setUploadError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const openLibrary = async () => {
    setPickerOpen(true);
    setLoadingMedia(true);
    try {
      const res = await adminApi.listMedia();
      setMediaList(res.items || []);
    } catch {
      setMediaList([]);
    } finally {
      setLoadingMedia(false);
    }
  };

  const filteredMedia = mediaList.filter((item) =>
    isPdf ? item.contentType === 'application/pdf' : item.contentType?.startsWith('image/')
  );

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} alignItems={{ xs: 'stretch', sm: 'flex-start' }}>
        {/* Preview Thumbnail */}
        {value && (
          <Box
            sx={{
              width: 56,
              height: 56,
              borderRadius: '8px',
              border: 1,
              borderColor: 'divider',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              bgcolor: 'action.hover',
            }}
          >
            {isPdf || value.toLowerCase().endsWith('.pdf') ? (
              <PictureAsPdfIcon color="error" />
            ) : (
              <Box
                component="img"
                src={previewUrl}
                alt={label}
                sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
              />
            )}
          </Box>
        )}

        <TextField
          label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          size="small"
          fullWidth
          helperText={uploadError || helperText}
          error={!!uploadError}
        />

        <Stack direction="row" spacing={1} sx={{ flexShrink: 0, pt: { xs: 0, sm: 0.25 } }}>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleUpload}
            style={{ display: 'none' }}
          />
          <Tooltip title={isPdf ? 'Upload PDF file' : 'Upload image file'}>
            <Button
              variant="outlined"
              size="small"
              startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              sx={{ py: 0.9, px: 1.5, whiteSpace: 'nowrap' }}
            >
              Upload
            </Button>
          </Tooltip>
          <Tooltip title="Choose from Media Library">
            <Button
              variant="outlined"
              size="small"
              onClick={openLibrary}
              sx={{ py: 0.9, px: 1.25, minWidth: 'auto' }}
            >
              <PhotoLibraryIcon fontSize="small" />
            </Button>
          </Tooltip>
        </Stack>
      </Stack>

      {/* Media Picker Dialog */}
      <Dialog open={pickerOpen} onClose={() => setPickerOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Select from Uploaded Media Library</span>
          <IconButton onClick={() => setPickerOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {loadingMedia ? (
            <Box sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress />
            </Box>
          ) : filteredMedia.length === 0 ? (
            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
              No uploaded {isPdf ? 'PDFs' : 'images'} yet. Click "Upload" to add one.
            </Typography>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                gap: 2,
              }}
            >
              {filteredMedia.map((item) => (
                <Box
                  key={item.id}
                  onClick={() => {
                    onChange(item.url, item);
                    setPickerOpen(false);
                  }}
                  sx={{
                    border: 1,
                    borderColor: value === item.url ? 'primary.main' : 'divider',
                    borderRadius: 2,
                    p: 1,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                    '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
                  }}
                >
                  <Box
                    sx={{
                      height: 95,
                      borderRadius: 1,
                      bgcolor: 'action.selected',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                    }}
                  >
                    {item.contentType === 'application/pdf' ? (
                      <PictureAsPdfIcon color="error" sx={{ fontSize: 42 }} />
                    ) : (
                      <Box
                        component="img"
                        src={item.url}
                        alt={item.filename}
                        sx={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      />
                    )}
                  </Box>
                  <Typography variant="caption" noWrap title={item.filename} fontWeight={600}>
                    {item.filename}
                  </Typography>
                  <Chip
                    label={`${Math.max(1, Math.round((item.size || 0) / 1024))} KB`}
                    size="small"
                    sx={{ alignSelf: 'flex-start', height: 20, fontSize: '0.68rem' }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPickerOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default MediaField;
