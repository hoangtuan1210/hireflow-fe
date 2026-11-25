
import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import '@/theme/theme-mode.css';
import 'react-quill-new/dist/quill.snow.css';

import { AppRouterCacheProvider } from
  '@mui/material-nextjs/v16-appRouter';

import Providers from '@/providers/Providers';

const roboto = Roboto({
  weight: ['300', '400', '500', '700', '900'],
  subsets: ['latin', 'vietnamese'],
  variable: '--font-roboto',
  display: 'swap',
});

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
      <body className={roboto.variable}>
        <AppRouterCacheProvider>
          <Providers>
            {children}
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
