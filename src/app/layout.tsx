
import type { Metadata } from 'next';

import { AppRouterCacheProvider } from
  '@mui/material-nextjs/v16-appRouter';

import Providers from '@/providers/Providers';

export const metadata: Metadata = {
  title: 'HireFlow',
  description: 'Recruitment Management System',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <AppRouterCacheProvider>
          <Providers>
            {children}
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
