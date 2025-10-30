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
        <link rel="icon" href="/favicon.ico" />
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
