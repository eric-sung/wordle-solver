import { NextPage } from 'next';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useState } from 'react';

// Dynamically import the PipsGame component with SSR disabled
const PipsGame = dynamic(() => import('@/components/PipsGame'), {
  ssr: false, // Disable server-side rendering for canvas operations
  loading: () => <div className="game-loading">Loading game...</div>
});

const PipsGamePage: NextPage = () => {
  const [showInstructions, setShowInstructions] = useState(false);
  const [showLegend, setShowLegend] = useState(false);

  return (
    <div className="pips-game-page">
      <Head>
        <title>Pips Game - Strategic Domino Puzzles</title>
        <meta 
          name="description" 
          content="Challenge your mind with Pips Game - A strategic domino puzzle game where you place dominoes to satisfy region conditions. Play now for free!"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="game-header">
        <div className="container">
          <div className="header-content">
            <h1>Pips Game</h1>
            <p className="subtitle">Strategic Domino Puzzles</p>
          </div>
          <div className="header-actions">
            <button 
              className="btn btn-icon"
              onClick={() => setShowInstructions(!showInstructions)}
              aria-label={showInstructions ? 'Hide instructions' : 'Show instructions'}
            >
              <span className="material-icons">help_outline</span>
              <span>How to Play</span>
            </button>
            <button 
              className="btn btn-icon"
              onClick={() => setShowLegend(!showLegend)}
              aria-label={showLegend ? 'Hide legend' : 'Show legend'}
            >
              <span className="material-icons">info_outline</span>
              <span>Legend</span>
            </button>
          </div>
        </div>
      </header>

      <main className="game-container">
        <div className="container">
          {(showInstructions || showLegend) && (
            <div className="overlay-panels">
              {showInstructions && (
                <div className="panel instructions-panel">
                  <div className="panel-header">
                    <h2>How to Play</h2>
                    <button 
                      className="btn-close"
                      onClick={() => setShowInstructions(false)}
                      aria-label="Close instructions"
                    >
                      <span className="material-icons">close</span>
                    </button>
                  </div>
                  <div className="panel-content">
                    <ol>
                      <li><strong>Drag and drop</strong> dominoes from the left panel onto the game board</li>
                      <li>Each colored region has a <strong>condition</strong> that must be satisfied</li>
                      <li>Place dominoes <strong>horizontally or vertically</strong> to cover two adjacent cells</li>
                      <li>All dominoes must be placed to complete the puzzle</li>
                      <li>Use the <strong>level selector</strong> to adjust the difficulty</li>
                      <li>Click on a placed domino to <strong>rotate</strong> it (if possible)</li>
                    </ol>
                  </div>
                </div>
              )}

              {showLegend && (
                <div className="panel legend-panel">
                  <div className="panel-header">
                    <h2>Region Conditions</h2>
                    <button 
                      className="btn-close"
                      onClick={() => setShowLegend(false)}
                      aria-label="Close legend"
                    >
                      <span className="material-icons">close</span>
                    </button>
                  </div>
                  <div className="panel-content">
                    <div className="legend-item">
                      <div className="legend-icon">= 3</div>
                      <div className="legend-text"><strong>Equals 3</strong> - Sum of pips must equal 3</div>
                    </div>
                    <div className="legend-item">
                      <div className="legend-icon">&gt; 2</div>
                      <div className="legend-text"><strong>Greater than 2</strong> - Sum must be greater than 2</div>
                    </div>
                    <div className="legend-item">
                      <div className="legend-icon">&lt; 5</div>
                      <div className="legend-text"><strong>Less than 5</strong> - Sum must be less than 5</div>
                    </div>
                    <div className="legend-item">
                      <div className="legend-icon">≠ 4</div>
                      <div className="legend-text"><strong>Not equal to 4</strong> - Sum must not be 4</div>
                    </div>
                    <div className="legend-item">
                      <div className="legend-icon">Σ = 6</div>
                      <div className="legend-text"><strong>Sum equals 6</strong> - Alternative notation for = 6</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="game-wrapper">
            <PipsGame />
          </div>
        </div>
      </main>

      <footer className="game-footer">
        <div className="container">
          <p>© {new Date().getFullYear()} Pips Game - A strategic domino puzzle</p>
          <div className="footer-links">
            <a href="/about" className="footer-link">About</a>
            <a href="/privacy" className="footer-link">Privacy Policy</a>
            <a href="/terms" className="footer-link">Terms of Service</a>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        :root {
          --primary-color: #4a6bdf;
          --primary-dark: #3a56c8;
          --text-color: #2d3748;
          --text-light: #718096;
          --bg-color: #f7fafc;
          --panel-bg: #ffffff;
          --border-color: #e2e8f0;
          --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.1);
          --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          --border-radius: 8px;
          --transition: all 0.2s ease;
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          color: var(--text-color);
          background-color: var(--bg-color);
          line-height: 1.5;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        .material-icons {
          font-family: 'Material Icons';
          font-weight: normal;
          font-style: normal;
          font-size: 1.25rem;
          line-height: 1;
          letter-spacing: normal;
          text-transform: none;
          display: inline-block;
          white-space: nowrap;
          word-wrap: normal;
          direction: ltr;
          -webkit-font-feature-settings: 'liga';
          -webkit-font-smoothing: antialiased;
          vertical-align: middle;
        }
      `}</style>

      <style jsx>{`
        .pips-game-page {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .container {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
        }

        /* Header Styles */
        .game-header {
          background: linear-gradient(135deg, #4a6bdf, #3a56c8);
          color: white;
          padding: 1.5rem 0;
          box-shadow: var(--shadow-sm);
          position: relative;
          z-index: 10;
        }

        .header-content {
          text-align: center;
          margin-bottom: 1rem;
        }

        .header-actions {
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        h1 {
          font-size: 2.25rem;
          font-weight: 700;
          margin: 0;
          line-height: 1.2;
        }

        .subtitle {
          font-size: 1.1rem;
          opacity: 0.9;
          margin-top: 0.5rem;
        }

        /* Game Container */
        .game-container {
          flex: 1;
          padding: 2rem 0;
          position: relative;
        }

        .game-wrapper {
          background: var(--panel-bg);
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-md);
          overflow: hidden;
          position: relative;
        }

        /* Buttons */
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          font-weight: 500;
          font-size: 0.9375rem;
          line-height: 1.5;
          cursor: pointer;
          transition: var(--transition);
          border: 1px solid transparent;
          background-color: transparent;
          color: white;
        }

        .btn:hover {
          opacity: 0.9;
        }

        .btn:active {
          transform: translateY(1px);
        }

        .btn-icon {
          background-color: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .btn-icon:hover {
          background-color: rgba(255, 255, 255, 0.2);
        }

        .btn-close {
          background: none;
          border: none;
          color: var(--text-light);
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
        }

        .btn-close:hover {
          background-color: rgba(0, 0, 0, 0.05);
          color: var(--text-color);
        }

        /* Panels */
        .overlay-panels {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .panel {
          background: var(--panel-bg);
          border-radius: var(--border-radius);
          box-shadow: var(--shadow-md);
          overflow: hidden;
        }

        .panel-header {
          padding: 1rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .panel-header h2 {
          font-size: 1.25rem;
          font-weight: 600;
          margin: 0;
        }

        .panel-content {
          padding: 1.5rem;
        }

        /* Instructions */
        .instructions-panel ol {
          padding-left: 1.5rem;
        }

        .instructions-panel li {
          margin-bottom: 0.75rem;
          line-height: 1.6;
        }

        .instructions-panel li:last-child {
          margin-bottom: 0;
        }

        /* Legend */
        .legend-item {
          display: flex;
          align-items: center;
          margin-bottom: 1rem;
          padding: 0.75rem;
          background-color: var(--bg-color);
          border-radius: 6px;
        }

        .legend-item:last-child {
          margin-bottom: 0;
        }

        .legend-icon {
          min-width: 3rem;
          height: 3rem;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          border-radius: 4px;
          margin-right: 1rem;
          font-weight: 600;
          font-size: 1.1rem;
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
          border: 1px solid var(--border-color);
        }

        .legend-text {
          flex: 1;
        }

        /* Footer */
        .game-footer {
          background-color: #2d3748;
          color: #e2e8f0;
          padding: 2rem 0;
          margin-top: auto;
        }

        .game-footer p {
          margin: 0 0 1rem;
          text-align: center;
          font-size: 0.9375rem;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
        }

        .footer-link {
          color: #a0aec0;
          text-decoration: none;
          font-size: 0.875rem;
          transition: color 0.2s;
        }

        .footer-link:hover {
          color: white;
          text-decoration: underline;
        }

        /* Loading State */
        .game-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          font-size: 1.1rem;
          color: var(--text-light);
        }

        /* Responsive Design */
        @media (min-width: 768px) {
          .header-content {
            text-align: left;
            margin-bottom: 0;
          }
          
          .game-header .container {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          
          .overlay-panels {
            flex-direction: row;
          }
          
          .panel {
            flex: 1;
          }
          
          .legend-item {
            margin-bottom: 0.75rem;
            padding: 0.5rem;
          }
          
          .legend-icon {
            min-width: 2.5rem;
            height: 2.5rem;
            margin-right: 0.75rem;
          }
        }

        @media (max-width: 480px) {
          .container {
            padding: 0 1rem;
          }
          
          .game-header {
            padding: 1rem 0;
          }
          
          h1 {
            font-size: 1.75rem;
          }
          
          .subtitle {
            font-size: 1rem;
          }
          
          .btn {
            padding: 0.4rem 0.75rem;
            font-size: 0.875rem;
          }
          
          .panel-content {
            padding: 1rem;
          }
          
          .legend-item {
            flex-direction: column;
            text-align: center;
          }
          
          .legend-icon {
            margin: 0 0 0.5rem;
          }
          
          .footer-links {
            flex-wrap: wrap;
            gap: 0.75rem 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default PipsGamePage;
