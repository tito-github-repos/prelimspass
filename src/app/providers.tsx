//src\app\providers.tsx
'use client';

import { usePathname } from 'next/navigation';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { NoSsr } from '@mui/material';

const theme = createTheme();

// Public pages: rendered on the server so search engines see their content.
// Everything else (student, admin, login, etc.) keeps NoSsr, as before.
const PUBLIC_PATHS = ['/', '/pricing', '/mentorship', '/upsc-insights', '/contacts'];

interface ProvidersProps {
  children: React.ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  const pathname = usePathname();
  const isPublic = PUBLIC_PATHS.includes(pathname);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {isPublic ? children : <NoSsr>{children}</NoSsr>}
    </ThemeProvider>
  );
}