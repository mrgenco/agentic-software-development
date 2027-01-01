import * as React from 'react';
import SignIn from '~/sign-in/SignIn';

export function meta() {
  return [{ title: 'Sign in' }];
}

export default function Login() {
  return <SignIn />;
}
