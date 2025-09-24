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
import { useTranslate } from '../i18n/i18n';

// Renders the invoice creation page with line items and customer selection.
export const Invoice: React.FC = () => {
  const navigate = useNavigate();
  const translate = useTranslate();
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

  // Adds a new line item to the invoice.
  const addLine = () => {
    const newLine = { itemId: '', price: 0, qty: 1, vatPercent: 15 };
    const updatedLines = lines.slice();
    updatedLines.push(newLine);
    setLines(updatedLines);
  };

  // Removes a line item from the invoice.
  const removeLine = (index: number) => {
    const updatedLines = [];
    for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
      if (lineIndex !== index) {
        updatedLines.push(lines[lineIndex]);
      }
    }
    setLines(updatedLines);
  };

  // Updates a specific field in the invoice line item.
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

  // Checks if the invoice can be saved based on required fields.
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

  // Saves the invoice and navigates to print page on success.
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

  // Shows success or error message in the snackbar.
  const showSnackbar = (message: string, severity: 'success' | 'error') => {
    setSnackbar({ open: true, message, severity });
  };

  // Computes invoice totals from all line items.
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

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      <Typography variant="h4" component="h1" marginBottom={2}>
        {translate('nav.invoice')}
      </Typography>

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Typography variant="h6" marginBottom={2}>
          Invoice Details
        </Typography>
        
        <Box display="flex" gap={2} marginBottom={2}>
          <TextField
            label={translate('labels.date')}
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            InputLabelProps={{ shrink: true }}
            sx={{ minWidth: 150 }}
          />
          
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>{translate('labels.customer')}</InputLabel>
            <Select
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
        
        <TextField
          label={translate('labels.remarks')}
          value={remarks}
          onChange={(event) => setRemarks(event.target.value)}
          fullWidth
          multiline
          rows={2}
        />
      </Paper>

      <Paper sx={{ padding: 3, marginBottom: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" marginBottom={2}>
          <Typography variant="h6">
            Line Items
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={addLine}
          >
            {translate('invoice.addLine')}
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
                          inputProps={{ step: 0.01 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.qty}
                          onChange={(event) => updateLine(index, 'qty', parseInt(event.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 1, step: 1 }}
                        />
                      </TableCell>
                      <TableCell>
                        <TextField
                          type="number"
                          value={line.vatPercent}
                          onChange={(event) => updateLine(index, 'vatPercent', parseFloat(event.target.value) || 0)}
                          size="small"
                          inputProps={{ min: 0, max: 100, step: 0.01 }}
                        />
                      </TableCell>
                      <TableCell>
{lineTotals.grand.toFixed(2)} ريال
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
            <Box display="flex" justifyContent="space-between" marginBottom={1}>
              <Typography>{translate('labels.subtotal')}:</Typography>
              <Typography>{totals.subtotal.toFixed(2)} ريال</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" marginBottom={1}>
              <Typography>{translate('labels.totalVat')}:</Typography>
              <Typography>{totals.totalVat.toFixed(2)} ريال</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" borderTop={1} pt={1}>
              <Typography variant="h6">{translate('labels.grandTotal')}:</Typography>
              <Typography variant="h6">{totals.grandTotal.toFixed(2)} ريال</Typography>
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
