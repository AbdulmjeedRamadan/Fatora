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
import { t } from '../i18n/i18n';

export const PrintA4: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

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
    const customerData = customers.find(c => c.id === invoiceData.customerId);
    setCustomer(customerData || null);
    
    setItems(listItems());
    setLoading(false);
  }, [id, navigate]);

  const handlePrint = () => {
    window.print();
  };

  const handleBack = () => {
    navigate('/invoice');
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography>Loading...</Typography>
      </Container>
    );
  }

  if (!invoice || !customer) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">Invoice not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Print controls - hidden when printing */}
      <Box sx={{ mb: 3, '@media print': { display: 'none' } }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={handleBack}
          sx={{ mr: 2 }}
        >
          Back to Invoice
        </Button>
        <Button
          variant="contained"
          startIcon={<Print />}
          onClick={handlePrint}
        >
          {t('actions.print')}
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
        <Box sx={{ mb: 4, textAlign: 'center' }}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('app.title')}
          </Typography>
          <Typography variant="h5" component="h2">
            {t('nav.invoice')}
          </Typography>
        </Box>

        {/* Invoice details */}
        <Box display="flex" justifyContent="space-between" mb={4}>
          <Box>
            <Typography variant="h6" gutterBottom>
              {t('labels.invoiceNo')}: {invoice.invoiceNo}
            </Typography>
            <Typography>
              {t('labels.date')}: {new Date(invoice.date).toLocaleDateString()}
            </Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="h6" gutterBottom>
              {t('labels.customer')}
            </Typography>
            <Typography>{customer.name}</Typography>
            <Typography>{customer.mobile}</Typography>
            <Typography>{customer.email}</Typography>
          </Box>
        </Box>

        {/* Line items table */}
        <TableContainer sx={{ mb: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('labels.item')}</TableCell>
                <TableCell align="right">{t('labels.price')}</TableCell>
                <TableCell align="right">{t('labels.qty')}</TableCell>
                <TableCell align="right">{t('labels.vat')}</TableCell>
                <TableCell align="right">Line Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.lines.map((line, index) => {
                const item = items.find(i => i.id === line.itemId);
                const lineTotals = computeLine(line);
                
                return (
                  <TableRow key={index}>
                    <TableCell>{item?.name || 'Unknown Item'}</TableCell>
                    <TableCell align="right">${line.price.toFixed(2)}</TableCell>
                    <TableCell align="right">{line.qty}</TableCell>
                    <TableCell align="right">{line.vatPercent}%</TableCell>
                    <TableCell align="right">${lineTotals.grand.toFixed(2)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Totals */}
        <Box display="flex" justifyContent="flex-end" mb={3}>
          <Box sx={{ minWidth: 200 }}>
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography>{t('labels.subtotal')}:</Typography>
              <Typography>${invoice.subtotal.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" mb={1}>
              <Typography>{t('labels.totalVat')}:</Typography>
              <Typography>${invoice.totalVat.toFixed(2)}</Typography>
            </Box>
            <Box display="flex" justifyContent="space-between" borderTop={1} pt={1}>
              <Typography variant="h6">{t('labels.grandTotal')}:</Typography>
              <Typography variant="h6">${invoice.grandTotal.toFixed(2)}</Typography>
            </Box>
          </Box>
        </Box>

        {/* Remarks */}
        {invoice.remarks && (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              {t('labels.remarks')}
            </Typography>
            <Typography>{invoice.remarks}</Typography>
          </Box>
        )}
      </Paper>
    </Container>
  );
};
