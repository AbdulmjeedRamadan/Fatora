import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Snackbar,
  Alert,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { DataTable } from '../components/DataTable';
import { EditDialog } from '../components/EditDialog';
import { FormField } from '../components/FormField';
import { Country } from '../types/models';
import { listCountries, createCountry, updateCountry, deleteCountry } from '../services/store';
import { t } from '../i18n/i18n';

export const Countries: React.FC = () => {
  const [countries, setCountries] = useState<Country[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = () => {
    setCountries(listCountries());
  };

  const handleAdd = () => {
    setSelectedCountry(null);
    setDialogOpen(true);
  };

  const handleEdit = (country: Country) => {
    setSelectedCountry(country);
    setDialogOpen(true);
  };

  const handleDelete = (country: Country) => {
    if (window.confirm(`Are you sure you want to delete ${country.name}?`)) {
      const success = deleteCountry(country.id);
      if (success) {
        loadCountries();
        showSnackbar(t('msg.deleted'), 'success');
      } else {
        showSnackbar(t('msg.error'), 'error');
      }
    }
  };

  const handleSave = (values: Record<string, any>) => {
    const errors = validateCountry(values);
    if (errors) return;

    try {
      if (selectedCountry) {
        updateCountry(selectedCountry.id, values);
      } else {
        createCountry(values as { code: string; name: string });
      }
      loadCountries();
      setDialogOpen(false);
      showSnackbar(t('msg.saved'), 'success');
    } catch (error) {
      showSnackbar(t('msg.error'), 'error');
    }
  };

  const validateCountry = (values: Record<string, any>): Record<string, string> | null => {
    const errors: Record<string, string> = {};

    if (!values.code?.trim()) {
      errors.code = t('validation.required');
    } else {
      // Check for duplicate code
      const existing = countries.find(c => c.code === values.code && c.id !== selectedCountry?.id);
      if (existing) {
        errors.code = 'Code already exists';
      }
    }

    if (!values.name?.trim()) {
      errors.name = t('validation.required');
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const columns = [
    { key: 'code', title: t('labels.code') },
    { key: 'name', title: t('labels.name') },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('nav.countries')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAdd}
        >
          {t('actions.add')}
        </Button>
      </Box>

      <DataTable
        columns={columns}
        rows={countries}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <EditDialog
        open={dialogOpen}
        title={selectedCountry ? t('actions.edit') : t('actions.add')}
        initialValues={selectedCountry || { code: '', name: '' }}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        validate={validateCountry}
      >
        <FormField
          name="code"
          label={t('labels.code')}
          required
        />
        <FormField
          name="name"
          label={t('labels.name')}
          required
        />
      </EditDialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};
