import Link from 'next/link';
import styles from '../styles/header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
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
                  Wordle
                </Link>
              </li>
              <li className={`${styles.navItem} ${styles.navItemScrabble}`}>
                <Link href="/strands" className={styles.navLink}>
                  Strands
                </Link>
              </li>
              {/* <li className={`${styles.navItem} ${styles.navItemScrabble} ${styles.dropdownContainer}`}>
                <div className={styles.dropdown}>
                  <button className={`${styles.navLink} ${styles.dropdownToggle}`}>
                    More
                  </button>
                  <div className={styles.dropdownMenu}>
                    <Link href="/pips" className={styles.dropdownItem}>
                      <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"></circle>
                        <circle cx="12" cy="12" r="4"></circle>
                      </svg>
                      <span>Pips</span>
                    </Link>
                    <Link href="/connections" className={styles.dropdownItem}>
                      <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                      </svg>
                      <span>Connections</span>
                    </Link>
                    <Link href="/mini-crossword" className={styles.dropdownItem}>
                      <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <line x1="9" y1="3" x2="9" y2="21"></line>
                        <line x1="15" y1="3" x2="15" y2="21"></line>
                        <line x1="3" y1="9" x2="21" y2="9"></line>
                        <line x1="3" y1="15" x2="21" y2="15"></line>
                      </svg>
                      <span>Mini Crossword</span>
                    </Link>
                    <Link href="/strands" className={styles.dropdownItem}>
                      <svg className={styles.dropdownIcon} viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 8h1a4 4 0 0 1 0 8h-1"></path>
                        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path>
                        <line x1="6" y1="1" x2="6" y2="4"></line>
                        <line x1="10" y1="1" x2="10" y2="4"></line>
                        <line x1="14" y1="1" x2="14" y2="4"></line>
                      </svg>
                      <span>Stands</span>
                    </Link>
                  </div>
                </div>
              </li> */}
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
