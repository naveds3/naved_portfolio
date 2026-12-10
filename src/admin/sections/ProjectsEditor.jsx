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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MediaField from '../components/MediaField';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const ProjectsEditor = ({ portfolio, onChange }) => {
  const [subTab, setSubTab] = useState(0);
  const section = portfolio.projectsSection || {};
  const mainProjects = portfolio.mainProjects || [];
  const notable = portfolio.notableProjects || { ecommerce: [], enterprise: [] };

  const updateSection = (patch) => {
    onChange({ ...portfolio, projectsSection: { ...section, ...patch } });
  };

  const updateMain = (next) => {
    onChange({ ...portfolio, mainProjects: next });
  };

  const updateNotable = (group, next) => {
    onChange({
      ...portfolio,
      notableProjects: { ...notable, [group]: next },
    });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 2.5 }}>
          <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Key Projects Heading"
                value={section.title || 'Key Projects'}
                onChange={(e) => updateSection({ title: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Other Notable Projects Heading"
                value={section.notableTitle || 'Other Notable Projects'}
                onChange={(e) => updateSection({ notableTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="E-Commerce Group Heading"
                value={section.ecommerceTitle || 'E-Commerce Engagements'}
                onChange={(e) => updateSection({ ecommerceTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Enterprise Group Heading"
                value={section.enterpriseTitle || 'Enterprise & Public Sector Initiatives'}
                onChange={(e) => updateSection({ enterpriseTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
          </Grid>

          <Tabs value={subTab} onChange={(_, v) => setSubTab(v)} variant="scrollable" scrollButtons="auto">
            <Tab label={`Key Projects (${mainProjects.length})`} />
            <Tab label={`E-Commerce Projects (${(notable.ecommerce || []).length})`} />
            <Tab label={`Enterprise & Gov (${(notable.enterprise || []).length})`} />
          </Tabs>
        </CardContent>
      </Card>

      {/* Key Projects */}
      {subTab === 0 && (
        <Stack spacing={2.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Featured Showcase Projects
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateMain([
                  ...mainProjects,
                  {
                    id: `project-${Date.now()}`,
                    title: 'New Key Project',
                    category: 'Category',
                    date: '2026',
                    banner: '',
                    logo: '',
                    illustration: '',
                    description: 'Project description...',
                    bullets: ['Key outcome'],
                    initiatives: [],
                  },
                ])
              }
            >
              Add Key Project
            </Button>
          </Box>

          {mainProjects.map((proj, idx) => (
            <Card key={proj.id || idx} variant="outlined">
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {proj.title || `Project #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={mainProjects.length}
                    onMove={(dir) => updateMain(moveArrayItem(mainProjects, idx, dir))}
                    onDelete={() => updateMain(mainProjects.filter((_, i) => i !== idx))}
                  />
                </Box>

                <Grid container spacing={2} sx={{ mb: 2.5 }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Case Study Slug / ID"
                      value={proj.id || ''}
                      onChange={(e) => {
                        const next = [...mainProjects];
                        next[idx] = { ...proj, id: e.target.value };
                        updateMain(next);
                      }}
                      size="small"
                      fullWidth
                      helperText="Links to ?project=<id> in Case Studies"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Date Range"
                      value={proj.date || ''}
                      onChange={(e) => {
                        const next = [...mainProjects];
                        next[idx] = { ...proj, date: e.target.value };
                        updateMain(next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Category Badge"
                      value={proj.category || ''}
                      onChange={(e) => {
                        const next = [...mainProjects];
                        next[idx] = { ...proj, category: e.target.value };
                        updateMain(next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Project Title"
                      value={proj.title || ''}
                      onChange={(e) => {
                        const next = [...mainProjects];
                        next[idx] = { ...proj, title: e.target.value };
                        updateMain(next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Description"
                      value={proj.description || ''}
                      onChange={(e) => {
                        const next = [...mainProjects];
                        next[idx] = { ...proj, description: e.target.value };
                        updateMain(next);
                      }}
                      size="small"
                      multiline
                      minRows={3}
                      fullWidth
                    />
                  </Grid>
                </Grid>

                <Stack spacing={2} sx={{ mb: 2.5 }}>
                  <MediaField
                    label="Banner Header Image (optional)"
                    value={proj.banner || ''}
                    onChange={(url) => {
                      const next = [...mainProjects];
                      next[idx] = { ...proj, banner: url };
                      updateMain(next);
                    }}
                  />
                  <MediaField
                    label="Brand Logo (optional)"
                    value={proj.logo || ''}
                    onChange={(url) => {
                      const next = [...mainProjects];
                      next[idx] = { ...proj, logo: url };
                      updateMain(next);
                    }}
                  />
                  <MediaField
                    label="Right-Side Illustration Image (optional)"
                    value={proj.illustration || ''}
                    onChange={(url) => {
                      const next = [...mainProjects];
                      next[idx] = { ...proj, illustration: url };
                      updateMain(next);
                    }}
                  />
                </Stack>

                <Divider sx={{ my: 2 }} />

                <StringListEditor
                  label="Highlight Bullets"
                  items={proj.bullets || []}
                  addLabel="Add Bullet"
                  onChange={(bullets) => {
                    const next = [...mainProjects];
                    next[idx] = { ...proj, bullets };
                    updateMain(next);
                  }}
                />

                <Divider sx={{ my: 2 }} />

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Initiative Cards Grid ({(proj.initiatives || []).length})
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      const next = [...mainProjects];
                      next[idx] = {
                        ...proj,
                        initiatives: [
                          ...(proj.initiatives || []),
                          { icon: 'fa-star', title: 'Initiative', desc: 'Details...' },
                        ],
                      };
                      updateMain(next);
                    }}
                  >
                    Add Initiative Card
                  </Button>
                </Box>

                <Stack spacing={1.5}>
                  {(proj.initiatives || []).map((init, iIdx) => (
                    <Card key={iIdx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                      <CardContent sx={{ p: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="caption" fontWeight={700}>
                            Initiative #{iIdx + 1}
                          </Typography>
                          <ItemActionBar
                            index={iIdx}
                            total={(proj.initiatives || []).length}
                            onMove={(dir) => {
                              const next = [...mainProjects];
                              next[idx] = {
                                ...proj,
                                initiatives: moveArrayItem(proj.initiatives || [], iIdx, dir),
                              };
                              updateMain(next);
                            }}
                            onDelete={() => {
                              const next = [...mainProjects];
                              next[idx] = {
                                ...proj,
                                initiatives: (proj.initiatives || []).filter((_, j) => j !== iIdx),
                              };
                              updateMain(next);
                            }}
                          />
                        </Box>
                        <Grid container spacing={1.5}>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="Icon (e.g. fa-link)"
                              value={init.icon || ''}
                              onChange={(e) => {
                                const next = [...mainProjects];
                                const inits = [...(proj.initiatives || [])];
                                inits[iIdx] = { ...init, icon: e.target.value };
                                next[idx] = { ...proj, initiatives: inits };
                                updateMain(next);
                              }}
                              size="small"
                              fullWidth
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 8 }}>
                            <TextField
                              label="Title"
                              value={init.title || ''}
                              onChange={(e) => {
                                const next = [...mainProjects];
                                const inits = [...(proj.initiatives || [])];
                                inits[iIdx] = { ...init, title: e.target.value };
                                next[idx] = { ...proj, initiatives: inits };
                                updateMain(next);
                              }}
                              size="small"
                              fullWidth
                            />
                          </Grid>
                          <Grid size={{ xs: 12 }}>
                            <TextField
                              label="Description"
                              value={init.desc || ''}
                              onChange={(e) => {
                                const next = [...mainProjects];
                                const inits = [...(proj.initiatives || [])];
                                inits[iIdx] = { ...init, desc: e.target.value };
                                next[idx] = { ...proj, initiatives: inits };
                                updateMain(next);
                              }}
                              size="small"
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
          ))}
        </Stack>
      )}

      {/* E-Commerce Notable Projects */}
      {subTab === 1 && (
        <Stack spacing={2.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              E-Commerce Engagements
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateNotable('ecommerce', [
                  ...(notable.ecommerce || []),
                  { icon: 'fa-solid fa-store', title: 'New Project', date: '2026', desc: 'Description...' },
                ])
              }
            >
              Add Project
            </Button>
          </Box>
          {(notable.ecommerce || []).map((item, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {item.title || `Project #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={(notable.ecommerce || []).length}
                    onMove={(dir) => updateNotable('ecommerce', moveArrayItem(notable.ecommerce || [], idx, dir))}
                    onDelete={() =>
                      updateNotable(
                        'ecommerce',
                        (notable.ecommerce || []).filter((_, i) => i !== idx)
                      )
                    }
                  />
                </Box>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Icon Class"
                      value={item.icon || ''}
                      onChange={(e) => {
                        const next = [...(notable.ecommerce || [])];
                        next[idx] = { ...item, icon: e.target.value };
                        updateNotable('ecommerce', next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Title"
                      value={item.title || ''}
                      onChange={(e) => {
                        const next = [...(notable.ecommerce || [])];
                        next[idx] = { ...item, title: e.target.value };
                        updateNotable('ecommerce', next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField
                      label="Date"
                      value={item.date || ''}
                      onChange={(e) => {
                        const next = [...(notable.ecommerce || [])];
                        next[idx] = { ...item, date: e.target.value };
                        updateNotable('ecommerce', next);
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
                        const next = [...(notable.ecommerce || [])];
                        next[idx] = { ...item, desc: e.target.value };
                        updateNotable('ecommerce', next);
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

      {/* Enterprise Notable Projects */}
      {subTab === 2 && (
        <Stack spacing={2.5}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Enterprise & Public Sector Initiatives
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateNotable('enterprise', [
                  ...(notable.enterprise || []),
                  {
                    icon: 'fa-solid fa-building',
                    title: 'New Initiative',
                    date: '2026',
                    desc: 'Description...',
                    tags: ['Enterprise'],
                  },
                ])
              }
            >
              Add Initiative
            </Button>
          </Box>
          {(notable.enterprise || []).map((item, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {item.title || `Initiative #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={(notable.enterprise || []).length}
                    onMove={(dir) => updateNotable('enterprise', moveArrayItem(notable.enterprise || [], idx, dir))}
                    onDelete={() =>
                      updateNotable(
                        'enterprise',
                        (notable.enterprise || []).filter((_, i) => i !== idx)
                      )
                    }
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Icon Class"
                      value={item.icon || ''}
                      onChange={(e) => {
                        const next = [...(notable.enterprise || [])];
                        next[idx] = { ...item, icon: e.target.value };
                        updateNotable('enterprise', next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Title"
                      value={item.title || ''}
                      onChange={(e) => {
                        const next = [...(notable.enterprise || [])];
                        next[idx] = { ...item, title: e.target.value };
                        updateNotable('enterprise', next);
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 3 }}>
                    <TextField
                      label="Date"
                      value={item.date || ''}
                      onChange={(e) => {
                        const next = [...(notable.enterprise || [])];
                        next[idx] = { ...item, date: e.target.value };
                        updateNotable('enterprise', next);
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
                        const next = [...(notable.enterprise || [])];
                        next[idx] = { ...item, desc: e.target.value };
                        updateNotable('enterprise', next);
                      }}
                      size="small"
                      multiline
                      minRows={2}
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <StringListEditor
                  label="Tags"
                  items={item.tags || []}
                  addLabel="Add Tag"
                  onChange={(tags) => {
                    const next = [...(notable.enterprise || [])];
                    next[idx] = { ...item, tags };
                    updateNotable('enterprise', next);
                  }}
                />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Stack>
  );
};

export default ProjectsEditor;
