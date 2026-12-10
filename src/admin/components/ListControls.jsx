import React from 'react';
import { Box, IconButton, TextField, Button, Typography, Tooltip, Stack } from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import AddIcon from '@mui/icons-material/Add';

export function moveArrayItem(list, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(target, 0, moved);
  return copy;
}

export const ItemActionBar = ({ index, total, onMove, onDelete, label }) => (
  <Stack direction="row" spacing={0.5} alignItems="center">
    {label && (
      <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5, fontWeight: 700 }}>
        {label}
      </Typography>
    )}
    <Tooltip title="Move up">
      <span>
        <IconButton size="small" disabled={index === 0} onClick={() => onMove(-1)}>
          <ArrowUpwardIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
    <Tooltip title="Move down">
      <span>
        <IconButton size="small" disabled={index === total - 1} onClick={() => onMove(1)}>
          <ArrowDownwardIcon fontSize="small" />
        </IconButton>
      </span>
    </Tooltip>
    <Tooltip title="Delete item">
      <IconButton size="small" color="error" onClick={onDelete}>
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Tooltip>
  </Stack>
);

export const StringListEditor = ({
  label,
  items = [],
  onChange,
  addLabel = 'Add Item',
  multiline = false,
  placeholder = '',
}) => {
  const updateAt = (idx, value) => {
    const next = [...items];
    next[idx] = value;
    onChange(next);
  };

  const removeAt = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const addItem = () => {
    onChange([...items, '']);
  };

  return (
    <Box>
      {label && (
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
          {label}
        </Typography>
      )}
      <Stack spacing={1.25}>
        {items.map((item, idx) => (
          <Stack key={idx} direction="row" spacing={1} alignItems="flex-start">
            <TextField
              value={item}
              onChange={(e) => updateAt(idx, e.target.value)}
              size="small"
              fullWidth
              multiline={multiline}
              minRows={multiline ? 2 : 1}
              placeholder={placeholder}
            />
            <ItemActionBar
              index={idx}
              total={items.length}
              onMove={(dir) => onChange(moveArrayItem(items, idx, dir))}
              onDelete={() => removeAt(idx)}
            />
          </Stack>
        ))}
      </Stack>
      <Button
        size="small"
        variant="text"
        startIcon={<AddIcon />}
        onClick={addItem}
        sx={{ mt: 1, px: 1 }}
      >
        {addLabel}
      </Button>
    </Box>
  );
};
