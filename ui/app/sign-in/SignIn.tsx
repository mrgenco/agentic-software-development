import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CssBaseline from '@mui/material/CssBaseline';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AppTheme from '~/shared-theme/AppTheme';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// The template's compact inputs leave no room for a floating label, so the
// label sits above the field and the helper text lines up with it.
const fieldSlotProps = {
  inputLabel: { shrink: true, sx: { position: 'static', transform: 'none' } },
  formHelperText: { sx: { mx: 0 } },
} as const;

export default function SignIn() {
  const [emailError, setEmailError] = React.useState('');
  const [passwordError, setPasswordError] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [invalidField, setInvalidField] = React.useState<{
    input: 'email' | 'password';
  } | null>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const passwordRef = React.useRef<HTMLInputElement>(null);

  // After a failed submit, focus the first invalid field once its error has
  // rendered, so screen readers announce the label, invalid state and error.
  React.useEffect(() => {
    if (!invalidField) return;
    const input = (invalidField.input === 'email' ? emailRef : passwordRef)
      .current;
    if (!input) return;
    // Refocusing an already focused field announces nothing, so leave it first.
    if (document.activeElement === input) input.blur();
    input.focus();
  }, [invalidField]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get('email') ?? '').trim();
    const password = String(data.get('password') ?? '');

    const nextEmailError = !email
      ? 'Please enter your email address.'
      : EMAIL_PATTERN.test(email)
        ? ''
        : 'Please enter a valid email address.';
    const nextPasswordError = password ? '' : 'Please enter your password.';

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    if (nextEmailError) setInvalidField({ input: 'email' });
    else if (nextPasswordError) setInvalidField({ input: 'password' });

    // Placeholder: replace with the API login call once the backend is connected.
    setSubmitted(!nextEmailError && !nextPasswordError);
  };

  return (
    <AppTheme>
      <CssBaseline enableColorScheme />
      <Stack
        component="main"
        sx={{
          minHeight: '100vh',
          justifyContent: 'center',
          alignItems: 'center',
          p: 2,
        }}
      >
        <Card
          variant="outlined"
          sx={{
            width: '100%',
            maxWidth: 450,
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography component="h1" variant="h4">
            Sign in
          </Typography>
          {submitted && (
            <Alert severity="info">Login is not connected to the API yet.</Alert>
          )}
          <Box
            component="form"
            method="post"
            noValidate
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <TextField
              id="email"
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
              required
              fullWidth
              inputRef={emailRef}
              error={Boolean(emailError)}
              helperText={emailError}
              slotProps={fieldSlotProps}
            />
            <TextField
              id="password"
              name="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              required
              fullWidth
              inputRef={passwordRef}
              error={Boolean(passwordError)}
              helperText={passwordError}
              slotProps={fieldSlotProps}
            />
            <Button type="submit" variant="contained" fullWidth>
              Sign in
            </Button>
          </Box>
        </Card>
      </Stack>
    </AppTheme>
  );
}
