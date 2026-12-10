import React from 'react';
import { Card, CardContent, TextField, Typography, Grid, Stack, Alert } from '@mui/material';

const ContactFooterEditor = ({ portfolio, onChange }) => {
  const contact = portfolio.contact || {};
  const footer = portfolio.footer || {};

  const updateContact = (patch) => {
    onChange({ ...portfolio, contact: { ...contact, ...patch } });
  };

  const updateFooter = (patch) => {
    onChange({ ...portfolio, footer: { ...footer, ...patch } });
  };

  return (
    <Stack spacing={3}>
      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Contact Section
          </Typography>
          <Alert severity="info" sx={{ mb: 2.5, borderRadius: 2 }}>
            Your Email, Phone, Location, and LinkedIn contact cards sync automatically from the{' '}
            <strong>Personal &amp; Hero</strong> tab.
          </Alert>
          <Stack spacing={2}>
            <TextField
              label="Contact Section Title"
              value={contact.title || "Let's Connect"}
              onChange={(e) => updateContact({ title: e.target.value })}
              size="small"
              fullWidth
            />
            <TextField
              label="Contact Subtitle"
              value={contact.subtitle || ''}
              onChange={(e) => updateContact({ subtitle: e.target.value })}
              size="small"
              multiline
              minRows={2}
              fullWidth
            />
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Footer Branding & Copy
          </Typography>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField
                label="Monogram Highlight"
                value={footer.logoHighlight || 'N'}
                onChange={(e) => updateFooter({ logoHighlight: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 3 }}>
              <TextField
                label="Monogram Rest"
                value={footer.logoRest || 'S.'}
                onChange={(e) => updateFooter({ logoRest: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Copyright Owner Name"
                value={footer.copyrightName || ''}
                onChange={(e) => updateFooter({ copyrightName: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Copyright Notice Suffix"
                value={footer.copyrightSuffix || ''}
                onChange={(e) => updateFooter({ copyrightSuffix: e.target.value })}
                size="small"
                fullWidth
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                label="Footer Tagline"
                value={footer.tagline || ''}
                onChange={(e) => updateFooter({ tagline: e.target.value })}
                size="small"
                multiline
                minRows={3}
                fullWidth
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default ContactFooterEditor;
