import React from 'react';
import { TextField } from '@mui/material';

interface FormFieldProps {
  error?: string;
  helperText?: string;
  name?: string;
  label?: string;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
}

// Renders a text input field with error messages and helper text.
export const FormField: React.FC<FormFieldProps> = (props) => {
  const hasError = props.error ? true : false;
  let displayText = '';
  
  if (props.error) {
    displayText = props.error;
  } else if (props.helperText) {
    displayText = props.helperText;
  }

  return (
    <TextField
      name={props.name}
      label={props.label}
      value={props.value}
      onChange={props.onChange}
      type={props.type}
      placeholder={props.placeholder}
      required={props.required}
      disabled={props.disabled}
      multiline={props.multiline}
      rows={props.rows}
      error={hasError}
      helperText={displayText}
      fullWidth
      margin="normal"
    />
  );
};
