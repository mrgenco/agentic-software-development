import * as React from 'react';
import Dashboard from '~/dashboard/Dashboard';

export function meta() {
  return [
    { title: 'Dashboard' },
    { name: 'description', content: 'Material UI dashboard template' },
  ];
}

export default function Home() {
  return <Dashboard />;
}
