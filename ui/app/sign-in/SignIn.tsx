import * as React from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CssBaseline from '@mui/material/CssBaseline';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import AppTheme from '~/shared-theme/AppTheme';

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export default function SignIn(props: { disableCustomTheme?: boolean }) {
  const [emailError, setEmailError] = React.useState('');
  const [passwordError, setPasswordError] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);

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

    // Placeholder: replace with the API login call once the backend is connected.
    setSubmitted(!nextEmailError && !nextPasswordError);
  };

  return (
    <AppTheme {...props}>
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
            <FormControl>
              <FormLabel htmlFor="email" required error={Boolean(emailError)}>
                Email
              </FormLabel>
              <TextField
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                fullWidth
                error={Boolean(emailError)}
                helperText={emailError}
              />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor="password" required error={Boolean(passwordError)}>
                Password
              </FormLabel>
              <TextField
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                fullWidth
                error={Boolean(passwordError)}
                helperText={passwordError}
              />
            </FormControl>
            <Button type="submit" variant="contained" fullWidth>
              Sign in
            </Button>
          </Box>
        </Card>
      </Stack>
    </AppTheme>
  );
}
