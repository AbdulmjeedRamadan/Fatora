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
import { useTranslate } from '../i18n/i18n';

// Renders the countries management page with CRUD operations.
export const Countries: React.FC = () => {
  const translate = useTranslate();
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

  // Loads countries from the store and updates the list.
  const loadCountries = () => {
    setCountries(listCountries());
  };

  // Opens the dialog to add a new country.
  const handleAdd = () => {
    setSelectedCountry(null);
    setDialogOpen(true);
  };

  // Opens the dialog to edit the selected country.
  const handleEdit = (country: Country) => {
    setSelectedCountry(country);
    setDialogOpen(true);
  };

  // Deletes the selected country after confirmation.
  const handleDelete = (country: Country) => {
    if (window.confirm(`Are you sure you want to delete ${country.name}?`)) {
      const success = deleteCountry(country.id);
      if (success) {
        loadCountries();
        showSnackbar(translate('msg.deleted'), 'success');
      } else {
        showSnackbar(translate('msg.error'), 'error');
      }
    }
  };

  // Saves the country data and closes the dialog on success.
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
      showSnackbar(translate('msg.saved'), 'success');
    } catch (error) {
      showSnackbar(translate('msg.error'), 'error');
    }
  };

  // Validates country data and checks for duplicate codes.
  const validateCountry = (values: Record<string, any>): Record<string, string> | null => {
    const errors: Record<string, string> = {};

    if (!values.code || !values.code.trim()) {
      errors.code = translate('validation.required');
    } else {
      const trimmedCode = values.code.trim();
      let foundDuplicate = false;
      
      for (let countryIndex = 0; countryIndex < countries.length; countryIndex++) {
        const country = countries[countryIndex];
        if (country.code.toLowerCase() === trimmedCode.toLowerCase() && country.id !== selectedCountry?.id) {
          foundDuplicate = true;
          break;
        }
      }
      
      if (foundDuplicate) {
        errors.code = translate('validation.codeExists');
      }
    }

    if (!values.name || !values.name.trim()) {
      errors.name = translate('validation.required');
    }

    const hasErrors = Object.keys(errors).length > 0;
    return hasErrors ? errors : null;
  };

  // Shows success or error message in the snackbar.
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const columns = [
    { key: 'code', title: translate('labels.code') },
    { key: 'name', title: translate('labels.name') },
  ];

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={3}>
        <Typography variant="h4" component="h1">
          {translate('nav.countries')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAdd}
        >
          {translate('actions.add')}
        </Button>
      </Box>

      {countries.length === 0 ? (
        <Box textAlign="center" paddingTop={4} paddingBottom={4}>
          <Typography variant="h6" marginBottom={2}>
            {translate('empty.noCountries')}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAdd}
          >
            {translate('actions.addFirstCountry')}
          </Button>
        </Box>
      ) : (
        <DataTable
          columns={columns}
          rows={countries}
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      <EditDialog
        open={dialogOpen}
        title={selectedCountry ? translate('actions.edit') : translate('actions.add')}
        initialValues={selectedCountry ? selectedCountry : { code: '', name: '' }}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        validate={validateCountry}
      >
        <FormField
          name="code"
          label={translate('labels.code')}
          required
        />
        <FormField
          name="name"
          label={translate('labels.name')}
          required
        />
      </EditDialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar(previousState => ({ ...previousState, open: false }))}
      >
        <Alert severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};
