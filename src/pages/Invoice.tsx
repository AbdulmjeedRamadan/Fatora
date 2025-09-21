import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Snackbar,
  Alert,
  IconButton,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { Customer, Item, InvoiceLine } from '../types/models';
import { listCustomers, listItems, createInvoice, computeLine } from '../services/store';
import { t } from '../i18n/i18n';

export const Invoice: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [remarks, setRemarks] = useState('');
  const [lines, setLines] = useState<InvoiceLine[]>([]);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  useEffect(() => {
    setCustomers(listCustomers());
    setItems(listItems());
  }, []);

  const addLine = () => {
    setLines([...lines, { itemId: '', price: 0, qty: 1, vatPercent: 15 }]);
  };

  const removeLine = (index: number) => {
    setLines(lines.filter((_, i) => i !== index));
  };

  const updateLine = (index: number, field: keyof InvoiceLine, value: any) => {
    const newLines = [...lines];
    newLines[index] = { ...newLines[index], [field]: value };
    
    // Auto-fill price when item is selected
    if (field === 'itemId' && value) {
      const item = items.find(i => i.id === value);
      if (item) {
        newLines[index].price = item.price;
      }
    }
    
    setLines(newLines);
  };

  const canSave = () => {
    return selectedCustomer && lines.length > 0 && lines.every(line => line.itemId && line.qty > 0);
  };

  const handleSave = () => {
    if (!canSave()) {
      showSnackbar(t('validation.noItems'), 'error');
      return;
    }

    try {
      const invoice = createInvoice({
        date,
        customerId: selectedCustomer,
        remarks,
        lines,
      });

      showSnackbar(t('msg.saved'), 'success');
      navigate(`/print-a4/${invoice.id}`);
    } catch (error) {
      showSnackbar(t('msg.error'), 'error');
    }
  };

  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  const getTotals = () => {
    if (lines.length === 0) return { subtotal: 0, totalVat: 0, grandTotal: 0 };
    
    let subtotal = 0;
    let totalVat = 0;
    
    lines.forEach(line => {
      if (line.itemId && line.qty > 0) {
        const totals = computeLine(line);
        subtotal += totals.line;
        totalVat += totals.vat;
      }
    });
    
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      totalVat: Math.round(totalVat * 100) / 100,
      grandTotal: Math.round((subtotal + totalVat) * 100) / 100,
    };
  };

  const totals = getTotals();

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        {t('nav.invoice')}
      </Typography>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Invoice Details
        </Typography>
        
        <Box display="flex" gap={2} mb={2}>
          <TextField
            label={t('labels.date')}
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 150 }}
          />
          
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>{t('labels.customer')}</InputLabel>
            <Select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              label={t('labels.customer')}
            >
              {customers.map((customer) => (
                <MenuItem key={customer.id} value={customer.id}>
                  {customer.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
        
        <TextField
          label={t('labels.remarks')}
          value={remarks}
          onChange={(e) => setRemarks(e.target.value)}
          fullWidth
          multiline
          rows={2}
        />
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">
            Line Items
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={addLine}
          >
            {t('invoice.addLine')}
          </Button>
        </Box>

        {lines.length === 0 ? (
          <Typography color="text.secondary" textAlign="center" py={4}>
            {t('validation.noItems')}
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{t('labels.item')}</TableCell>
                  <TableCell>{t('labels.price')}</TableCell>
                  <TableCell>{t('labels.qty')}</TableCell>
                  <TableCell>{t('labels.vat')}</TableCell>
                  <TableCell>Line Total</TableCell>
                  <TableCell width={50}></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lines.map((line, index) => {
                  const lineTotals = line.itemId && line.qty > 0 ? computeLine(line) : { line: 0, vat: 0, grand: 0 };
                  
                  return (
                    <TableRow key={index}>
                      <TableCell>
                        <FormControl fullWidth size="small">
                          <Select
                            value={line.itemId}
                            onChange={(e) => updateLine(index, 'itemId', e.target.value)}
                          >
                            {items.map((item) => (
                              <MenuItem key={item.id} value={item.id}>
                                {item.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.price}
                          onChange={(e) => updateLine(index, 'price', parseFloat(e.target.value) || 0)}
                          size="small"
                          inputProps={{ step: 0.01 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.qty}
                          onChange={(e) => updateLine(index, 'qty', parseFloat(e.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 0, step: 0.01 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.vatPercent}
                          onChange={(e) => updateLine(index, 'vatPercent', parseFloat(e.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 0, max: 100, step: 0.01 }}
                        />
                      </TableCell>
                      <TableCell>
                        ${lineTotals.grand.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => removeLine(index)}
                          color="error"
                        >
                          <Delete />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Paper>

      <Paper sx={{ p: 3, mb: 3 }}>
        <Box display="flex" justifyContent="flex-end">
          <Box sx={{ minWidth: 200 }}>
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography>{t('labels.subtotal')}:</Typography>
              <Typography>${totals.subtotal.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography>{t('labels.totalVat')}:</Typography>
              <Typography>${totals.totalVat.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" borderTop={1} pt={1}>
              <Typography variant="h6">{t('labels.grandTotal')}:</Typography>
              <Typography variant="h6">${totals.grandTotal.toFixed(2)}</Typography>
            </Box>
          </Box>
        </Box>
      </Paper>

      <Box display="flex" justifyContent="flex-end">
        <Button
          variant="contained"
          size="large"
          onClick={handleSave}
          disabled={!canSave()}
        >
          {t('invoice.saveInvoice')}
        </Button>
      </Box>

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
