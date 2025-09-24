import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import Navbar from './components/Navbar';
import { Home } from './pages/Home';
import { Countries } from './pages/Countries';
import { Customers } from './pages/Customers';
import { Invoice } from './pages/Invoice';
import { PrintA4 } from './pages/PrintA4';
import { useLang, dir } from './i18n/i18n';

// Root app component: theme setup and routing between pages
function App() {
  const lang = useLang();
  
  // Build MUI theme and set direction (RTL/LTR) based on language
  const createThemeConfig = () => {
    const directionValue = dir();
    return createTheme({
      palette: {
        primary: { main: '#1976d2' },
        secondary: { main: '#dc004e' },
      },
      direction: directionValue,
    });
  };

  const theme = createThemeConfig();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir();
  }, [lang]);

  // Define application routes
  const renderRoutes = () => {
    return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/countries" element={<Countries />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/print-a4/:id" element={<PrintA4 />} />
      </Routes>
    );
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <Box component="main" sx={{ flexGrow: 1 }}>
            {renderRoutes()}
          </Box>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
