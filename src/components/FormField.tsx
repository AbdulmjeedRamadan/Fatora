import React from 'react';
import { TextField, TextFieldProps } from '@mui/material';

interface FormFieldProps extends Omit<TextFieldProps, 'error'> {
  error?: string;
  helperText?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  error,
  helperText,
  ...props
}) => {
  return (
    <TextField
      {...props}
      error={!!error}
      helperText={error || helperText}
      fullWidth
      margin="normal"
    />
  );
};
