import '@mantine/core/styles.css';
import './globals.css';
import { MantineProvider } from '@mantine/core';

export const metadata = {
  title: 'Perago Employee Hierarchy Platform',
  description: 'Corporate Hierarchy Position Mapping Architecture',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-slate-50 antialiased">
        {/* Force Mantine to stay in light mode - Tailwind handles dark mode */}
        <MantineProvider defaultColorScheme="light" forceColorScheme="light">
          {children}
        </MantineProvider>
      </body>
    </html>
  );
}