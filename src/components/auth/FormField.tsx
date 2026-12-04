import React from 'react';
import { Controller, type Control, type FieldValues, type Path } from 'react-hook-form';
import { Input, type InputProps, type TextInputHandle } from '../ui';

type Props<T extends FieldValues> = Omit<InputProps, 'value' | 'onChangeText' | 'onBlur' | 'error'> & {
  control: Control<T>;
  name: Path<T>;
  /** Ref for the focus chain (next field). */
  inputRef?: React.Ref<TextInputHandle>;
  /** Called after the user edits, e.g. to clear a form-level server error. */
  onChangeValue?: () => void;
};

/** React Hook Form `Controller` + the shared `Input`: value, blur, and error wiring in one place. */
export function FormField<T extends FieldValues>({ control, name, inputRef, onChangeValue, ...input }: Props<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Input
          {...input}
          ref={inputRef}
          value={field.value as string}
          onChangeText={t => {
            field.onChange(t);
            onChangeValue?.();
          }}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
