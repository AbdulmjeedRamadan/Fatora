import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
} from '@mui/material';
import { useTranslate } from '../i18n/i18n';

interface FormValues {
  [key: string]: any;
}

interface FormErrors {
  [key: string]: string;
}

interface EditDialogProps {
  open: boolean;
  title: string;
  initialValues: FormValues;
  onClose: () => void;
  onSave: (values: FormValues) => void;
  validate?: (values: FormValues) => FormErrors | null;
  children: React.ReactNode;
}

// Renders a dialog form with validation and save/cancel actions.
export const EditDialog: React.FC<EditDialogProps> = (props) => {
  const open = props.open;
  const title = props.title;
  const initialValues = props.initialValues;
  const onClose = props.onClose;
  const onSave = props.onSave;
  const validate = props.validate;
  const children = props.children;
  const translate = useTranslate();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (open) {
      setValues(initialValues);
      setErrors({});
    }
  }, [open, initialValues]);

  // Validates form data and saves it on success.
  const handleSave = () => {
    if (validate) {
      const validationErrors = validate(values);
      if (validationErrors) {
        setErrors(validationErrors);
        return;
      }
    }
    setErrors({});
    onSave(values);
  };

  // Closes the dialog and resets form values.
  const handleClose = () => {
    setValues(initialValues);
    setErrors({});
    onClose();
  };

  // Updates field value and clears its error message.
  const handleFieldChange = (fieldName: string, value: string) => {
    const newValues = Object.assign({}, values);
    newValues[fieldName] = value;
    setValues(newValues);

    if (errors[fieldName]) {
      const newErrors = Object.assign({}, errors);
      newErrors[fieldName] = '';
      setErrors(newErrors);
    }
  };

  // Fills form inputs with current values and wires up change handlers.
  const renderChildren = () => {
    const childList = React.Children.toArray(children);
    const result = [];
    
    for (let childIndex = 0; childIndex < childList.length; childIndex++) {
      const child = childList[childIndex];
      
      if (React.isValidElement(child) && child.props.name) {
        const childProps = child.props as any;
        const fieldName = childProps.name;
        const fieldValue = values[fieldName];
        const fieldError = errors[fieldName];
        
        let displayValue = '';
        if (fieldValue) {
          displayValue = fieldValue;
        }
        
        const newChildProps = Object.assign({}, childProps);
        newChildProps.value = displayValue;
        newChildProps.onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
          handleFieldChange(fieldName, event.target.value);
        };
        newChildProps.error = fieldError;
        
        const newChild = React.cloneElement(child, newChildProps);
        result.push(newChild);
      } else {
        result.push(child);
      }
    }
    
    return result;
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ paddingTop: 1 }}>
          {renderChildren()}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>{translate('form.cancel')}</Button>
        <Button onClick={handleSave} variant="contained">
          {translate('form.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
