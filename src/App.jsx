import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container } from '@mui/material';

import URLShortenerPage from './components/URLShortenerPage';
import StatisticsPage from './components/StatisticsPage';
import useUrlStorage from './hooks/useUrlStorage';

function InnerApp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { registerClick, urls } = useUrlStorage();

  useEffect(() => {
    // Check if URL has hash (shortcode)
    const hash = location.hash.slice(1);
    if (hash) {
      const urlEntry = urls.find((u) => u.shortcode === hash);
      if (urlEntry) {
        const now = new Date();
        const expired = new Date(urlEntry.expiresAt) < now;
        if (expired) {
          alert('This short URL has expired.');
        } else {
          registerClick(hash);
          window.open(urlEntry.originalUrl, '_blank');
        }
      } else {
        alert('Short URL not found.');
      }
      // Remove hash from URL
      navigate(location.pathname, { replace: true });
    }
  }, [location.hash, urls, registerClick, navigate]);

  return (
    <>
      <AppBar position='static' sx={{ mb: 3 }}>
        <Toolbar>
          <Typography variant='h6' sx={{ flexGrow: 1 }}>
            URL Shortener
          </Typography>
          <Button color='inherit' component={Link} to='/shorten'>
            Shorten URLs
          </Button>
          <Button color='inherit' component={Link} to='/stats'>
            Statistics
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth='md'>
        <Routes>
          <Route path='/' element={<Navigate to='/shorten' replace />} />
          <Route path='/shorten' element={<URLShortenerPage />} />
          <Route path='/stats' element={<StatisticsPage />} />
          <Route path='*' element={<Typography>404 Not Found</Typography>} />
        </Routes>
      </Container>
    </>
  );
}

function App() {
  return (
    <Router>
      <InnerApp />
    </Router>
  );
}

export default App;
