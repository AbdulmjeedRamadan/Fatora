import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Box, IconButton } from '@mui/material';
import { Language } from '@mui/icons-material';
import { useTranslate, useLang, setLang, dir } from '../i18n/i18n';

interface NavItem {
  key: string;
  path: string;
  label: string;
}

// Top navigation bar with routing and language toggle
const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const lang = useLang();
  const translate = useTranslate();

  // Toggle language between Arabic and English
  const toggleLanguage = () => {
    if (lang === 'en') {
      setLang('ar');
    } else {
      setLang('en');
    }
  };

  // Build navigation items for the header
  const createNavItems = () => {
    const items: NavItem[] = [];
    items.push({ key: 'home', path: '/', label: translate('nav.home') });
    items.push({ key: 'countries', path: '/countries', label: translate('nav.countries') });
    items.push({ key: 'customers', path: '/customers', label: translate('nav.customers') });
    items.push({ key: 'invoice', path: '/invoice', label: translate('nav.invoice') });
    return items;
  };

  const navItems = createNavItems();
  const currentDirection = dir();
  const isRTL = currentDirection === 'rtl';

  // Render nav buttons and highlight the active one
  const renderNavButtons = () => {
    const buttons = [];
    for (let itemIndex = 0; itemIndex < navItems.length; itemIndex++) {
      const item = navItems[itemIndex];
      const isActive = location.pathname === item.path;
      let backgroundColor = 'transparent';
      
      if (isActive) {
        backgroundColor = 'rgba(255,255,255,0.1)';
      }

      buttons.push(
        <Button
          key={item.key}
          color="inherit"
          onClick={() => navigate(item.path)}
          sx={{
            backgroundColor: backgroundColor,
          }}
        >
          {item.label}
        </Button>
      );
    }
    return buttons;
  };

  // Tooltip text for the language toggle button
  const getLanguageButtonTitle = () => {
    if (lang === 'en') {
      return 'Switch to Arabic';
    } else {
      return 'Switch to English';
    }
  };

  // Short text shown inside the language button
  const getLanguageText = () => {
    if (lang === 'en') {
      return 'AR';
    } else {
      return 'EN';
    }
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar sx={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        alignItems: 'center',
        direction: isRTL ? 'rtl' : 'ltr'
      }}>
        <Typography
          variant="h6"
          sx={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          {translate('app.title')}
        </Typography>

        <Box sx={{ 
          display: 'flex', 
          gap: 1, 
          alignItems: 'center',
          direction: 'ltr'
        }}>
          {renderNavButtons()}

          <IconButton 
            color="inherit" 
            onClick={toggleLanguage} 
            title={getLanguageButtonTitle()}
          >
            <Language />
            <Typography variant="caption" sx={{ marginLeft: 0.5 }}>
              {getLanguageText()}
            </Typography>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
