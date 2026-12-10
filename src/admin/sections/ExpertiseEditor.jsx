import React from 'react';
import { Box, Card, CardContent, TextField, Typography, Button, Grid, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const ExpertiseEditor = ({ portfolio, onChange }) => {
  const section = portfolio.expertiseSection || {};
  const items = portfolio.expertise || [];

  const updateSection = (patch) => {
    onChange({
      ...portfolio,
      expertiseSection: { ...section, ...patch },
    });
  };

  const updateItems = (nextItems) => {
    onChange({ ...portfolio, expertise: nextItems });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Domain Expertise Section Header
          </Typography>
          <Stack spacing={2} sx={{ mt: 1.5 }}>
            <TextField
              label="Section Title"
              value={section.title || 'Domain Expertise'}
              onChange={(e) => updateSection({ title: e.target.value })}
              size="small"
              fullWidth
            />
            <TextField
              label="Intro Description"
              value={section.intro || ''}
              onChange={(e) => updateSection({ intro: e.target.value })}
              size="small"
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </CardContent>
      </Card>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={700}>
          Domain Cards ({items.length})
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() =>
            updateItems([
              ...items,
              {
                icon: 'fa-solid fa-layer-group',
                title: 'New Domain',
                desc: 'Short domain overview...',
                bullets: ['Key capability 1'],
              },
            ])
          }
        >
          Add Domain Card
        </Button>
      </Box>

      {items.map((item, idx) => (
        <Card key={idx} variant="outlined">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {item.title || `Domain #${idx + 1}`}
              </Typography>
              <ItemActionBar
                index={idx}
                total={items.length}
                onMove={(dir) => updateItems(moveArrayItem(items, idx, dir))}
                onDelete={() => updateItems(items.filter((_, i) => i !== idx))}
              />
            </Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid size={{ xs: 12, sm: 5 }}>
                <TextField
                  label="FontAwesome Icon Class"
                  value={item.icon || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, icon: e.target.value };
                    updateItems(next);
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 7 }}>
                <TextField
                  label="Card Title"
                  value={item.title || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, title: e.target.value };
                    updateItems(next);
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Description"
                  value={item.desc || ''}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, desc: e.target.value };
                    updateItems(next);
                  }}
                  size="small"
                  multiline
                  minRows={2}
                  fullWidth
                />
              </Grid>
            </Grid>
            <StringListEditor
              label="Bullet Points"
              items={item.bullets || []}
              addLabel="Add Bullet"
              onChange={(bullets) => {
                const next = [...items];
                next[idx] = { ...item, bullets };
                updateItems(next);
              }}
            />
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
};

export default ExpertiseEditor;
