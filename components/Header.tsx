import Link from 'next/link';
import styles from '../styles/header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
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
      <div className={styles.headerContainer}>
        <div className={styles.navContainer}>
          <Link href="/" className={`${styles.logoLink} flex items-center space-x-3`}>
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="white"/>
                <path d="M12 6V18M6 12H18M8 8L16 16M16 8L8 16" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h1 className={styles.logo}>
              Wordle Solver
            </h1>
          </Link>
          <nav className={styles.nav}>
            <ul className={styles.navList}>
              <li className={styles.navItem}>
                <Link href="/" className={styles.navLink}>
                  Home
                </Link>
              </li>
               <li className={`${styles.navItem} ${styles.navItemWordle}`}>
                <Link href="/wordle" className={styles.navLink}>
                  Daily Wordle
                </Link>
              </li>
              <li className={`${styles.navItem} ${styles.navItemScrabble}`}>
                <Link href="/crossword" className={styles.navLink}>
                  Crossword
                </Link>
              </li>
              <li className={styles.navItem}>
                <Link href="/howtoplay" className={styles.navLink}>
                  How to Play
                </Link>
              </li>
              <li className={styles.navItem}>
                <Link href="/about" className={styles.navLink}>
                  About
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
