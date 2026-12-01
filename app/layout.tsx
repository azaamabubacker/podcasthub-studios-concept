import type { Metadata } from 'next';
import Script from 'next/script';
import { Archivo, Inter } from 'next/font/google';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' });
const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Studio Sets | PodcastHub Dubai',
  description: 'Find the right podcast set in Dubai. 9 sets across Media City, DIFC and Sheikh Zayed Road.',
  robots: { index: false, follow: false },
};

// Runs BEFORE the page is shown, so dark mode never "flashes" white.
// 1. Use the saved choice if there is one, 2. otherwise follow the phone/computer setting.
const themeScript = `
try {
  var saved = localStorage.getItem('theme');
  var dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
} catch (e) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the script adds class="dark" before React loads,
    // so the server HTML and browser HTML differ on purpose.
    <html lang="en" className={`${archivo.variable} ${inter.variable} scroll-smooth`} suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {themeScript}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}
