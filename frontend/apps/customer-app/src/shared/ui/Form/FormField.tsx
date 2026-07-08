import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useFormContext, Controller, RegisterOptions } from 'react-hook-form';
import { Text } from '../Text';
import { theme } from '../../../core/theme';

interface FormFieldProps {
  name: string;
  rules?: RegisterOptions;
  children: (props: {
    value: any;
    onChange: (value: any) => void;
    onBlur: () => void;
    error?: string;
  }) => React.ReactElement;
  containerStyle?: any;
  /** Suppress the built-in error text when the caller renders its own. */
  hideError?: boolean;
}

export function FormField({ name, rules, children, containerStyle, hideError }: FormFieldProps) {
  const { control } = useFormContext();

  return (
    <Controller
      control={control}
      name={name}
      rules={rules}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <View style={[styles.container, containerStyle]}>
          {children({
            value,
            onChange,
            onBlur,
            error: error?.message,
          })}
          {!hideError && error?.message ? (
            <Text variant="caption" color="error" style={styles.errorText}>
              {error.message}
            </Text>
          ) : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing.m,
  },
  errorText: {
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
});
