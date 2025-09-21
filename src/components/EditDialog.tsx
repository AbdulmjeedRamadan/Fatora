import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
} from '@mui/material';
import { t } from '../i18n/i18n';

interface EditDialogProps {
  open: boolean;
  title: string;
  initialValues: Record<string, any>;
  onClose: () => void;
  onSave: (values: Record<string, any>) => void;
  validate?: (values: Record<string, any>) => Record<string, string> | null;
  children: React.ReactNode;
}

export const EditDialog: React.FC<EditDialogProps> = ({
  open,
  title,
  initialValues,
  onClose,
  onSave,
  validate,
  children,
}) => {
  const [values, setValues] = useState<Record<string, any>>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setValues(initialValues);
      setErrors({});
    }
  }, [open, initialValues]);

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

  const handleClose = () => {
    setValues(initialValues);
    setErrors({});
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child) && child.props.name) {
              const childProps = child.props as any;
              return React.cloneElement(child, {
                ...childProps,
                value: values[childProps.name] || '',
                onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
                  setValues(prev => ({
                    ...prev,
                    [childProps.name]: e.target.value,
                  }));
                  // Clear error when user starts typing
                  if (errors[childProps.name]) {
                    setErrors(prev => ({
                      ...prev,
                      [childProps.name]: '',
                    }));
                  }
                },
                error: errors[childProps.name],
              });
            }
            return child;
          })}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>{t('form.cancel')}</Button>
        <Button onClick={handleSave} variant="contained">
          {t('form.save')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
