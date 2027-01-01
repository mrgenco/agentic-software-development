import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [reactRouter(), tsconfigPaths()],
  optimizeDeps: {
    // Pre-bundle the dashboard's dependencies up front so Vite doesn't
    // re-optimize mid-page-load (which causes 504 "Outdated Optimize Dep" errors).
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router',
      'react-router/dom',
      '@emotion/react',
      '@emotion/styled',
      '@emotion/cache',
      '@mui/material',
      '@mui/material/*',
      '@mui/icons-material/*',
      '@mui/x-charts/*',
      '@mui/x-data-grid',
      '@mui/x-date-pickers/*',
      '@mui/x-tree-view/*',
      '@react-spring/web',
      'clsx',
      'dayjs',
    ],
  },
  ssr: {
    // Workaround for resolving dependencies in the server bundle
    // Without this, the React context will be different between direct import and transitive imports in development environment
    // For more information, see https://github.com/mui/material-ui/issues/45878#issuecomment-2987441663
    optimizeDeps: {
      include: ['@emotion/*', '@mui/*'],
    },
    noExternal: ['@emotion/*', '@mui/*'],
  },
});
