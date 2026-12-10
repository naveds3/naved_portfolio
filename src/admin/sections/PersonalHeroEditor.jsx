import React from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Typography,
  Button,
  Grid,
  Divider,
  Stack,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MediaField from '../components/MediaField';
import { ItemActionBar, StringListEditor, moveArrayItem } from '../components/ListControls';

const PersonalHeroEditor = ({ portfolio, onChange }) => {
  const personal = portfolio.personal || {};

  const updatePersonal = (patch) => {
    onChange({
      ...portfolio,
      personal: { ...personal, ...patch },
    });
  };

  const badges = personal.badges || [];
  const stats = personal.stats || [];

  return (
    <Stack spacing={3}>
      {/* Identity & Contact */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Identity & Hero Header
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
            Controls the Hero section, navigation avatar, contact cards, and resume download.
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Intro Tagline"
                value={personal.intro || ''}
                onChange={(e) => updatePersonal({ intro: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Full Name"
                value={personal.name || ''}
                onChange={(e) => updatePersonal({ name: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Role / Title (use | for gold separator)"
                value={personal.title || ''}
                onChange={(e) => updatePersonal({ title: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Location"
                value={personal.location || ''}
                onChange={(e) => updatePersonal({ location: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Email Address"
                value={personal.email || ''}
                onChange={(e) => updatePersonal({ email: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="Phone Number"
                value={personal.phone || ''}
                onChange={(e) => updatePersonal({ phone: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="LinkedIn Display Handle"
                value={personal.linkedin || ''}
                onChange={(e) => updatePersonal({ linkedin: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                label="LinkedIn Profile URL"
                value={personal.linkedinUrl || ''}
                onChange={(e) => updatePersonal({ linkedinUrl: e.target.value })}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Hero Bio (use new lines for paragraph breaks)"
                value={personal.bio || ''}
                onChange={(e) => updatePersonal({ bio: e.target.value })}
                fullWidth
                multiline
                minRows={4}
                size="small"
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Profile Image & Resume */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Profile Photo & Resume PDF
          </Typography>
          <Stack spacing={2.5} sx={{ mt: 2 }}>
            <MediaField
              label="Profile Portrait Image"
              value={personal.avatar || ''}
              onChange={(url) => updatePersonal({ avatar: url })}
              accept="image/*"
              helperText="Upload a PNG/JPG/WebP or enter an asset path / URL."
            />
            <Divider />
            <MediaField
              label="Resume PDF File"
              value={personal.cvUrl || ''}
              onChange={(url, item) =>
                updatePersonal({
                  cvUrl: url,
                  ...(item?.filename ? { cvFilename: item.filename } : {}),
                })
              }
              accept="application/pdf"
              isPdf
              helperText="Upload a new PDF resume — clicking 'Download Resume' on the site will download this file."
            />
            <TextField
              label="Resume Download Filename"
              value={personal.cvFilename || ''}
              onChange={(e) => updatePersonal({ cvFilename: e.target.value })}
              size="small"
              fullWidth
            />
          </Stack>
        </CardContent>
      </Card>

      {/* Hero Badges */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>
              Hero Badges
            </Typography>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                updatePersonal({
                  badges: [...badges, { icon: 'fa-solid fa-star', text: 'New Badge' }],
                })
              }
            >
              Add Badge
            </Button>
          </Box>
          <Stack spacing={1.5}>
            {badges.map((badge, idx) => (
              <Stack key={idx} direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
                <TextField
                  label="FontAwesome Icon Class"
                  value={badge.icon || ''}
                  onChange={(e) => {
                    const next = [...badges];
                    next[idx] = { ...badge, icon: e.target.value };
                    updatePersonal({ badges: next });
                  }}
                  size="small"
                  sx={{ width: { xs: '100%', sm: 240 } }}
                />
                <TextField
                  label="Badge Text"
                  value={badge.text || ''}
                  onChange={(e) => {
                    const next = [...badges];
                    next[idx] = { ...badge, text: e.target.value };
                    updatePersonal({ badges: next });
                  }}
                  size="small"
                  fullWidth
                />
                <ItemActionBar
                  index={idx}
                  total={badges.length}
                  onMove={(dir) => updatePersonal({ badges: moveArrayItem(badges, idx, dir) })}
                  onDelete={() => updatePersonal({ badges: badges.filter((_, i) => i !== idx) })}
                />
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Interactive Hero Stats */}
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" fontWeight={700}>
                Hero Stats & Hover Dropdowns
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Edit the metric numbers, labels, and expandable pill items shown below the Hero CTA buttons.
              </Typography>
            </Box>
            <Button
              size="small"
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() =>
                updatePersonal({
                  stats: [
                    ...stats,
                    { id: `stat-${Date.now()}`, value: '5+', label: 'New Stat', details: ['Item 1'] },
                  ],
                })
              }
            >
              Add Stat
            </Button>
          </Box>

          <Stack spacing={2.5}>
            {stats.map((stat, idx) => (
              <Card key={stat.id || idx} variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <Typography variant="subtitle2" fontWeight={700}>
                      Stat #{idx + 1} ({stat.label || 'Untitled'})
                    </Typography>
                    <ItemActionBar
                      index={idx}
                      total={stats.length}
                      onMove={(dir) => updatePersonal({ stats: moveArrayItem(stats, idx, dir) })}
                      onDelete={() => updatePersonal({ stats: stats.filter((_, i) => i !== idx) })}
                    />
                  </Box>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <TextField
                        label="Value (e.g. 10+)"
                        value={stat.value || ''}
                        onChange={(e) => {
                          const next = [...stats];
                          next[idx] = { ...stat, value: e.target.value };
                          updatePersonal({ stats: next });
                        }}
                        size="small"
                        fullWidth
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 8 }}>
                      <TextField
                        label="Label (e.g. Years Exp)"
                        value={stat.label || ''}
                        onChange={(e) => {
                          const next = [...stats];
                          next[idx] = { ...stat, label: e.target.value };
                          updatePersonal({ stats: next });
                        }}
                        size="small"
                        fullWidth
                      />
                    </Grid>
                  </Grid>
                  <StringListEditor
                    label="Dropdown Pill Items"
                    items={stat.details || []}
                    addLabel="Add Pill"
                    onChange={(nextDetails) => {
                      const next = [...stats];
                      next[idx] = { ...stat, details: nextDetails };
                      updatePersonal({ stats: next });
                    }}
                  />
                </CardContent>
              </Card>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default PersonalHeroEditor;
