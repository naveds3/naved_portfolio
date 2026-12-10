import React from 'react';
import { Box, Card, CardContent, TextField, Typography, Button, Grid, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MediaField from '../components/MediaField';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const SummaryEditor = ({ portfolio, onChange }) => {
  const summary = portfolio.summary || {};

  const updateSummary = (patch) => {
    onChange({
      ...portfolio,
      summary: { ...summary, ...patch },
    });
  };

  const pillars = summary.pillars || [];
  const engagements = summary.engagements || [];

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Summary Headings & Bio Paragraphs
          </Typography>
          <Grid container spacing={2} sx={{ mb: 2.5, mt: 0.5 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Section Title"
                value={summary.title || 'Professional Summary'}
                onChange={(e) => updateSummary({ title: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Strengths Card Title"
                value={summary.strengthsTitle || 'Core Strengths'}
                onChange={(e) => updateSummary({ strengthsTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField
                label="Engagements Card Title"
                value={summary.engagementsTitle || 'Key SCM Engagements'}
                onChange={(e) => updateSummary({ engagementsTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
          </Grid>

          <StringListEditor
            label="Summary Paragraphs (HTML tags like <strong> supported)"
            items={summary.paragraphs || []}
            addLabel="Add Paragraph"
            multiline
            onChange={(paragraphs) => updateSummary({ paragraphs })}
          />
        </CardContent>
      </Card>

      {/* Core Strengths */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Core Strengths List
          </Typography>
          <StringListEditor
            items={summary.strengths || []}
            addLabel="Add Strength"
            onChange={(strengths) => updateSummary({ strengths })}
          />
        </CardContent>
      </Card>

      {/* Pillars */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>
              Highlight Pillar Cards ({pillars.length})
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                updateSummary({
                  pillars: [
                    ...pillars,
                    { icon: 'fa-solid fa-cubes', title: 'New Pillar', desc: 'Description...' },
                  ],
                })
              }
            >
              Add Pillar
            </Button>
          </Box>
          <Stack spacing={2}>
            {pillars.map((pillar, idx) => (
              <Card key={idx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {pillar.title || `Pillar #${idx + 1}`}
                    </Typography>
                    <ItemActionBar
                      index={idx}
                      total={pillars.length}
                      onMove={(dir) => updateSummary({ pillars: moveArrayItem(pillars, idx, dir) })}
                      onDelete={() => updateSummary({ pillars: pillars.filter((_, i) => i !== idx) })}
                    />
                  </Box>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 5 }}>
                      <TextField
                        label="Icon Class"
                        value={pillar.icon || ''}
                        onChange={(e) => {
                          const next = [...pillars];
                          next[idx] = { ...pillar, icon: e.target.value };
                          updateSummary({ pillars: next });
                        }}
                        size="small"
                        fullWidth
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 7 }}>
                      <TextField
                        label="Title"
                        value={pillar.title || ''}
                        onChange={(e) => {
                          const next = [...pillars];
                          next[idx] = { ...pillar, title: e.target.value };
                          updateSummary({ pillars: next });
                        }}
                        size="small"
                        fullWidth
                      />
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        label="Description"
                        value={pillar.desc || ''}
                        onChange={(e) => {
                          const next = [...pillars];
                          next[idx] = { ...pillar, desc: e.target.value };
                          updateSummary({ pillars: next });
                        }}
                        size="small"
                        multiline
                        minRows={2}
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Engagement Logos */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>
              Key Engagement Logos ({engagements.length})
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                updateSummary({
                  engagements: [...engagements, { name: 'New Client', logo: '' }],
                })
              }
            >
              Add Client Logo
            </Button>
          </Box>
          <Stack spacing={2}>
            {engagements.map((eng, idx) => (
              <Card key={idx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {eng.name || `Client #${idx + 1}`}
                    </Typography>
                    <ItemActionBar
                      index={idx}
                      total={engagements.length}
                      onMove={(dir) => updateSummary({ engagements: moveArrayItem(engagements, idx, dir) })}
                      onDelete={() => updateSummary({ engagements: engagements.filter((_, i) => i !== idx) })}
                    />
                  </Box>
                  <Stack spacing={1.5}>
                    <TextField
                      label="Client Name"
                      value={eng.name || ''}
                      onChange={(e) => {
                        const next = [...engagements];
                        next[idx] = { ...eng, name: e.target.value };
                        updateSummary({ engagements: next });
                      }}
                      size="small"
                      fullWidth
                    />
                    <MediaField
                      label="Logo Image URL / Upload"
                      value={eng.logo || ''}
                      onChange={(url) => {
                        const next = [...engagements];
                        next[idx] = { ...eng, logo: url };
                        updateSummary({ engagements: next });
                      }}
                    />
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default SummaryEditor;
