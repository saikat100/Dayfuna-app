import { z } from 'zod';

// Rules mirror DayfunaBackend/src/validators/auth.validator.ts. Keep them in sync.

export const PASSWORD_RULES = [
  { key: 'length', label: 'At least 8 characters', test: (v: string) => v.length >= 8 },
  { key: 'upper', label: 'One uppercase letter', test: (v: string) => /[A-Z]/.test(v) },
  { key: 'number', label: 'One number', test: (v: string) => /[0-9]/.test(v) },
] as const;

/** Live checklist for the password field. */
export function passwordChecks(value: string): Array<{ key: string; label: string; met: boolean }> {
  return PASSWORD_RULES.map(r => ({ key: r.key, label: r.label, met: r.test(value) }));
}

const email = z.string().trim().min(1, 'Enter your email address').pipe(z.email('Enter a valid email address'));

const newPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password needs one uppercase letter')
  .regex(/[0-9]/, 'Password needs one number');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({ email });
export type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

/** Optional phone: digits, spaces, dashes, brackets and a leading +, 7-20 characters. */
const phone = z
  .string()
  .trim()
  .refine(v => v === '' || (/^\+?[0-9 ()-]+$/.test(v) && v.replace(/\D/g, '').length >= 7 && v.length <= 20), {
    message: 'Enter a valid phone number, for example +8801712345678',
  });

export const registerSchema = z
  .object({
    role: z.enum(['USER', 'AGENCY']),
    name: z.string().trim().min(3, 'Name must be at least 3 characters').max(150, 'Name is too long'),
    agencyName: z.string().trim(),
    email,
    phone,
    password: newPassword,
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine(v => v, { message: 'Agree to the Terms, Privacy Policy and community rules to continue' }),
  })
  .superRefine((v, ctx) => {
    if (v.password !== v.confirmPassword) {
      ctx.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Passwords do not match' });
    }
    if (v.role === 'AGENCY' && v.agencyName.length < 2) {
      ctx.addIssue({ code: 'custom', path: ['agencyName'], message: 'Enter your host or business name' });
    }
  });
export type RegisterForm = z.infer<typeof registerSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(1, 'Paste the reset code from your email'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(v => v.password === v.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });
export type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export const editProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150, 'Name must be at most 150 characters'),
  phone: phone.refine(v => v.length <= 20, { message: 'Phone must be at most 20 characters' }),
});
export type EditProfileForm = z.infer<typeof editProfileSchema>;
