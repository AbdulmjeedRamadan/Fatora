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
import { useTranslate } from '../i18n/i18n';

// Renders the customers management page with CRUD operations.
export const Customers: React.FC = () => {
  const translate = useTranslate();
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

  // Loads customers from the store and updates the list.
  const loadCustomers = () => {
    setCustomers(listCustomers());
  };

  // Opens the dialog to add a new customer.
  const handleAdd = () => {
    setSelectedCustomer(null);
    setDialogOpen(true);
  };

  // Opens the dialog to edit the selected customer.
  const handleEdit = (customer: Customer) => {
    setSelectedCustomer(customer);
    setDialogOpen(true);
  };

  // Deletes the selected customer after confirmation.
  const handleDelete = (customer: Customer) => {
    if (window.confirm(`Are you sure you want to delete ${customer.name}?`)) {
      const success = deleteCustomer(customer.id);
      if (success) {
        loadCustomers();
        showSnackbar(translate('msg.deleted'), 'success');
      } else {
        showSnackbar(translate('msg.error'), 'error');
      }
    }
  };

  // Saves the customer data and closes the dialog on success.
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
      showSnackbar(translate('msg.saved'), 'success');
    } catch (error) {
      showSnackbar(translate('msg.error'), 'error');
    }
  };

  // Validates customer data and checks for duplicate names/emails.
  const validateCustomer = (values: Record<string, any>): Record<string, string> | null => {
    const errors: Record<string, string> = {};

    if (!values.name || !values.name.trim()) {
      errors.name = translate('validation.required');
    } else {
      const trimmedName = values.name.trim();
      let foundDuplicateName = false;
      
      for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
        const customer = customers[customerIndex];
        if (customer.name.toLowerCase().trim() === trimmedName.toLowerCase() && customer.id !== selectedCustomer?.id) {
          foundDuplicateName = true;
          break;
        }
      }
      
      if (foundDuplicateName) {
        errors.name = translate('validation.customerExists');
      }
    }

    if (!values.mobile || !values.mobile.trim()) {
      errors.mobile = translate('validation.required');
    }

    if (!values.email || !values.email.trim()) {
      errors.email = translate('validation.required');
    } else {
      const trimmedEmail = values.email.trim();
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      if (!emailRegex.test(trimmedEmail)) {
        errors.email = translate('validation.email');
      } else {
        let foundDuplicateEmail = false;
        
        for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
          const customer = customers[customerIndex];
          if (customer.email.toLowerCase().trim() === trimmedEmail.toLowerCase() && customer.id !== selectedCustomer?.id) {
            foundDuplicateEmail = true;
            break;
          }
        }
        
        if (foundDuplicateEmail) {
          errors.email = translate('validation.emailExists');
        }
      }
    }

    const hasErrors = Object.keys(errors).length > 0;
    return hasErrors ? errors : null;
  };

  // Shows success or error message in the snackbar.
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const columns = [
    { key: 'name', title: translate('labels.name') },
    { key: 'mobile', title: translate('labels.mobile') },
    { key: 'email', title: translate('labels.email') },
  ];

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={3}>
        <Typography variant="h4" component="h1">
          {translate('nav.customers')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleAdd}
        >
          {translate('actions.add')}
        </Button>
      </Box>

      {customers.length === 0 ? (
        <Box textAlign="center" paddingTop={4} paddingBottom={4}>
          <Typography variant="h6" marginBottom={2}>
            {translate('empty.noCustomers')}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAdd}
          >
            {translate('actions.addFirstCustomer')}
          </Button>
        </Box>
      ) : (
        <DataTable
          columns={columns}
          rows={customers}
          onEdit={handleEdit}
          onDelete={handleDelete}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      )}

      <EditDialog
        open={dialogOpen}
        title={selectedCustomer ? translate('actions.edit') : translate('actions.add')}
        initialValues={selectedCustomer ? selectedCustomer : { name: '', mobile: '', email: '' }}
        onClose={() => setDialogOpen(false)}
        onSave={handleSave}
        validate={validateCustomer}
      >
        <FormField
          name="name"
          label={translate('labels.name')}
          required
        />
        <FormField
          name="mobile"
          label={translate('labels.mobile')}
          required
        />
        <FormField
          name="email"
          label={translate('labels.email')}
          type="email"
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
