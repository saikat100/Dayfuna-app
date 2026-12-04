import { ApiError } from '../../../api/errors';
import { RATE_LIMIT_MESSAGE, mapAuthError } from '../authErrors';
import { forgotPasswordSchema, loginSchema, passwordChecks, registerSchema, resetPasswordSchema } from '../schemas';

const base = {
  role: 'USER' as const,
  name: 'Tariq Biswas',
  agencyName: '',
  email: 'tariq@example.com',
  phone: '',
  password: 'Demo@12345',
  confirmPassword: 'Demo@12345',
  acceptTerms: true,
};

const messages = (r: { success: boolean; error?: { issues: Array<{ path: PropertyKey[]; message: string }> } }) =>
  Object.fromEntries((r.error?.issues ?? []).map(i => [String(i.path[0]), i.message]));

describe('auth schemas', () => {
  it('login trims the email and requires both fields', () => {
    expect(loginSchema.safeParse({ email: ' a@b.co ', password: 'x' })).toMatchObject({ success: true, data: { email: 'a@b.co' } });
    expect(messages(loginSchema.safeParse({ email: '', password: '' }))).toEqual({ email: 'Enter your email address', password: 'Enter your password' });
    expect(messages(loginSchema.safeParse({ email: 'nope', password: 'x' }))).toEqual({ email: 'Enter a valid email address' });
  });

  it('forgot password needs a valid email', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'a@b.co' }).success).toBe(true);
    expect(forgotPasswordSchema.safeParse({ email: 'a@' }).success).toBe(false);
  });

  it('register mirrors the backend password and name rules', () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(messages(registerSchema.safeParse({ ...base, password: 'short1A', confirmPassword: 'short1A' })).password).toMatch(/8 characters/);
    expect(messages(registerSchema.safeParse({ ...base, password: 'lowercase1', confirmPassword: 'lowercase1' })).password).toMatch(/uppercase/);
    expect(messages(registerSchema.safeParse({ ...base, password: 'NoNumbers', confirmPassword: 'NoNumbers' })).password).toMatch(/number/);
    expect(messages(registerSchema.safeParse({ ...base, name: 'Al' })).name).toMatch(/3 characters/);
  });

  it('register needs matching passwords, accepted terms and a valid optional phone', () => {
    expect(messages(registerSchema.safeParse({ ...base, confirmPassword: 'Other@12345' })).confirmPassword).toBe('Passwords do not match');
    expect(messages(registerSchema.safeParse({ ...base, acceptTerms: false })).acceptTerms).toMatch(/Terms/);
    expect(registerSchema.safeParse({ ...base, phone: '+8801712345678' }).success).toBe(true);
    expect(messages(registerSchema.safeParse({ ...base, phone: 'abc' })).phone).toMatch(/valid phone/);
  });

  it('a host must give a business name', () => {
    expect(messages(registerSchema.safeParse({ ...base, role: 'AGENCY' })).agencyName).toMatch(/business name/);
    expect(registerSchema.safeParse({ ...base, role: 'AGENCY', agencyName: 'Farhana Stays' }).success).toBe(true);
  });

  it('reset password needs a code and a rule-abiding matching password', () => {
    expect(resetPasswordSchema.safeParse({ token: 'abc', password: 'Demo@12345', confirmPassword: 'Demo@12345' }).success).toBe(true);
    expect(messages(resetPasswordSchema.safeParse({ token: '', password: 'Demo@12345', confirmPassword: 'Demo@12345' })).token).toMatch(/reset code/);
    expect(messages(resetPasswordSchema.safeParse({ token: 'abc', password: 'Demo@12345', confirmPassword: 'x' })).confirmPassword).toBe('Passwords do not match');
  });

  it('password checklist reports each rule', () => {
    expect(passwordChecks('abc').map(c => c.met)).toEqual([false, false, false]);
    expect(passwordChecks('Abcdefg1').map(c => c.met)).toEqual([true, true, true]);
  });
});

describe('mapAuthError', () => {
  it('puts server validation errors under their field', () => {
    const e = new ApiError('Name must be at least 3 characters', { status: 422, fieldErrors: [{ field: 'name', message: 'Name must be at least 3 characters' }, { field: 'role', message: 'Bad role' }] });
    expect(mapAuthError(e, 'register', ['name', 'email'])).toEqual({ form: 'Bad role', fields: { name: 'Name must be at least 3 characters' } });
  });

  it('maps a duplicate email on register to the email field', () => {
    const r = mapAuthError(new ApiError('exists', { status: 409 }), 'register');
    expect(r.fields.email).toMatch(/already exists/);
    expect(r.form).toBeUndefined();
  });

  it('gives a calm message for rate limiting and keeps offline wording', () => {
    expect(mapAuthError(new ApiError('x', { status: 429 }), 'login').form).toBe(RATE_LIMIT_MESSAGE);
    expect(mapAuthError(new ApiError('No connection', { kind: 'network' }), 'login').form).toBe('No connection');
  });

  it('login failure is a form-level message, wrong delete password is a field message', () => {
    expect(mapAuthError(new ApiError('Invalid', { status: 401 }), 'login').form).toMatch(/Incorrect email or password/);
    expect(mapAuthError(new ApiError('Password is incorrect', { status: 422 }), 'delete').fields.password).toBe('Password is incorrect');
  });

  it('passes the server message through for a blocked delete (409)', () => {
    expect(mapAuthError(new ApiError('You have active bookings.', { status: 409 }), 'delete').form).toBe('You have active bookings.');
  });
});
