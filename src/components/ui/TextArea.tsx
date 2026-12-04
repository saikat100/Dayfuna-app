import React, { forwardRef } from 'react';
import { Input, type InputProps, type TextInputHandle } from './Input';

export interface TextAreaProps extends Omit<InputProps, 'multilineHeight' | 'multiline' | 'password'> {
  /** Minimum height in points. Default 112 (about four lines). */
  minHeight?: number;
}

/** Multi-line `Input` (notes, review comment, house rules). */
export const TextArea = forwardRef<TextInputHandle, TextAreaProps>(function TextAreaField({ minHeight = 112, ...rest }, ref) {
  return <Input ref={ref} multiline multilineHeight={minHeight} autoCapitalize="sentences" {...rest} />;
});
