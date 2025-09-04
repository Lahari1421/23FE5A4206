import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Grid,
  Paper,
  Alert,
} from '@mui/material';
import logger from './Logger';
import { validateUrl, generateShortcode, isAlphanumeric } from '../utils/utils';
import useUrlStorage from '../hooks/useUrlStorage';

const MAX_URLS = 5;
const DEFAULT_VALIDITY_MINUTES = 30;

function URLShortenerPage() {
  const [inputs, setInputs] = useState(() =>
    Array.from({ length: MAX_URLS }).map(() => ({
      originalUrl: '',
      expiryMinutes: '',
      customShortcode: '',
      error: null,
      result: null,
    }))
  );

  const { urls, addUrls } = useUrlStorage();

  const handleChange = (index, field, value) => {
    const newInputs = [...inputs];
    newInputs[index][field] = value;
    newInputs[index].error = null;
    newInputs[index].result = null;
    setInputs(newInputs);
  };

  const validateInputs = () => {
    const newInputs = [...inputs];
    let hasError = false;

    // Gather existing shortcodes for uniqueness check
    const existingShortcodes = new Set(urls.map((u) => u.shortcode));

    for (let i = 0; i < newInputs.length; i++) {
      const { originalUrl, expiryMinutes, customShortcode } = newInputs[i];

      if (!originalUrl.trim()) continue; // skip empty rows

      // URL validation
      if (!validateUrl(originalUrl.trim())) {
        newInputs[i].error = 'Invalid URL format.';
        hasError = true;
        continue;
      }

      // Expiry validation (if given)
      if (expiryMinutes) {
        const intVal = parseInt(expiryMinutes, 10);
        if (isNaN(intVal) || intVal <= 0) {
          newInputs[i].error = 'Expiry must be a positive integer.';
          hasError = true;
          continue;
        }
      }

      // Custom shortcode validation
      if (customShortcode) {
        if (!isAlphanumeric(customShortcode)) {
          newInputs[i].error = 'Custom shortcode must be alphanumeric only.';
          hasError = true;
          continue;
        }
        if (existingShortcodes.has(customShortcode)) {
          newInputs[i].error = 'Custom shortcode already taken.';
          hasError = true;
          continue;
        }
      }
    }

    setInputs(newInputs);
    return !hasError;
  };

  const createShortUrls = () => {
    if (!validateInputs()) {
      logger.warn('Validation failed on URL input.');
      return;
    }

    const newUrls = [];
    const existingShortcodes = new Set(urls.map((u) => u.shortcode));

    inputs.forEach(({ originalUrl, expiryMinutes, customShortcode }, idx) => {
      if (!originalUrl.trim()) return;

      let shortcode = customShortcode.trim();

      if (!shortcode) {
        do {
          shortcode = generateShortcode(6);
        } while (existingShortcodes.has(shortcode));
      }

      const now = new Date();
      const expiry = expiryMinutes
        ? new Date(now.getTime() + parseInt(expiryMinutes, 10) * 60000)
        : new Date(now.getTime() + DEFAULT_VALIDITY_MINUTES * 60000);

      const urlObj = {
        originalUrl: originalUrl.trim(),
        shortcode,
        createdAt: now.toISOString(),
        expiresAt: expiry.toISOString(),
        clicks: [],
      };

      newUrls.push(urlObj);
      existingShortcodes.add(shortcode);

      // Update inputs with result
      inputs[idx].result = urlObj;
      inputs[idx].error = null;
    });

    if (newUrls.length === 0) {
      logger.warn('No URLs entered to shorten.');
      return;
    }

    addUrls(newUrls);
    setInputs([...inputs]);
    logger.info('URLs shortened', { count: newUrls.length });
  };

  return (
    <Box>
      <Typography variant='h5' mb={2}>
        Shorten up to 5 URLs concurrently
      </Typography>
      <Grid container spacing={2}>
        {inputs.map((input, index) => (
          <Grid item xs={12} key={index}>
            <Paper sx={{ p: 2 }}>
              <Typography variant='subtitle1' mb={1}>
                URL #{index + 1}
              </Typography>
              <TextField
                label='Original URL'
                fullWidth
                margin='normal'
                value={input.originalUrl}
                onChange={(e) => handleChange(index, 'originalUrl', e.target.value)}
                error={!!input.error}
              />
              <TextField
                label={`Expiry (minutes, default ${DEFAULT_VALIDITY_MINUTES})`}
                fullWidth
                margin='normal'
                value={input.expiryMinutes}
                onChange={(e) => handleChange(index, 'expiryMinutes', e.target.value)}
                error={!!input.error}
                type='number'
                inputProps={{ min: 1 }}
              />
              <TextField
                label='Custom Shortcode (optional)'
                fullWidth
                margin='normal'
                value={input.customShortcode}
                onChange={(e) => handleChange(index, 'customShortcode', e.target.value)}
                error={!!input.error}
              />
              {input.error && (
                <Alert severity='error' sx={{ mt: 1 }}>
                  {input.error}
                </Alert>
              )}
              {input.result && (
                <Alert severity='success' sx={{ mt: 1, wordBreak: 'break-word' }}>
                  Short URL:{' '}
                  <a href={'#' + input.result.shortcode} target='_blank' rel='noopener noreferrer'>
                    {window.location.origin}/#{input.result.shortcode}
                  </a>
                  <br />
                  Expires at: {new Date(input.result.expiresAt).toLocaleString()}
                </Alert>
              )}
            </Paper>
          </Grid>
        ))}
      </Grid>
      <Box mt={3}>
        <Button variant='contained' onClick={createShortUrls}>
          Shorten URLs
        </Button>
      </Box>
    </Box>
  );
}

export default URLShortenerPage;
