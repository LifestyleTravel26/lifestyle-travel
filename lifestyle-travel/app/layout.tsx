import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "./context/LanguageContext";
import CookieBanner from "./components/CookieBanner";
import AIChat from "./components/AIChat";
import InstallPrompt from "./components/InstallPrompt";
import RecoveryRedirect from "./components/RecoveryRedirect";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lifestyle&Travel",
  description: "Tu camino para trabajar en el extranjero. Blueprints paso a paso para emigrar y empezar a ganar dinero.",
  manifest: "/manifest.json",
};

// Pantalla completa en iPhone (notch): el contenido respeta las zonas seguras con --sat/--sar/--sab/--sal
export const viewport: Viewport = {
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      style={{ colorScheme: 'only light', backgroundColor: '#f8f7f4', color: '#171717' }}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="only light" />
        <meta name="supported-color-schemes" content="light" />
        <meta name="theme-color" content="#1a1a2e" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="L&T" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <script async src="https://www.googletagmanager.com/gtag/js?id=G-FQWKYXGMY4"></script>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                analytics_storage: 'denied'
              });
              gtag('js', new Date());
              gtag('config', 'G-FQWKYXGMY4');
            `,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js');
                });
              }
            `,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          {children}
          <CookieBanner />
          <AIChat />
          <InstallPrompt />
          <RecoveryRedirect />
        </LanguageProvider>
      </body>
    </html>
  );
}
