import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Grid,
} from '@mui/material';
import { t } from '../i18n/i18n';

export const Home: React.FC = () => {
  const navigate = useNavigate();

  const quickActions = [
    { title: t('nav.countries'), description: 'Manage countries', path: '/countries' },
    { title: t('nav.customers'), description: 'Manage customers', path: '/customers' },
    { title: t('nav.invoice'), description: 'Create invoice', path: '/invoice' },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" component="h1" gutterBottom>
          {t('home.welcome')}
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          {t('home.description')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {quickActions.map((action) => (
          <Grid item xs={12} md={4} key={action.path}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h5" component="h2" gutterBottom>
                  {action.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {action.description}
                </Typography>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  variant="contained"
                  onClick={() => navigate(action.path)}
                  fullWidth
                >
                  {t('actions.add')}
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};
