import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Typography,
  Button,
  Grid,
  Stack,
  Tabs,
  Tab,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import MediaField from '../components/MediaField';
import { ItemActionBar, moveArrayItem } from '../components/ListControls';

const CaseStudiesEditor = ({ caseStudies = {}, onChange }) => {
  const keys = Object.keys(caseStudies);
  const [selectedKey, setSelectedKey] = useState(keys[0] || '');
  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [newSlug, setNewSlug] = useState('');
  const [newTitle, setNewTitle] = useState('');

  const activeKey = caseStudies[selectedKey] ? selectedKey : keys[0] || '';
  const activeStudy = activeKey ? caseStudies[activeKey] : null;

  const updateStudy = (patch) => {
    if (!activeKey) return;
    onChange({
      ...caseStudies,
      [activeKey]: { ...activeStudy, ...patch },
    });
  };

  const handleCreateCaseStudy = () => {
    const slug = newSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '-');
    if (!slug || caseStudies[slug]) return;
    onChange({
      ...caseStudies,
      [slug]: {
        directory: {
          title: newTitle.trim() || slug,
          desc: 'Case study summary...',
          logo: '',
          icon: 'fa-briefcase',
        },
        title: newTitle.trim() || slug,
        subtitle: 'Project subtitle...',
        badges: [{ text: 'Client: Name', class: 'client-badge' }],
        illustration: '',
        slides: [{ src: '', title: '01. Overview Slide' }],
        narrative: [
          {
            icon: 'fa-compass',
            title: '01. Project Background',
            body: '<p>Describe the project background and impact here.</p>',
          },
        ],
      },
    });
    setSelectedKey(slug);
    setNewSlug('');
    setNewTitle('');
    setNewDialogOpen(false);
  };

  const handleDeleteStudy = () => {
    if (!activeKey || keys.length <= 1) return;
    const copy = { ...caseStudies };
    delete copy[activeKey];
    onChange(copy);
    setSelectedKey(Object.keys(copy)[0] || '');
  };

  const slides = activeStudy?.slides || [];
  const narrative = activeStudy?.narrative || [];
  const badges = activeStudy?.badges || [];

  return (
    <Stack spacing={3}>
      {/* Selector Bar */}
      <Card variant="outlined">
        <CardContent sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
            <Typography variant="h6" fontWeight={700}>
              Case Studies ({keys.length})
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button size="small" variant="contained" startIcon={<AddIcon />} onClick={() => setNewDialogOpen(true)}>
                New Case Study
              </Button>
              {keys.length > 1 && activeKey && (
                <Button
                  size="small"
                  variant="outlined"
                  color="error"
                  startIcon={<DeleteOutlineIcon />}
                  onClick={handleDeleteStudy}
                >
                  Delete "{activeKey}"
                </Button>
              )}
            </Stack>
          </Box>
          <Tabs
            value={activeKey || false}
            onChange={(_, val) => setSelectedKey(val)}
            variant="scrollable"
            scrollButtons="auto"
          >
            {keys.map((key) => (
              <Tab
                key={key}
                value={key}
                label={caseStudies[key]?.directory?.title || caseStudies[key]?.title || key}
              />
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {activeStudy && (
        <>
          {/* Metadata & Directory Card */}
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Overview & Directory Card (`?project={activeKey}`)
              </Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Directory Card Title"
                    value={activeStudy.directory?.title || ''}
                    onChange={(e) =>
                      updateStudy({
                        directory: { ...(activeStudy.directory || {}), title: e.target.value },
                      })
                    }
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Directory Fallback Icon (e.g. fa-gem)"
                    value={activeStudy.directory?.icon || ''}
                    onChange={(e) =>
                      updateStudy({
                        directory: { ...(activeStudy.directory || {}), icon: e.target.value },
                      })
                    }
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Directory Short Description"
                    value={activeStudy.directory?.desc || ''}
                    onChange={(e) =>
                      updateStudy({
                        directory: { ...(activeStudy.directory || {}), desc: e.target.value },
                      })
                    }
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <MediaField
                    label="Directory Logo (optional — overrides fallback icon)"
                    value={activeStudy.directory?.logo || ''}
                    onChange={(url) =>
                      updateStudy({
                        directory: { ...(activeStudy.directory || {}), logo: url },
                      })
                    }
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 1 }} />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Case Study Full Title"
                    value={activeStudy.title || ''}
                    onChange={(e) => updateStudy({ title: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label="Subtitle"
                    value={activeStudy.subtitle || ''}
                    onChange={(e) => updateStudy({ subtitle: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <MediaField
                    label="Header Illustration"
                    value={activeStudy.illustration || ''}
                    onChange={(url) => updateStudy({ illustration: url })}
                  />
                </Grid>
              </Grid>

              {/* Badges */}
              <Box sx={{ mt: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Metadata Badges
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() =>
                      updateStudy({
                        badges: [...badges, { text: 'Label: Value', class: 'client-badge' }],
                      })
                    }
                  >
                    Add Badge
                  </Button>
                </Box>
                <Stack spacing={1}>
                  {badges.map((b, bIdx) => (
                    <Stack key={bIdx} direction="row" spacing={1} alignItems="center">
                      <TextField
                        label="Badge Text"
                        value={b.text || ''}
                        onChange={(e) => {
                          const next = [...badges];
                          next[bIdx] = { ...b, text: e.target.value };
                          updateStudy({ badges: next });
                        }}
                        size="small"
                        fullWidth
                      />
                      <ItemActionBar
                        index={bIdx}
                        total={badges.length}
                        onMove={(dir) => updateStudy({ badges: moveArrayItem(badges, bIdx, dir) })}
                        onDelete={() => updateStudy({ badges: badges.filter((_, i) => i !== bIdx) })}
                      />
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </CardContent>
          </Card>

          {/* Slides Editor */}
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>
                  Presentation Slides ({slides.length})
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    updateStudy({
                      slides: [...slides, { src: '', title: `${String(slides.length + 1).padStart(2, '0')}. New Slide` }],
                    })
                  }
                >
                  Add Slide
                </Button>
              </Box>

              <Stack spacing={2.5}>
                {slides.map((slide, sIdx) => (
                  <Card key={sIdx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          Slide #{sIdx + 1}: {slide.title || 'Untitled'}
                        </Typography>
                        <ItemActionBar
                          index={sIdx}
                          total={slides.length}
                          onMove={(dir) => updateStudy({ slides: moveArrayItem(slides, sIdx, dir) })}
                          onDelete={() => updateStudy({ slides: slides.filter((_, i) => i !== sIdx) })}
                        />
                      </Box>

                      <Stack spacing={1.5}>
                        <TextField
                          label="Slide Title"
                          value={slide.title || ''}
                          onChange={(e) => {
                            const next = [...slides];
                            next[sIdx] = { ...slide, title: e.target.value };
                            updateStudy({ slides: next });
                          }}
                          size="small"
                          fullWidth
                        />
                        <MediaField
                          label="Slide Image"
                          value={slide.src || ''}
                          onChange={(url) => {
                            const next = [...slides];
                            next[sIdx] = { ...slide, src: url };
                            updateStudy({ slides: next });
                          }}
                        />

                        <FormControlLabel
                          control={
                            <Switch
                              checked={!!slide.details}
                              onChange={(e) => {
                                const next = [...slides];
                                if (e.target.checked) {
                                  next[sIdx] = {
                                    ...slide,
                                    details: {
                                      icon: 'fa-compass',
                                      title: slide.title || 'Slide Details',
                                      body: '<ul><li><strong>Highlight:</strong> Details here</li></ul>',
                                    },
                                  };
                                } else {
                                  const copy = { ...slide };
                                  delete copy.details;
                                  next[sIdx] = copy;
                                }
                                updateStudy({ slides: next });
                              }}
                            />
                          }
                          label="Include per-slide Details Card (replaces project-level narrative on this slide)"
                        />

                        {slide.details && (
                          <Grid container spacing={1.5}>
                            <Grid size={{ xs: 12, sm: 4 }}>
                              <TextField
                                label="Details Icon (e.g. fa-compass)"
                                value={slide.details.icon || ''}
                                onChange={(e) => {
                                  const next = [...slides];
                                  next[sIdx] = {
                                    ...slide,
                                    details: { ...slide.details, icon: e.target.value },
                                  };
                                  updateStudy({ slides: next });
                                }}
                                size="small"
                                fullWidth
                              />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 8 }}>
                              <TextField
                                label="Details Card Title"
                                value={slide.details.title || ''}
                                onChange={(e) => {
                                  const next = [...slides];
                                  next[sIdx] = {
                                    ...slide,
                                    details: { ...slide.details, title: e.target.value },
                                  };
                                  updateStudy({ slides: next });
                                }}
                                size="small"
                                fullWidth
                              />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                              <TextField
                                label="Details Body (HTML supported: <ul><li>...</li></ul>, <p>...</p>)"
                                value={slide.details.body || ''}
                                onChange={(e) => {
                                  const next = [...slides];
                                  next[sIdx] = {
                                    ...slide,
                                    details: { ...slide.details, body: e.target.value },
                                  };
                                  updateStudy({ slides: next });
                                }}
                                size="small"
                                multiline
                                minRows={3}
                                fullWidth
                              />
                            </Grid>
                          </Grid>
                        )}
                      </Stack>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </CardContent>
          </Card>

          {/* Narrative Cards Editor */}
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    Project-Level Narrative Cards ({narrative.length})
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Shown beside slides that do not define their own per-slide details card.
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() =>
                    updateStudy({
                      narrative: [
                        ...narrative,
                        { icon: 'fa-compass', title: 'New Section', body: '<p>Section details...</p>' },
                      ],
                    })
                  }
                >
                  Add Narrative Card
                </Button>
              </Box>

              <Stack spacing={2}>
                {narrative.map((card, nIdx) => (
                  <Card key={nIdx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                    <CardContent sx={{ p: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {card.title || `Card #${nIdx + 1}`}
                        </Typography>
                        <ItemActionBar
                          index={nIdx}
                          total={narrative.length}
                          onMove={(dir) => updateStudy({ narrative: moveArrayItem(narrative, nIdx, dir) })}
                          onDelete={() => updateStudy({ narrative: narrative.filter((_, i) => i !== nIdx) })}
                        />
                      </Box>
                      <Grid container spacing={1.5}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            label="Icon (e.g. fa-compass)"
                            value={card.icon || ''}
                            onChange={(e) => {
                              const next = [...narrative];
                              next[nIdx] = { ...card, icon: e.target.value };
                              updateStudy({ narrative: next });
                            }}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 8 }}>
                          <TextField
                            label="Card Title"
                            value={card.title || ''}
                            onChange={(e) => {
                              const next = [...narrative];
                              next[nIdx] = { ...card, title: e.target.value };
                              updateStudy({ narrative: next });
                            }}
                            size="small"
                            fullWidth
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            label="Body (HTML supported)"
                            value={card.body || ''}
                            onChange={(e) => {
                              const next = [...narrative];
                              next[nIdx] = { ...card, body: e.target.value };
                              updateStudy({ narrative: next });
                            }}
                            size="small"
                            multiline
                            minRows={3}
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
        </>
      )}

      {/* New Case Study Dialog */}
      <Dialog open={newDialogOpen} onClose={() => setNewDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Create New Case Study</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              label="Slug / ID (e.g. lulu-ecommerce)"
              value={newSlug}
              onChange={(e) => setNewSlug(e.target.value)}
              size="small"
              fullWidth
              helperText="Matches the 'id' of a Key Project card if linked from the portfolio."
            />
            <TextField
              label="Display Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              size="small"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateCaseStudy} disabled={!newSlug.trim()}>
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default CaseStudiesEditor;
