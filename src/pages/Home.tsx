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
import { useTranslate } from '../i18n/i18n';

interface QuickAction {
  title: string;
  path: string;
}

// Renders the home page with quick action cards.
export const Home: React.FC = () => {
  const navigate = useNavigate();
  const translate = useTranslate();

  // Creates the list of available quick actions.
  const createQuickActions = (): QuickAction[] => {
    const actions: QuickAction[] = [];
    actions.push({ title: translate('nav.countries'), path: '/countries' });
    actions.push({ title: translate('nav.customers'), path: '/customers' });
    actions.push({ title: translate('nav.invoice'), path: '/invoice' });
    return actions;
  };

  const quickActions = createQuickActions();

  // Renders quick action cards in a grid layout.
  const renderActionCards = () => {
    const cards = [];
    for (let actionIndex = 0; actionIndex < quickActions.length; actionIndex++) {
      const action = quickActions[actionIndex];
      cards.push(
        <Grid item xs={12} md={4} key={action.path}>
          <Card>
            <CardContent>
              <Typography variant="h5" component="h2">
                {action.title}
              </Typography>
            </CardContent>
            <CardActions>
              <Button
                variant="contained"
                onClick={() => navigate(action.path)}
                fullWidth
              >
                {translate('actions.add')}
              </Button>
            </CardActions>
          </Card>
        </Grid>
      );
    }
    return cards;
  };

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      <Box 
        textAlign="center" 
        marginBottom={4} 
        sx={{ 
          direction: 'ltr',
          '& *': { 
            textAlign: 'center !important',
            direction: 'ltr'
          }
        }}
      >
        <Typography variant="h3" sx={{ textAlign: 'center' }}>
          {translate('home.welcome')}
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ textAlign: 'center' }}>
          {translate('home.description')}
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {renderActionCards()}
      </Grid>
    </Container>
  );
};
