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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const SkillsEditor = ({ portfolio, onChange }) => {
  const [subTab, setSubTab] = useState(0);
  const skills = portfolio.skills || { strategy: { categories: [] }, technical: { tools: [] } };
  const strategy = skills.strategy || { title: 'Strategy & Business Analysis', categories: [] };
  const technical = skills.technical || { title: 'Technical & Analytical Suite', tools: [] };

  const updateSkills = (patch) => {
    onChange({ ...portfolio, skills: { ...skills, ...patch } });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 2.5 }}>
          <TextField
            label="Skills Section Heading"
            value={skills.title || 'Skills & Competencies'}
            onChange={(e) => updateSkills({ title: e.target.value })}
            size="small"
            fullWidth
            sx={{ mb: 2 }}
          />
          <Tabs value={subTab} onChange={(_, v) => setSubTab(v)}>
            <Tab label={`Strategy & BA (${(strategy.categories || []).length} groups)`} />
            <Tab label={`Technical Tools (${(technical.tools || []).length})`} />
          </Tabs>
        </CardContent>
      </Card>

      {/* Strategy & BA */}
      {subTab === 0 && (
        <Stack spacing={2.5}>
          <Card variant="outlined">
            <CardContent sx={{ p: 2.5 }}>
              <TextField
                label="Tab Label"
                value={strategy.title || ''}
                onChange={(e) => updateSkills({ strategy: { ...strategy, title: e.target.value } })}
                size="small"
                fullWidth
              />
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Skill Categories
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateSkills({
                  strategy: {
                    ...strategy,
                    categories: [
                      ...(strategy.categories || []),
                      {
                        title: 'New Skill Group',
                        icon: 'fa-solid fa-star',
                        items: [{ icon: 'fa-solid fa-check', name: 'New Skill', desc: 'Description...' }],
                      },
                    ],
                  },
                })
              }
            >
              Add Category
            </Button>
          </Box>

          {(strategy.categories || []).map((cat, cIdx) => (
            <Card key={cIdx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {cat.title || `Category #${cIdx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={cIdx}
                    total={(strategy.categories || []).length}
                    onMove={(dir) =>
                      updateSkills({
                        strategy: {
                          ...strategy,
                          categories: moveArrayItem(strategy.categories || [], cIdx, dir),
                        },
                      })
                    }
                    onDelete={() =>
                      updateSkills({
                        strategy: {
                          ...strategy,
                          categories: (strategy.categories || []).filter((_, i) => i !== cIdx),
                        },
                      })
                    }
                  />
                </Box>

                <Grid container spacing={2} sx={{ mb: 2.5 }}>
                  <Grid size={{ xs: 12, sm: 5 }}>
                    <TextField
                      label="Category Icon"
                      value={cat.icon || ''}
                      onChange={(e) => {
                        const next = [...(strategy.categories || [])];
                        next[cIdx] = { ...cat, icon: e.target.value };
                        updateSkills({ strategy: { ...strategy, categories: next } });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 7 }}>
                    <TextField
                      label="Category Title"
                      value={cat.title || ''}
                      onChange={(e) => {
                        const next = [...(strategy.categories || [])];
                        next[cIdx] = { ...cat, title: e.target.value };
                        updateSkills({ strategy: { ...strategy, categories: next } });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                </Grid>

                <Stack spacing={1.5}>
                  {(cat.items || []).map((item, iIdx) => (
                    <Card key={iIdx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                      <CardContent sx={{ p: 1.5 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="caption" fontWeight={700}>
                            {item.name || `Skill #${iIdx + 1}`}
                          </Typography>
                          <ItemActionBar
                            index={iIdx}
                            total={(cat.items || []).length}
                            onMove={(dir) => {
                              const next = [...(strategy.categories || [])];
                              next[cIdx] = { ...cat, items: moveArrayItem(cat.items || [], iIdx, dir) };
                              updateSkills({ strategy: { ...strategy, categories: next } });
                            }}
                            onDelete={() => {
                              const next = [...(strategy.categories || [])];
                              next[cIdx] = { ...cat, items: (cat.items || []).filter((_, j) => j !== iIdx) };
                              updateSkills({ strategy: { ...strategy, categories: next } });
                            }}
                          />
                        </Box>
                        <Grid container spacing={1.5}>
                          <Grid size={{ xs: 12, sm: 4 }}>
                            <TextField
                              label="Icon"
                              value={item.icon || ''}
                              onChange={(e) => {
                                const next = [...(strategy.categories || [])];
                                const items = [...(cat.items || [])];
                                items[iIdx] = { ...item, icon: e.target.value };
                                next[cIdx] = { ...cat, items };
                                updateSkills({ strategy: { ...strategy, categories: next } });
                              }}
                              size="small"
                              fullWidth
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 8 }}>
                            <TextField
                              label="Skill Name"
                              value={item.name || ''}
                              onChange={(e) => {
                                const next = [...(strategy.categories || [])];
                                const items = [...(cat.items || [])];
                                items[iIdx] = { ...item, name: e.target.value };
                                next[cIdx] = { ...cat, items };
                                updateSkills({ strategy: { ...strategy, categories: next } });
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
                                const next = [...(strategy.categories || [])];
                                const items = [...(cat.items || [])];
                                items[iIdx] = { ...item, desc: e.target.value };
                                next[cIdx] = { ...cat, items };
                                updateSkills({ strategy: { ...strategy, categories: next } });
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

                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  sx={{ mt: 1.5 }}
                  onClick={() => {
                    const next = [...(strategy.categories || [])];
                    next[cIdx] = {
                      ...cat,
                      items: [...(cat.items || []), { icon: 'fa-solid fa-check', name: 'New Skill', desc: '' }],
                    };
                    updateSkills({ strategy: { ...strategy, categories: next } });
                  }}
                >
                  Add Skill to "{cat.title}"
                </Button>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {/* Technical Tools */}
      {subTab === 1 && (
        <Stack spacing={2.5}>
          <Card variant="outlined">
            <CardContent sx={{ p: 2.5 }}>
              <TextField
                label="Tab Label"
                value={technical.title || ''}
                onChange={(e) => updateSkills({ technical: { ...technical, title: e.target.value } })}
                size="small"
                fullWidth
              />
            </CardContent>
          </Card>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" fontWeight={700}>
              Technical Tools ({(technical.tools || []).length})
            </Typography>
            <Button
              variant="contained"
              size="small"
              startIcon={<AddIcon />}
              onClick={() =>
                updateSkills({
                  technical: {
                    ...technical,
                    tools: [
                      ...(technical.tools || []),
                      {
                        icon: 'fa-solid fa-wrench',
                        name: 'New Tool',
                        category: 'Category',
                        desc: 'Tool description...',
                        badges: ['Capability'],
                      },
                    ],
                  },
                })
              }
            >
              Add Tool
            </Button>
          </Box>

          {(technical.tools || []).map((tool, idx) => (
            <Card key={idx} variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {tool.name || `Tool #${idx + 1}`}
                  </Typography>
                  <ItemActionBar
                    index={idx}
                    total={(technical.tools || []).length}
                    onMove={(dir) =>
                      updateSkills({
                        technical: {
                          ...technical,
                          tools: moveArrayItem(technical.tools || [], idx, dir),
                        },
                      })
                    }
                    onDelete={() =>
                      updateSkills({
                        technical: {
                          ...technical,
                          tools: (technical.tools || []).filter((_, i) => i !== idx),
                        },
                      })
                    }
                  />
                </Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Icon Class"
                      value={tool.icon || ''}
                      onChange={(e) => {
                        const next = [...(technical.tools || [])];
                        next[idx] = { ...tool, icon: e.target.value };
                        updateSkills({ technical: { ...technical, tools: next } });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Tool Name"
                      value={tool.name || ''}
                      onChange={(e) => {
                        const next = [...(technical.tools || [])];
                        next[idx] = { ...tool, name: e.target.value };
                        updateSkills({ technical: { ...technical, tools: next } });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <TextField
                      label="Category"
                      value={tool.category || ''}
                      onChange={(e) => {
                        const next = [...(technical.tools || [])];
                        next[idx] = { ...tool, category: e.target.value };
                        updateSkills({ technical: { ...technical, tools: next } });
                      }}
                      size="small"
                      fullWidth
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      label="Description"
                      value={tool.desc || ''}
                      onChange={(e) => {
                        const next = [...(technical.tools || [])];
                        next[idx] = { ...tool, desc: e.target.value };
                        updateSkills({ technical: { ...technical, tools: next } });
                      }}
                      size="small"
                      multiline
                      minRows={2}
                      fullWidth
                    />
                  </Grid>
                </Grid>
                <StringListEditor
                  label="Tool Badges"
                  items={tool.badges || []}
                  addLabel="Add Badge"
                  onChange={(badges) => {
                    const next = [...(technical.tools || [])];
                    next[idx] = { ...tool, badges };
                    updateSkills({ technical: { ...technical, tools: next } });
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

export default SkillsEditor;
