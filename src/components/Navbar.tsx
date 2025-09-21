import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
} from '@mui/material';
import { Language } from '@mui/icons-material';
import { t, getLang, setLang } from '../i18n/i18n';
import { Lang } from '../types/models';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentLang = getLang();

  const handleLanguageToggle = () => {
    const newLang: Lang = currentLang === 'en' ? 'ar' : 'en';
    setLang(newLang);
  };

  const navItems = [
    { key: 'home', path: '/', label: t('nav.home') },
    { key: 'countries', path: '/countries', label: t('nav.countries') },
    { key: 'customers', path: '/customers', label: t('nav.customers') },
    { key: 'invoice', path: '/invoice', label: t('nav.invoice') },
  ];

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          {t('app.title')}
        </Typography>
        
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {navItems.map((item) => (
            <Button
              key={item.key}
              color="inherit"
              onClick={() => navigate(item.path)}
              sx={{
                backgroundColor: location.pathname === item.path ? 'rgba(255,255,255,0.1)' : 'transparent',
              }}
            >
              {item.label}
            </Button>
          ))}
          
          <IconButton
            color="inherit"
            onClick={handleLanguageToggle}
            title={`Switch to ${currentLang === 'en' ? 'Arabic' : 'English'}`}
          >
            <Language />
            <Typography variant="caption" sx={{ ml: 0.5 }}>
              {currentLang === 'en' ? 'AR' : 'EN'}
            </Typography>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};
