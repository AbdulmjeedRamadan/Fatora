import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
} from '@mui/material';
import { Print, ArrowBack } from '@mui/icons-material';
import { Invoice, Customer, Item } from '../types/models';
import { getInvoiceById, listCustomers, listItems, computeLine } from '../services/store';
import { useTranslate } from '../i18n/i18n';

// Printable A4 view showing invoice details
export const PrintA4: React.FC = () => {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const navigate = useNavigate();
  const translate = useTranslate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  // Load invoice and related data then prepare the view
  useEffect(() => {
    if (!id) {
      navigate('/invoice');
      return;
    }

    const invoiceData = getInvoiceById(id);
    if (!invoiceData) {
      navigate('/invoice');
      return;
    }

    setInvoice(invoiceData);
    
    const customers = listCustomers();
    let foundCustomer = null;
    for (let customerIndex = 0; customerIndex < customers.length; customerIndex++) {
      if (customers[customerIndex].id === invoiceData.customerId) {
        foundCustomer = customers[customerIndex];
        break;
      }
    }
    setCustomer(foundCustomer);
    
    setItems(listItems());
    setLoading(false);
  }, [id, navigate]);

  // Trigger browser print dialog
  const handlePrint = () => {
    window.print();
  };

  // Navigate back to invoice page
  const handleBack = () => {
    navigate('/invoice');
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!invoice || !customer) {
    return (
      <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
        <Alert severity="error">Invoice not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ paddingTop: 4, paddingBottom: 4 }}>
      {/* Print controls - hidden when printing */}
      <Box sx={{ marginBottom: 3, '@media print': { display: 'none' } }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={handleBack}
          sx={{ marginRight: 2 }}
        >
          {translate('actions.back')}
        </Button>
        <Button
          variant="contained"
          startIcon={<Print />}
          onClick={handlePrint}
        >
          {translate('actions.print')}
        </Button>
      </Box>

      {/* Invoice content */}
      <Paper 
        sx={{ 
          p: 4, 
          '@media print': { 
            boxShadow: 'none',
            p: 2,
            fontSize: '12px',
            lineHeight: 1.4,
          } 
        }}
      >
        {/* Header */}
        <Box sx={{ marginBottom: 4, textAlign: 'center' }}>
          <Typography variant="h4" component="h1" marginBottom={2}>
            {translate('app.title')}
          </Typography>
          <Typography variant="h5" component="h2">
            {translate('nav.invoice')}
          </Typography>
        </Box>

        {/* Invoice details */}
        <Box display="flex" justifyContent="space-between" marginBottom={4}>
          <Box>
            <Typography variant="h6" marginBottom={2}>
              {translate('labels.invoiceNo')}: {invoice.invoiceNo}
            </Typography>
            <Typography>
              {translate('labels.date')}: {new Date(invoice.date).toLocaleDateString()}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h6" marginBottom={2}>
              {translate('labels.customer')}
            </Typography>
            <Typography>{customer.name}</Typography>
            <Typography>{customer.mobile}</Typography>
            <Typography>{customer.email}</Typography>
          </Box>
        </Box>

        {/* Line items table */}
        <TableContainer sx={{ marginBottom: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{translate('labels.item')}</TableCell>
                <TableCell align="right">{translate('labels.price')}</TableCell>
                <TableCell align="right">{translate('labels.qty')}</TableCell>
                <TableCell align="right">{translate('labels.vat')}</TableCell>
                <TableCell align="right">Line Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.lines.map((line, index) => {
                const item = items.find(item => item.id === line.itemId);
                const lineTotals = computeLine(line);
                
                return (
                  <TableRow key={index}>
                    <TableCell>{item ? item.name : 'منتج غير معروف'}</TableCell>
                    <TableCell align="right">{line.price.toFixed(2)} ريال</TableCell>
                    <TableCell align="right">{line.qty}</TableCell>
                    <TableCell align="right">{line.vatPercent}%</TableCell>
                    <TableCell align="right">{lineTotals.grand.toFixed(2)} ريال</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Totals */}
        <Box display="flex" justifyContent="flex-end" marginBottom={3}>
          <Box sx={{ minWidth: 200 }}>
            <Box display="flex" justifyContent="space-between" marginBottom={1}>
              <Typography>{translate('labels.subtotal')}:</Typography>
              <Typography>{invoice.subtotal.toFixed(2)} ريال</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" marginBottom={1}>
              <Typography>{translate('labels.totalVat')}:</Typography>
              <Typography>{invoice.totalVat.toFixed(2)} ريال</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" borderTop={1} pt={1}>
              <Typography variant="h6">{translate('labels.grandTotal')}:</Typography>
              <Typography variant="h6">{invoice.grandTotal.toFixed(2)} ريال</Typography>
            </Box>
          </Box>
        </Box>

        {/* Remarks */}
        {invoice.remarks && (
          <Box sx={{ marginTop: 3 }}>
            <Typography variant="h6" marginBottom={2}>
              {translate('labels.remarks')}
            </Typography>
            <Typography>{invoice.remarks}</Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
};
