import React, { ReactNode } from 'react';
import { FormProvider, UseFormReturn, FieldValues } from 'react-hook-form';

interface FormProps<TFieldValues extends FieldValues> {
  methods: UseFormReturn<TFieldValues>;
  children: ReactNode;
}

export function Form<TFieldValues extends FieldValues>({ methods, children }: FormProps<TFieldValues>) {
  return <FormProvider {...methods}>{children}</FormProvider>;
}
