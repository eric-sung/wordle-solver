import type { AppProps } from 'next/app';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Header from '../components/Header';
import Footer from '../components/Footer';
import '../styles/globals.css';

function MyApp({ Component, pageProps }: AppProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Wordle Solver - A smart assistant to help you solve Wordle puzzles" />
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
