import { useState, useEffect } from 'react';
import logger from '../components/Logger';

// Key for localStorage
const STORAGE_KEY = 'shortenedUrls';

// Helper to simulate geo and source data on clicks
const fakeGeoAndSource = () => {
  const locations = ['USA', 'India', 'Germany', 'France', 'Brazil', 'Australia'];
  const sources = ['Facebook', 'Twitter', 'Direct', 'Email', 'Google', 'LinkedIn'];
  return {
    location: locations[Math.floor(Math.random() * locations.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
  };
};

// Hook for storing URLs and click tracking
export default function useUrlStorage() {
  const [urls, setUrls] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(urls));
  }, [urls]);

  // Simulate click event for shortcode
  const registerClick = (shortcode) => {
    setUrls((prevUrls) => {
      const now = new Date().toISOString();
      return prevUrls.map((url) => {
        if (url.shortcode === shortcode) {
          const { location, source } = fakeGeoAndSource();
          return {
            ...url,
            clicks: [
              ...url.clicks,
              {
                timestamp: now,
                location,
                source,
              },
            ],
          };
        }
        return url;
      });
    });
    logger.info(`Click registered for shortcode: ${shortcode}`);
  };

  const addUrls = (newUrls) => {
    setUrls((prev) => [...prev, ...newUrls]);
  };

  return {
    urls,
    addUrls,
    registerClick,
  };
}
