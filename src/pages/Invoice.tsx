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
import { useTranslate, useLang } from '../i18n/i18n';

// Invoice creation page: pick a customer, add lines, and compute totals
export const Invoice: React.FC = () => {
  const navigate = useNavigate();
  const translate = useTranslate();
  const currentLang = useLang();
  const isRTL = currentLang === 'ar';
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

  // Add a new invoice line
  const addLine = () => {
    const newLine = { itemId: '', price: 0, qty: 1, vatPercent: 15 };
    const updatedLines = lines.slice();
    updatedLines.push(newLine);
    setLines(updatedLines);
  };

  // Remove a line by its index
  const removeLine = (index: number) => {
    const updatedLines = [];
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      if (lineIndex !== index) {
        updatedLines.push(lines[lineIndex]);
      }
    }
    setLines(updatedLines);
  };

  // Update a line field (item/price/qty/vat)
  const updateLine = (index: number, field: string, value: any) => {
    const newLines = lines.slice();
    const currentLine = newLines[index];
    const updatedLine = Object.assign({}, currentLine);
    if (field === 'itemId') {
      updatedLine.itemId = value;
    } else if (field === 'price') {
      updatedLine.price = value;
    } else if (field === 'qty') {
      updatedLine.qty = value;
    } else if (field === 'vatPercent') {
      updatedLine.vatPercent = value;
    }
    newLines[index] = updatedLine;
    
    if (field === 'itemId' && value) {
      let foundItem = null;
      for (let itemIndex = 0; itemIndex < items.length; itemIndex++) {
        if (items[itemIndex].id === value) {
          foundItem = items[itemIndex];
          break;
        }
      }
      
      if (foundItem) {
        newLines[index].price = foundItem.price;
        if (foundItem.defaultVatPercent !== undefined) {
          newLines[index].vatPercent = foundItem.defaultVatPercent;
        }
      }
    }
    
    setLines(newLines);
  };

  // Validate minimal conditions to enable save
  const canSave = () => {
    if (!selectedCustomer) {
      return false;
    }
    
    if (lines.length === 0) {
      return false;
    }
    
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex];
      if (!line.itemId || line.qty <= 0 || line.vatPercent < 0 || line.vatPercent > 100) {
        return false;
      }
    }
    
    return true;
  };

  // Save invoice and navigate to print page on success
  const handleSave = () => {
    if (!selectedCustomer) {
      showSnackbar(translate('validation.selectCustomer'), 'error');
      return;
    }
    if (lines.length === 0) {
      showSnackbar(translate('validation.noItems'), 'error');
      return;
    }
    if (lines.some(line => !line.itemId)) {
      showSnackbar(translate('validation.selectItems'), 'error');
      return;
    }
    if (lines.some(line => line.qty <= 0)) {
      showSnackbar(translate('validation.qtyPositive'), 'error');
      return;
    }
    if (lines.some(line => line.vatPercent < 0 || line.vatPercent > 100)) {
      showSnackbar(translate('validation.vatRange'), 'error');
      return;
    }

    try {
      const invoice = createInvoice({
        date,
        customerId: selectedCustomer,
        remarks,
        lines,
      });

      showSnackbar(translate('msg.saved'), 'success');
      navigate(`/print-a4/${invoice.id}`);
    } catch (error) {
      showSnackbar(translate('msg.error'), 'error');
    }
  };

  // Show a small toast (success/error)
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  // Compute invoice totals (subtotal, vat, grand)
  const getTotals = () => {
    if (lines.length === 0) {
      return { subtotal: 0, totalVat: 0, grandTotal: 0 };
    }
    
    let subtotal = 0;
    let totalVat = 0;
    
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      const line = lines[lineIndex];
      if (line.itemId && line.qty > 0) {
        const totals = computeLine(line);
        subtotal += totals.line;
        totalVat += totals.vat;
      }
    }
    
    const roundedSubtotal = Math.round(subtotal * 100) / 100;
    const roundedTotalVat = Math.round(totalVat * 100) / 100;
    const grandTotal = roundedSubtotal + roundedTotalVat;
    
    return {
      subtotal: roundedSubtotal,
      totalVat: roundedTotalVat,
      grandTotal: grandTotal,
    };
  };

  const totals = getTotals();

  // Formats money based on current language with proper suffix
  // Format number and append currency per language
  const formatMoney = (value: number): string => {
    const locale = isRTL ? 'ar-SA' : 'en-SA';
    const formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const suffix = isRTL ? translate('currency.word') : translate('currency.code');
    return `${formatter.format(value)} ${suffix}`;
  };

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      <Typography variant="h4" component="h1" marginBottom={2}>
        {translate('nav.invoice')}
      </Typography>

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Typography variant="h6" marginBottom={2}>
          {translate('invoice.details')}
        </Typography>

        <Box display="grid" gridTemplateColumns="repeat(12, 1fr)" gap={2} marginBottom={2}>
          {/* Customer right in AR, left in EN */}
          <Box gridColumn={{ xs: 'span 12', md: 'span 6' }} sx={(theme) => ({ order: theme.direction === 'rtl' ? 1 : 2 })}>
            <FormControl fullWidth>
              <InputLabel id="customer-label">{translate('labels.customer')}</InputLabel>
              <Select
                labelId="customer-label"
                id="customer-select"
                value={selectedCustomer}
                onChange={(event) => setSelectedCustomer(event.target.value)}
                label={translate('labels.customer')}
              >
                {customers.map((customer) => (
                  <MenuItem key={customer.id} value={customer.id}>
                    {customer.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
          {/* Date left in AR, right in EN */}
          <Box gridColumn={{ xs: 'span 12', md: 'span 6' }} sx={(theme) => ({ order: theme.direction === 'rtl' ? 2 : 1 })}>
            <Box dir={isRTL ? 'rtl' : 'ltr'}>
              <TextField
                fullWidth
                label={translate('labels.date')}
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                inputProps={{ style: { textAlign: isRTL ? 'right' : 'left' } }}
              />
            </Box>
          </Box>
        </Box>

        <Box dir={isRTL ? 'rtl' : 'ltr'}>
          <TextField
            label={translate('labels.remarks')}
            value={remarks}
            onChange={(event) => setRemarks(event.target.value)}
            fullWidth
            multiline
            rows={3}
            InputLabelProps={{ shrink: true }}
            inputProps={{ style: { textAlign: isRTL ? 'right' : 'left' } }}
          />
        </Box>
      </Paper>

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={2}>
          <Typography variant="h6">
            {translate('invoice.lineItems')}
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={addLine}
          >
            {translate('invoice.addProduct')}
          </Button>
        </Box>

        {lines.length === 0 ? (
          <Typography color="text.secondary" textAlign="center" paddingTop={4} paddingBottom={4}>
            {translate('validation.noItems')}
          </Typography>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>{translate('labels.item')}</TableCell>
                  <TableCell>{translate('labels.price')}</TableCell>
                  <TableCell>{translate('labels.qty')}</TableCell>
                  <TableCell>{translate('labels.vat')}</TableCell>
                  <TableCell>{translate('invoice.total')}</TableCell>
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
                            onChange={(event) => updateLine(index, 'itemId', event.target.value)}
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
                          onChange={(event) => updateLine(index, 'price', parseFloat(event.target.value) || 0)}
                          size="small"
                          inputProps={{ step: 0.01, style: { textAlign: isRTL ? 'right' : 'left' } }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.qty}
                          onChange={(event) => updateLine(index, 'qty', parseInt(event.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 1, step: 1, style: { textAlign: isRTL ? 'right' : 'left' } }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.vatPercent}
                          onChange={(event) => updateLine(index, 'vatPercent', parseFloat(event.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 0, max: 100, step: 0.01, style: { textAlign: isRTL ? 'right' : 'left' } }}
                        />
                      </TableCell>
                      <TableCell>
                        {formatMoney(lineTotals.grand)}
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

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Box display="flex" justifyContent="flex-end">
          <Box sx={{ minWidth: 200 }}>
            <Box display="flex" justifyContent={isRTL ? 'space-between' : 'space-between'} marginBottom={1} sx={{ direction: isRTL ? 'rtl' : 'ltr' }}>
              <Typography>{translate('invoice.subtotal')}:</Typography>
              <Typography>{formatMoney(totals.subtotal)}</Typography>
            </Box>
            <Box display="flex" justifyContent={isRTL ? 'space-between' : 'space-between'} marginBottom={1} sx={{ direction: isRTL ? 'rtl' : 'ltr' }}>
              <Typography>{translate('invoice.totalVat')}:</Typography>
              <Typography>{formatMoney(totals.totalVat)}</Typography>
            </Box>
            <Box display="flex" justifyContent={isRTL ? 'space-between' : 'space-between'} borderTop={1} pt={1} sx={{ direction: isRTL ? 'rtl' : 'ltr' }}>
              <Typography variant="h6">{translate('invoice.grandTotal')}:</Typography>
              <Typography variant="h6">{formatMoney(totals.grandTotal)}</Typography>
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
          {translate('invoice.saveInvoice')}
        </Button>
      </Box>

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
