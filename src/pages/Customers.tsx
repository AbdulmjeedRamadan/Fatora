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
import { Customer } from '../types/models';
import { listCustomers, createCustomer, updateCustomer, deleteCustomer } from '../services/store';
import { t } from '../i18n/i18n';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = () => {
    setCustomers(listCustomers());
  };

  const handleAdd = () => {
    setSelectedCustomer(null);
    setDialogOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };

  const handleDelete = (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      const success = deleteCustomer(customer.id);
      if (success) {
        loadCustomers();
        showSnackbar(t('msg.deleted'), 'success');
      } else {
        showSnackbar(t('msg.error'), 'error');
      }
    }
  };

  const handleSave = (values: Record<string, any>) => {
    const errors = validateCustomer(values);
    if (errors) return;

    try {
      if (selectedCustomer) {
        updateCustomer(selectedCustomer.id, values);
      } else {
        createCustomer(values as { name: string; mobile: string; email: string });
      }
      loadCustomers();
      setDialogOpen(false);
      showSnackbar(t('msg.saved'), 'success');
    } catch (error) {
      showSnackbar(t('msg.error'), 'error');
    }
  };

  const validateCustomer = (values: Record<string, any>): Record<string, string> | null => {
    const errors: Record<string, string> = {};

    if (!values.name?.trim()) {
      errors.name = t('validation.required');
    }

    if (!values.mobile?.trim()) {
      errors.mobile = t('validation.required');
    }

    if (!values.email?.trim()) {
      errors.email = t('validation.required');
    } else {
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(values.email)) {
        errors.email = t('validation.email');
      }
    }

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const columns = [
    { key: 'name', title: t('labels.name') },
    { key: 'mobile', title: t('labels.mobile') },
    { key: 'email', title: t('labels.email') },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          {t('nav.customers')}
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
        rows={customers}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <EditDialog
        open={dialogOpen}
        title={selectedCustomer ? t('actions.edit') : t('actions.add')}
        initialValues={selectedCustomer || { name: '', mobile: '', email: '' }}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        validate={validateCustomer}
      >
        <FormField
          name="name"
          label={t('labels.name')}
          required
        />
        <FormField
          name="mobile"
          label={t('labels.mobile')}
          required
        />
        <FormField
          name="email"
          label={t('labels.email')}
          type="email"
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
