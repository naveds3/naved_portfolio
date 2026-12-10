import React from 'react';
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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MediaField from '../components/MediaField';
import { ItemActionBar, moveArrayItem } from '../components/ListControls';

const EducationEditor = ({ portfolio, onChange }) => {
  const section = portfolio.educationSection || {};
  const education = portfolio.education || [];
  const certifications = portfolio.certifications || [];

  const updateSection = (patch) => {
    onChange({ ...portfolio, educationSection: { ...section, ...patch } });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Section Headings
          </Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Main Heading"
                value={section.title || 'Education & Credentials'}
                onChange={(e) => updateSection({ title: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Certifications Heading"
                value={section.certsTitle || 'Professional Certifications'}
                onChange={(e) => updateSection({ certsTitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Certifications Subtitle"
                value={section.certsSubtitle || ''}
                onChange={(e) => updateSection({ certsSubtitle: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Academic Education */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={700}>
          Academic Education ({education.length})
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() =>
            onChange({
              ...portfolio,
              education: [
                ...education,
                {
                  icon: 'fa-solid fa-graduation-cap',
                  school: 'University Name',
                  degree: 'Degree Name',
                  desc: 'Program details...',
                  date: '2010 – 2014',
                  featured: false,
                },
              ],
            })
          }
        >
          Add Degree
        </Button>
      </Box>

      {education.map((item, idx) => (
        <Card key={idx} variant="outlined">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {item.school || `Education #${idx + 1}`}
              </Typography>
              <ItemActionBar
                index={idx}
                total={education.length}
                onMove={(dir) => onChange({ ...portfolio, education: moveArrayItem(education, idx, dir) })}
                onDelete={() =>
                  onChange({ ...portfolio, education: education.filter((_, i) => i !== idx) })
                }
              />
            </Box>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Icon Class"
                  value={item.icon || ''}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx] = { ...item, icon: e.target.value };
                    onChange({ ...portfolio, education: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="School / University"
                  value={item.school || ''}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx] = { ...item, school: e.target.value };
                    onChange({ ...portfolio, education: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Date Range"
                  value={item.date || ''}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx] = { ...item, date: e.target.value };
                    onChange({ ...portfolio, education: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  label="Degree"
                  value={item.degree || ''}
                  onChange={(e) => {
                    const next = [...education];
                    next[idx] = { ...item, degree: e.target.value };
                    onChange({ ...portfolio, education: next });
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
                    const next = [...education];
                    next[idx] = { ...item, desc: e.target.value };
                    onChange({ ...portfolio, education: next });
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
                      checked={!!item.featured}
                      onChange={(e) => {
                        const next = [...education];
                        next[idx] = { ...item, featured: e.target.checked };
                        onChange({ ...portfolio, education: next });
                      }}
                    />
                  }
                  label="Featured Degree Highlight"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}

      {/* Certifications */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pt: 1 }}>
        <Typography variant="h6" fontWeight={700}>
          Professional Certifications ({certifications.length})
        </Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() =>
            onChange({
              ...portfolio,
              certifications: [
                ...certifications,
                {
                  id: `cert-${Date.now()}`,
                  title: 'New Certification',
                  org: 'Issuing Organization',
                  orgIcon: 'fa-solid fa-certificate',
                  logo: '',
                  file: '',
                },
              ],
            })
          }
        >
          Add Certification
        </Button>
      </Box>

      {certifications.map((cert, idx) => (
        <Card key={cert.id || idx} variant="outlined">
          <CardContent sx={{ p: 2.5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
              <Typography variant="subtitle1" fontWeight={700}>
                {cert.title || `Certification #${idx + 1}`}
              </Typography>
              <ItemActionBar
                index={idx}
                total={certifications.length}
                onMove={(dir) =>
                  onChange({ ...portfolio, certifications: moveArrayItem(certifications, idx, dir) })
                }
                onDelete={() =>
                  onChange({
                    ...portfolio,
                    certifications: certifications.filter((_, i) => i !== idx),
                  })
                }
              />
            </Box>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid size={{ xs: 12, sm: 5 }}>
                <TextField
                  label="Certificate Title"
                  value={cert.title || ''}
                  onChange={(e) => {
                    const next = [...certifications];
                    next[idx] = { ...cert, title: e.target.value };
                    onChange({ ...portfolio, certifications: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4 }}>
                <TextField
                  label="Issuing Organization"
                  value={cert.org || ''}
                  onChange={(e) => {
                    const next = [...certifications];
                    next[idx] = { ...cert, org: e.target.value };
                    onChange({ ...portfolio, certifications: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 3 }}>
                <TextField
                  label="Org Icon Class"
                  value={cert.orgIcon || ''}
                  onChange={(e) => {
                    const next = [...certifications];
                    next[idx] = { ...cert, orgIcon: e.target.value };
                    onChange({ ...portfolio, certifications: next });
                  }}
                  size="small"
                  fullWidth
                />
              </Grid>
            </Grid>
            <Stack spacing={2}>
              <MediaField
                label="Organization Badge Logo"
                value={cert.logo || ''}
                onChange={(url) => {
                  const next = [...certifications];
                  next[idx] = { ...cert, logo: url };
                  onChange({ ...portfolio, certifications: next });
                }}
              />
              <MediaField
                label="Certificate Full Preview Image"
                value={cert.file || ''}
                prefix="assets/certifications/"
                onChange={(url) => {
                  const next = [...certifications];
                  next[idx] = { ...cert, file: url };
                  onChange({ ...portfolio, certifications: next });
                }}
              />
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
};

export default EducationEditor;
