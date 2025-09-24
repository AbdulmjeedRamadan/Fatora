import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  IconButton,
  Box,
  Typography,
  InputAdornment,
} from '@mui/material';
import { Edit, Delete, Search } from '@mui/icons-material';
import { useTranslate } from '../i18n/i18n';

interface Column { 
  key: string;
  title: string;
  render?: (row: any) => React.ReactNode;
}

interface DataTableProps {
  columns: Column[];
  rows: any[];
  onEdit: (row: any) => void;
  onDelete: (row: any) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

// Displays a table containing data with options to search, edit, and remove entries.
export const DataTable: React.FC<DataTableProps> = (props) => {
  const columns = props.columns;
  const rows = props.rows;
  const onEdit = props.onEdit;
  const onDelete = props.onDelete;
  const searchQuery = props.searchQuery;
  const onSearchChange = props.onSearchChange;
  const translate = useTranslate();

  // Filters the rows of the table according to the search query.
  const filterRows = () => {
    if (!searchQuery) {
      return rows;
    }
       
     const filtered = [];
    for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
      const row = rows[rowIndex];
      let found = false;
      for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
        const column = columns[columnIndex];
        const value = row[column.key];
        if (value) {
          const valueStr = value.toString().toLowerCase();
          const queryLower = searchQuery.toLowerCase();
          if (valueStr.includes(queryLower)) {
            found = true;
            break;
          }
        }
      }
            if (found) {
              filtered.push(row);
      }
    }

    return filtered;
  };

  const filteredRows = filterRows();

  // Constructs the rows of the table based on the filtered data.

  const renderTableRows = () => {
    if (filteredRows.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={columns.length + 2} align="center">
            <Typography variant="body2" color="text.secondary">
              {translate('msg.noData')}
            </Typography>
          </TableCell>
        </TableRow>
      );
    }
    const tableRows = [];
    for (let rowIndex = 0; rowIndex < filteredRows.length; rowIndex++) {
      const row = filteredRows[rowIndex];
      const rowKey = row.id || rowIndex;
            
      const cells = [];
      for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
        const column = columns[columnIndex];
        const cellContent = column.render ? column.render(row) : row[column.key];
        cells.push(
          <TableCell key={column.key}>
            {cellContent}
          </TableCell>
        );
      }

      tableRows.push(
        <TableRow key={rowKey}>
          {cells}
          <TableCell align="center">
            <IconButton
              size="small"
              onClick={() => onEdit(row)}
              color="primary"
            >
              <Edit />
            </IconButton>
          </TableCell>
          <TableCell align="center">
            <IconButton
              size="small"
              onClick={() => onDelete(row)}
              color="error"
            >
              <Delete />
            </IconButton>
          </TableCell>
        </TableRow>
      );
    }
        return tableRows;
  }; 

 // Constructs the table headers with action buttons.
  const renderTableHeaders = () => {
    const headers = [];
    for (let columnIndex = 0; columnIndex < columns.length; columnIndex++) {
      const column = columns[columnIndex];
      headers.push(
        <TableCell key={column.key}>{column.title}</TableCell>
      );
    }
    headers.push(
      <TableCell align="center" key="edit">{translate('actions.edit')}</TableCell>
    );
    headers.push(
      <TableCell align="center" key="delete">{translate('actions.delete')}</TableCell>
    );
    return headers;
  };
  return (
    <Box>
      <TextField
        fullWidth
        placeholder={translate('msg.searchPlaceholder')}
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
        sx={{ marginBottom: 2 }}
      />
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {renderTableHeaders()}
            </TableRow>
          </TableHead>
          <TableBody>
            {renderTableRows()}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};
