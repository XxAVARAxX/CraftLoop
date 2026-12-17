import { Suspense } from 'react';
import './globals.css';
import BottomNav from '@/components/BottomNav';
import Toaster from '@/components/Toast';
import InstallPrompt from '@/components/InstallPrompt';

export const metadata = {
  title: 'Forge',
  description: 'Short videos and photos of crafts and art',
  appleWebApp: { capable: true, title: 'Forge', statusBarStyle: 'black-translucent' },
  icons: { icon: '/favicon-64.png', apple: '/apple-touch-icon.png' },
  metadataBase: new URL('https://craftloop-mqcv.onrender.com'),
  openGraph: { title: 'Forge', description: 'Short videos and photos of crafts and art. Share what you make.', images: ['/icon-512.png'] },
};

export const viewport = {
  width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FAF6F0' },
    { media: '(prefers-color-scheme: dark)', color: '#111111' },
  ],
};

const themeScript = `try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;var l=localStorage.getItem('lang');if(l){document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr'}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <Suspense fallback={<div className="spinner" />}>{children}</Suspense>
        <BottomNav />
        <Toaster />
        <InstallPrompt />
      </body>
    </html>
  );
}
