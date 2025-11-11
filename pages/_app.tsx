import type { AppProps } from 'next/app';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Script from 'next/script';
import * as gtag from '../lib/gtag';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../styles/globals.css';

function MyApp({ Component, pageProps }: AppProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = (url: string) => {
      gtag.pageview(url);
    };

    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router.events]);

  return (
    <>
      {/* Google Analytics */}
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gtag.GA_TRACKING_ID}`}
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gtag.GA_TRACKING_ID}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />

      {/* Google AdSense */}
      <Script
        id="Adsense-id"
        strategy="afterInteractive"
        onError={(e) => {
          console.error('AdSense script failed to load', e);
        }}
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${gtag.ADSENSE_CLIENT_ID}`}
        crossOrigin="anonymous"
        data-ad-client={gtag.ADSENSE_CLIENT_ID}
      />

      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Wordle Solver - A smart assistant to help you solve Wordle puzzles" />
        <meta name="google-adsense-account" content={gtag.ADSENSE_CLIENT_ID} />
        {/* Favicon */}
        <link rel="icon" href="/icon/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icon/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon/favicon-16x16.png" />
        
        {/* Apple Touch Icons */}
        <link rel="apple-touch-icon" href="/icon/apple-touch-icon.png" />
        
        {/* Android Chrome Icons */}
        <link rel="manifest" href="/icon/site.webmanifest" />
        <meta name="theme-color" content="#2563EB" />
        
        {/* Microsoft Tiles */}
        <meta name="msapplication-TileColor" content="#2563EB" />
        <meta name="msapplication-config" content="/icon/browserconfig.xml" />
      </Head>
      
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />
        
        <main style={{ flex: '1 0 auto', width: '100%' }}>
          <Component {...pageProps} />
        </main>
        
        <Footer />
      </div>

      {mounted && (
        <script
          dangerouslySetInnerHTML={{
            __html: `
              console.log('Wordle Solver is running!');
            `,
          }}
        />
      )}
    </>
  );
}

export default MyApp;
