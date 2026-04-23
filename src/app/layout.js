import '@/styles/globals.css';
import '@/styles/layout.css';
import { AuthProvider } from '@/lib/auth';
import AppShell from '@/components/layout/AppShell';

export const metadata = {
  title: 'WilLog — Persoonlijke Cliëntnotities',
  description: 'Veilige persoonlijke webapp voor het vastleggen van begeleidingsgesprekken, afspraken en rapportages.',
  viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl">
      <head>
        <link rel="icon" href="/logo.png" />
        <meta name="theme-color" content="#0D9488" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      </head>
      <body>
        <AuthProvider>
          <AppShell>
            {children}
          </AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
