import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#ff69b4',
    },
    secondary: {
      main: '#ff1744',
    },
    background: {
      default: '#1a0a2e',
    },
  },
  typography: {
    fontFamily: "'Segoe UI', 'Roboto', 'Arial', sans-serif",
  },
});

export default theme;
