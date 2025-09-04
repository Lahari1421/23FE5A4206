import React from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Collapse,
  IconButton,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import useUrlStorage from '../hooks/useUrlStorage';

function Row({ row }) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton
            aria-label='expand row'
            size='small'
            onClick={() => setOpen(!open)}
          >
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>
          <a href={'#' + row.shortcode} target='_blank' rel='noopener noreferrer'>
            {window.location.origin}/#{row.shortcode}
          </a>
        </TableCell>
        <TableCell>{new Date(row.createdAt).toLocaleString()}</TableCell>
        <TableCell>{new Date(row.expiresAt).toLocaleString()}</TableCell>
        <TableCell>{row.clicks.length}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={5} sx={{ p: 0, borderBottom: 'none' }}>
          <Collapse in={open} timeout='auto' unmountOnExit>
            <Box margin={1}>
              <Typography variant='subtitle1' gutterBottom component='div'>
                Click Details
              </Typography>
              {row.clicks.length === 0 ? (
                <Typography>No clicks recorded.</Typography>
              ) : (
                <Table size='small' aria-label='click details'>
                  <TableHead>
                    <TableRow>
                      <TableCell>Timestamp</TableCell>
                      <TableCell>Source</TableCell>
                      <TableCell>Location</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {row.clicks.map((click, idx) => (
                      <TableRow key={idx}>
                        <TableCell>{new Date(click.timestamp).toLocaleString()}</TableCell>
                        <TableCell>{click.source}</TableCell>
                        <TableCell>{click.location}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

function StatisticsPage() {
  const { urls } = useUrlStorage();

  if (urls.length === 0) {
    return <Typography>No shortened URLs yet.</Typography>;
  }

  return (
    <Box>
      <Typography variant='h5' mb={2}>
        URL Shortener Statistics
      </Typography>
      <TableContainer component={Paper}>
        <Table aria-label='statistics table'>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>Short URL</TableCell>
              <TableCell>Created At</TableCell>
              <TableCell>Expires At</TableCell>
              <TableCell>Total Clicks</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {urls.map((url) => (
              <Row key={url.shortcode} row={url} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default StatisticsPage;
