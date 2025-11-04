import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import Head from 'next/head';

// Dynamically import the PipsGame component with SSR disabled
const PipsGame = dynamic(() => import('../components/PipsGame'), {
  ssr: false, // Disable server-side rendering for canvas operations
});

const PipsGamePage: NextPage = () => {
  return (
    <div className="page-container">
      <Head>
        <title>Pips Game - Free Strategic Domino Puzzles</title>
        <meta 
          name="description" 
          content="Play Pips Game - An unlimited free online domino puzzle inspired by NYT puzzles. Place dominoes strategically to solve mathematical challenges from easy to hard difficulty levels."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="header">
        <div className="container">
          <h1>Pips Game</h1>
          <p className="subtitle">Strategic Domino Puzzles</p>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <div className="game-section">
            <PipsGame />
          </div>
          
          <div className="instructions">
            <h2>How to Play</h2>
            <div className="instructions-grid">
              <div className="instruction-card">
                <h3>1. Place Dominoes</h3>
                <p>Drag dominoes from the panel to the board. Each domino must cover exactly two adjacent cells.</p>
              </div>
              
              <div className="instruction-card">
                <h3>2. Rotate</h3>
                <p>Click on a domino in the panel to rotate it between horizontal and vertical orientations.</p>
              </div>
              
              <div className="instruction-card">
                <h3>3. Remove</h3>
                <p>Click on a placed domino to remove it from the board and return it to the panel.</p>
              </div>
              
              <div className="instruction-card">
                <h3>4. Solve the Puzzle</h3>
                <p>Fill the board so that all region conditions are satisfied to complete the level.</p>
              </div>
            </div>
            
            <div className="conditions">
              <h3>Region Conditions</h3>
              <ul>
                <li><strong>Number (e.g., 5)</strong>: Dots must add up to this number</li>
                <li><strong>Equal (=)</strong>: All dots in the region must be the same</li>
                <li><strong>Not Equal (≠)</strong>: All dots in the region must be different</li>
                <li><strong>{'<X'}</strong>: Sum of dots must be less than X</li>
                <li><strong>{'>X'}</strong>: Sum of dots must be greater than X</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      <footer className="footer">
        <div className="container">
          <p>© {new Date().getFullYear()} Pips Game - A strategic domino puzzle game</p>
          <p className="inspired">Inspired by NYT puzzles</p>
        </div>
      </footer>

      <style jsx global>{`
        :root {
          --primary-color: #3498db;
          --secondary-color: #2c3e50;
          --accent-color: #e74c3c;
          --light-bg: #f8f9fa;
          --dark-bg: #2c3e50;
          --text-color: #333;
          --light-text: #f8f9fa;
          --border-radius: 8px;
          --box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          --transition: all 0.3s ease;
        }
        
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }
        
        body {
          margin: 0;
          padding: 0;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          line-height: 1.6;
          color: var(--text-color);
          background-color: var(--light-bg);
        }
        
        .container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
        }
        
        a {
          color: var(--primary-color);
          text-decoration: none;
          transition: var(--transition);
        }
        
        a:hover {
          text-decoration: underline;
        }
        
        h1, h2, h3, h4, h5, h6 {
          color: var(--secondary-color);
          margin-bottom: 1rem;
          line-height: 1.2;
        }
        
        .header {
          background-color: var(--secondary-color);
          color: white;
          padding: 2rem 0;
          text-align: center;
          margin-bottom: 2rem;
        }
        
        .header h1 {
          color: white;
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }
        
        .subtitle {
          font-size: 1.2rem;
          opacity: 0.9;
        }
        
        .main-content {
          padding: 2rem 0;
        }
        
        .game-section {
          background: white;
          border-radius: var(--border-radius);
          box-shadow: var(--box-shadow);
          padding: 2rem;
          margin-bottom: 2rem;
        }
        
        .instructions {
          background: white;
          border-radius: var(--border-radius);
          box-shadow: var(--box-shadow);
          padding: 2rem;
        }
        
        .instructions h2 {
          text-align: center;
          font-size: 2rem;
          margin-bottom: 2rem;
          color: var(--secondary-color);
        }
        
        .instructions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }
        
        .instruction-card {
          background: var(--light-bg);
          border-radius: var(--border-radius);
          padding: 1.5rem;
          transition: var(--transition);
        }
        
        .instruction-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
        }
        
        .instruction-card h3 {
          color: var(--primary-color);
          margin-bottom: 0.75rem;
          font-size: 1.25rem;
        }
        
        .conditions {
          background: #f0f7ff;
          border-radius: var(--border-radius);
          padding: 1.5rem;
          margin-top: 2rem;
        }
        
        .conditions h3 {
          text-align: center;
          margin-bottom: 1rem;
          color: var(--primary-color);
        }
        
        .conditions ul {
          list-style-type: none;
          padding: 0;
          max-width: 600px;
          margin: 0 auto;
        }
        
        .conditions li {
          padding: 0.5rem 0;
          border-bottom: 1px solid #dee2e6;
        }
        
        .conditions li:last-child {
          border-bottom: none;
        }
        
        .footer {
          background-color: var(--secondary-color);
          color: white;
          text-align: center;
          padding: 2rem 0;
          margin-top: 3rem;
        }
        
        .footer p {
          margin: 0.5rem 0;
        }
        
        .inspired {
          font-style: italic;
          opacity: 0.8;
        }
        
        @media (max-width: 768px) {
          .header h1 {
            font-size: 2rem;
          }
          
          .subtitle {
            font-size: 1rem;
          }
          
          .instructions-grid {
            grid-template-columns: 1fr;
          }
          
          .game-section, .instructions {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  );
};

export default PipsGamePage;
