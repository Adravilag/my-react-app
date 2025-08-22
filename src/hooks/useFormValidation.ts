// hooks/useFormValidation.ts
import type { UseFormProps, FieldValues, Path } from 'react-hook-form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export function useFormValidation<TFieldValues extends FieldValues>(
  schema: z.ZodType<TFieldValues, any, any>,
  options?: UseFormProps<TFieldValues>
) {
  const form = useForm<TFieldValues>({
    resolver: zodResolver(schema),
    mode: 'onBlur', // puede quedarse así; en submit también valida
    ...options,
  });

  const getFieldError = (name: Path<TFieldValues>) => {
    // 👇 Pasamos form.formState para suscribirnos a cambios (isSubmitted, errors, etc.)
    return form.getFieldState(name, form.formState).error?.message;
  };

  const isFieldValid = (name: Path<TFieldValues>) => {
    const { isDirty, error } = form.getFieldState(name, form.formState); // 👈 también aquí
    return isDirty && !error;
  };

  return {
    ...form,
    getFieldError,
    isFieldValid,
  };
}
