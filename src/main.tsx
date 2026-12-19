import '@mantine/core/styles.css';
import './styles.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createTheme, MantineProvider } from '@mantine/core';
import App from './App';

const theme = createTheme({
  primaryColor: 'pink',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  headings: { fontFamily: 'Georgia, serif', fontWeight: '400' },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MantineProvider theme={theme}>
      <App />
    </MantineProvider>
  </React.StrictMode>,
);
