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
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MediaField from '../components/MediaField';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const CareerEditor = ({ portfolio, onChange }) => {
  const [subTab, setSubTab] = useState(0);
  const career = portfolio.career || {};
  const steps = career.steps || [];
  const currentRole = career.currentRole || { featuredProjects: [] };
  const awards = career.awards || [];
  const contributions = career.tarentoContributions || [];

  const updateCareer = (patch) => {
    onChange({
      ...portfolio,
      career: { ...career, ...patch },
    });
  };

  const updateCurrentRole = (patch) => {
    updateCareer({
      currentRole: { ...currentRole, ...patch },
    });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 2.5 }}>
          <TextField
            label="Career Section Heading"
            value={career.title || 'Career Journey'}
            onChange={(e) => updateCareer({ title: e.target.value })}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <Tabs
            value={subTab}
            onChange={(_, val) => setSubTab(val)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label={`Timeline Steps (${steps.length})`} />
            <Tab label="Current Role Highlight" />
            <Tab label={`Awards Carousel (${awards.length})`} />
            <Tab label={`Key Contributions (${contributions.length})`} />
          </Tabs>
        </CardContent>
      </Card>

      {/* Sub-tab 0: Career Steps */}
      {subTab === 0 && (
        <Stack spacing={2.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Staircase Timeline Milestones
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateCareer({
                  steps: [
                    ...steps,
                    {
                      role: 'New Role',
                      company: 'Company Name',
                      date: '2026 – Present',
                      summary: 'Role summary...',
                      bullets: ['Key achievement'],
                      isCurrent: false,
                    },
                  ],
                })
              }
            >
              Add Career Step
            </Button>
          </Box>

          {steps.map((step, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {step.company || `Step #${idx + 1}`} — {step.role}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={steps.length}
                    onMove={(dir) => updateCareer({ steps: moveArrayItem(steps, idx, dir) })}
                    onDelete={() => updateCareer({ steps: steps.filter((_, i) => i !== idx) })}
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Role"
                      value={step.role || ''}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...step, role: e.target.value };
                        updateCareer({ steps: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Company"
                      value={step.company || ''}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...step, company: e.target.value };
                        updateCareer({ steps: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Date Range"
                      value={step.date || ''}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...step, date: e.target.value };
                        updateCareer({ steps: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Summary"
                      value={step.summary || ''}
                      onChange={(e) => {
                        const next = [...steps];
                        next[idx] = { ...step, summary: e.target.value };
                        updateCareer({ steps: next });
                      }}
                      size="small"
                      multiline
                      minRows={2}
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={!!step.isCurrent}
                          onChange={(e) => {
                            const next = [...steps];
                            next[idx] = { ...step, isCurrent: e.target.checked };
                            updateCareer({ steps: next });
                          }}
                        />
                      }
                      label="Highlight as Current Role"
                    />
                  </Grid>
                </Grid>
                <StringListEditor
                  label="Highlights / Bullets"
                  items={step.bullets || []}
                  addLabel="Add Bullet"
                  onChange={(bullets) => {
                    const next = [...steps];
                    next[idx] = { ...step, bullets };
                    updateCareer({ steps: next });
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Sub-tab 1: Current Role Highlight */}
      {subTab === 1 && (
        <Stack spacing={2.5}>
          <Card variant="outlined">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Current Role Overview
              </Typography>
              <Grid container spacing={2} sx={{ mt: 0.5 }}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    label="Company Name"
                    value={currentRole.company || ''}
                    onChange={(e) => updateCurrentRole({ company: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    label="Date Badge"
                    value={currentRole.dateBadge || ''}
                    onChange={(e) => updateCurrentRole({ dateBadge: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <TextField
                    label="Title Badge"
                    value={currentRole.titleBadge || ''}
                    onChange={(e) => updateCurrentRole({ titleBadge: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Role Intro Paragraph (HTML like <strong> allowed)"
                    value={currentRole.intro || ''}
                    onChange={(e) => updateCurrentRole({ intro: e.target.value })}
                    size="small"
                    multiline
                    minRows={3}
                    fullWidth
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Featured Role Projects ({(currentRole.featuredProjects || []).length})
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateCurrentRole({
                  featuredProjects: [
                    ...(currentRole.featuredProjects || []),
                    {
                      title: 'New Project',
                      date: '2026 – Present',
                      subtitle: 'Project Subtitle',
                      bullets: ['Key responsibility'],
                    },
                  ],
                })
              }
            >
              Add Project Card
            </Button>
          </Box>

          {(currentRole.featuredProjects || []).map((proj, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {proj.title || `Featured Project #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={(currentRole.featuredProjects || []).length}
                    onMove={(dir) =>
                      updateCurrentRole({
                        featuredProjects: moveArrayItem(currentRole.featuredProjects || [], idx, dir),
                      })
                    }
                    onDelete={() =>
                      updateCurrentRole({
                        featuredProjects: (currentRole.featuredProjects || []).filter((_, i) => i !== idx),
                      })
                    }
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 7 }}>
                    <TextField
                      label="Project Title"
                      value={proj.title || ''}
                      onChange={(e) => {
                        const next = [...(currentRole.featuredProjects || [])];
                        next[idx] = { ...proj, title: e.target.value };
                        updateCurrentRole({ featuredProjects: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Date"
                      value={proj.date || ''}
                      onChange={(e) => {
                        const next = [...(currentRole.featuredProjects || [])];
                        next[idx] = { ...proj, date: e.target.value };
                        updateCurrentRole({ featuredProjects: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Subtitle"
                      value={proj.subtitle || ''}
                      onChange={(e) => {
                        const next = [...(currentRole.featuredProjects || [])];
                        next[idx] = { ...proj, subtitle: e.target.value };
                        updateCurrentRole({ featuredProjects: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <StringListEditor
                  label="Bullets (HTML like <strong> allowed)"
                  items={proj.bullets || []}
                  addLabel="Add Bullet"
                  onChange={(bullets) => {
                    const next = [...(currentRole.featuredProjects || [])];
                    next[idx] = { ...proj, bullets };
                    updateCurrentRole({ featuredProjects: next });
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Sub-tab 2: Awards */}
      {subTab === 2 && (
        <Stack spacing={2.5}>
          <Card variant="outlined">
            <CardContent sx={{ p: 2.5 }}>
              <TextField
                label="Awards Carousel Heading"
                value={career.awardsTitle || 'Recognitions & Awards'}
                onChange={(e) => updateCareer({ awardsTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Award Slides ({awards.length})
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateCareer({
                  awards: [...awards, { title: 'New Award', period: 'Q1 FY27', file: '' }],
                })
              }
            >
              Add Award
            </Button>
          </Box>

          {awards.map((award, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {award.title || `Award #${idx + 1}`} {award.period ? `(${award.period})` : ''}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={awards.length}
                    onMove={(dir) => updateCareer({ awards: moveArrayItem(awards, idx, dir) })}
                    onDelete={() => updateCareer({ awards: awards.filter((_, i) => i !== idx) })}
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 7 }}>
                    <TextField
                      label="Award Title"
                      value={award.title || ''}
                      onChange={(e) => {
                        const next = [...awards];
                        next[idx] = { ...award, title: e.target.value };
                        updateCareer({ awards: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Period / Quarter"
                      value={award.period || ''}
                      onChange={(e) => {
                        const next = [...awards];
                        next[idx] = { ...award, period: e.target.value };
                        updateCareer({ awards: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <MediaField
                  label="Award Certificate Image"
                  value={award.file || ''}
                  prefix="assets/"
                  onChange={(url) => {
                    const next = [...awards];
                    next[idx] = { ...award, file: url };
                    updateCareer({ awards: next });
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Sub-tab 3: Key Contributions */}
      {subTab === 3 && (
        <Stack spacing={2.5}>
          <Card variant="outlined">
            <CardContent sx={{ p: 2.5 }}>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Contributions Heading Prefix"
                    value={career.contributionsTitle || 'Key Contributions at'}
                    onChange={(e) => updateCareer({ contributionsTitle: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Highlighted Company Name"
                    value={career.contributionsHighlight || 'Tarento Group'}
                    onChange={(e) => updateCareer({ contributionsHighlight: e.target.value })}
                    size="small"
                    fullWidth
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Contribution Cards ({contributions.length})
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateCareer({
                  tarentoContributions: [
                    ...contributions,
                    { icon: 'fa-solid fa-star', title: 'New Contribution', desc: 'Impact details...' },
                  ],
                })
              }
            >
              Add Contribution
            </Button>
          </Box>

          {contributions.map((item, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {item.title || `Contribution #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={contributions.length}
                    onMove={(dir) =>
                      updateCareer({ tarentoContributions: moveArrayItem(contributions, idx, dir) })
                    }
                    onDelete={() =>
                      updateCareer({
                        tarentoContributions: contributions.filter((_, i) => i !== idx),
                      })
                    }
                  />
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Icon Class"
                      value={item.icon || ''}
                      onChange={(e) => {
                        const next = [...contributions];
                        next[idx] = { ...item, icon: e.target.value };
                        updateCareer({ tarentoContributions: next });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 7 }}>
                    <TextField
                      label="Title"
                      value={item.title || ''}
                      onChange={(e) => {
                        const next = [...contributions];
                        next[idx] = { ...item, title: e.target.value };
                        updateCareer({ tarentoContributions: next });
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
                        const next = [...contributions];
                        next[idx] = { ...item, desc: e.target.value };
                        updateCareer({ tarentoContributions: next });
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
      )}
    </Stack>
  );
};

export default CareerEditor;
