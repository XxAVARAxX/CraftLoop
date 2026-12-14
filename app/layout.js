import { Suspense } from 'react';
import './globals.css';
import BottomNav from '@/components/BottomNav';
import Toaster from '@/components/Toast';

export const metadata = {
  title: 'CraftLoop',
  description: 'Short videos and photos of crafts and art',
  appleWebApp: { capable: true, title: 'CraftLoop', statusBarStyle: 'black-translucent' },
};

export const viewport = {
  width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF6F0' },
    { media: '(prefers-color-scheme: dark)', color: '#111111' },
  ],
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Suspense fallback={<div className="spinner" />}>{children}</Suspense>
        <BottomNav />
        <Toaster />
      </body>
    </html>
  );
}
