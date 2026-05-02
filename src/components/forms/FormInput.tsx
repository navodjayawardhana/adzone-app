import React from 'react';
import { Controller, Control, FieldValues, Path } from 'react-hook-form';
import { Input } from '@/components/ui';
import { TextInputProps, ViewStyle } from 'react-native';

interface FormInputProps<T extends FieldValues> extends Omit<TextInputProps, 'style'> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  hint?: string;
  required?: boolean;
  containerStyle?: ViewStyle;
  inputStyle?: ViewStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function FormInput<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  required,
  containerStyle,
  inputStyle,
  leftIcon,
  rightIcon,
  ...props
}: FormInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value }, fieldState: { error } }) => (
        <Input
          label={label}
          value={value?.toString() || ''}
          onChangeText={onChange}
          onBlur={onBlur}
          error={error?.message}
          hint={hint}
          required={required}
          containerStyle={containerStyle}
          inputStyle={inputStyle}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          {...props}
        />
      )}
    />
  );
}

export default FormInput;
