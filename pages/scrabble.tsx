import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// Help modal component
const HelpModal = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">How to Play Scrabble</h2>
          <button 
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
            aria-label="Close help"
          >
            &times;
          </button>
        </div>
        
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-lg">Game Objective</h3>
            <p>Score points by forming words on the game board using your letter tiles.</p>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">How to Play</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Click "Start Game" to begin</li>
              <li>Click a letter from your rack, then click an empty square on the board to place it</li>
              <li>To move a placed letter, click it first, then click the new position</li>
              <li>After forming a word, click "Submit Word" to score points</li>
              <li>Click "Skip Turn" or "Exchange Tiles" if you can't form a word</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">Scoring</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Each letter has a point value (shown in the bottom-right corner of each tile)</li>
              <li>Pink squares: Double word score</li>
              <li>Red squares: Triple word score</li>
              <li>Light blue squares: Double letter score</li>
              <li>Dark blue squares: Triple letter score</li>
              <li>+50 points bonus for using all 7 tiles in one turn</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">Tips</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Try to use high-value letters (Q, X, Z, etc.) on premium squares</li>
              <li>Look for opportunities to make multiple words in a single play</li>
              <li>Save some vowels and common consonants for flexibility</li>
            </ul>
          </div>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Got it!
          </button>
        </div>
      </div>
    </div>
  );
};

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

type SelectedTile = 
  | { type: 'board'; row: number; col: number }
  | { type: 'rack'; tileIndex: number }
  | null;

// Letter values in Scrabble
const LETTER_VALUES: Record<string, number> = {
  'A': 1, 'E': 1, 'I': 1, 'O': 1, 'U': 1, 'L': 1, 'N': 1, 'S': 1, 'T': 1, 'R': 1,
  'D': 2, 'G': 2,
  'B': 3, 'C': 3, 'M': 3, 'P': 3,
  'F': 4, 'H': 4, 'V': 4, 'W': 4, 'Y': 4,
  'K': 5,
  'J': 8, 'X': 8,
  'Q': 10, 'Z': 10,
};

// Letter distribution for the letter bag
const LETTER_DISTRIBUTION: Record<string, number> = {
  'A': 9, 'B': 2, 'C': 2, 'D': 4, 'E': 12, 'F': 2, 'G': 3, 'H': 2, 'I': 9, 'J': 1,
  'K': 1, 'L': 4, 'M': 2, 'N': 6, 'O': 8, 'P': 2, 'Q': 1, 'R': 6, 'S': 4, 'T': 6,
  'U': 4, 'V': 2, 'W': 2, 'X': 1, 'Y': 2, 'Z': 1, ' ': 2
};

// Initialize letter bag
const createLetterBag = () => {
  const letters: string[] = [];
  for (const [letter, count] of Object.entries(LETTER_DISTRIBUTION)) {
    for (let i = 0; i < count; i++) {
      letters.push(letter);
    }
  }
  return letters;
};

// Shuffle array using Fisher-Yates algorithm
const shuffleArray = (array: any[]) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// Game board size
const BOARD_SIZE = 15;

// Premium squares
const TRIPLE_WORD_SCORES = [
  [0, 0], [0, 7], [0, 14], [7, 0], [7, 14], [14, 0], [14, 7], [14, 14]
];
const DOUBLE_WORD_SCORES = [
  [1, 1], [2, 2], [3, 3], [4, 4], [1, 13], [2, 12], [3, 11], [4, 10],
  [13, 1], [12, 2], [11, 3], [10, 4], [13, 13], [12, 12], [11, 11], [10, 10],
  [7, 7]
];
const TRIPLE_LETTER_SCORES = [
  [1, 5], [1, 9], [5, 1], [5, 5], [5, 9], [5, 13], [9, 1], [9, 5], [9, 9],
  [9, 13], [13, 5], [13, 9]
];
const DOUBLE_LETTER_SCORES = [
  [0, 3], [0, 11], [2, 6], [2, 8], [3, 0], [3, 7], [3, 14], [6, 2], [6, 6],
  [6, 8], [6, 12], [7, 3], [7, 11], [8, 2], [8, 6], [8, 8], [8, 12], [11, 0],
  [11, 7], [11, 14], [12, 6], [12, 8], [14, 3], [14, 11]
];

// Initialize empty board
const createEmptyBoard = () => {
  return Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(''));
};

// Check if position is a premium square
const getSquareType = (row: number, col: number) => {
  const pos = [row, col];
  if (TRIPLE_WORD_SCORES.some(p => p[0] === row && p[1] === col)) return 'triple-word';
  if (DOUBLE_WORD_SCORES.some(p => p[0] === row && p[1] === col)) return 'double-word';
  if (TRIPLE_LETTER_SCORES.some(p => p[0] === row && p[1] === col)) return 'triple-letter';
  if (DOUBLE_LETTER_SCORES.some(p => p[0] === row && p[1] === col)) return 'double-letter';
  return '';
};

export default function Scrabble() {
  const [board, setBoard] = useState(createEmptyBoard());
  const [letterBag, setLetterBag] = useState<string[]>([]);
  const [playerRack, setPlayerRack] = useState<string[]>([]);
  const [selectedTile, setSelectedTile] = useState<SelectedTile>(null);
  const [selectedRackIndices, setSelectedRackIndices] = useState<Set<number>>(new Set());
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [message, setMessage] = useState('Welcome to Scrabble! Click "Start Game" to begin.');
  const [letterCounts, setLetterCounts] = useState<Record<string, number>>({});

  // Initialize the game
  const startGame = () => {
    const shuffledBag = shuffleArray(createLetterBag());
    const initialRack = shuffledBag.splice(0, 7);
    
    // Initialize letter counts
    const counts: Record<string, number> = {};
    initialRack.forEach(letter => {
      counts[letter] = (counts[letter] || 0) + 1;
    });
    
    setLetterBag(shuffledBag);
    setPlayerRack(initialRack);
    setLetterCounts(counts);
    setBoard(createEmptyBoard());
    setScore(0);
    setGameStarted(true);
    setGameOver(false);
    setMessage('Your turn! Form words on the board.');
  };

  // Draw tiles from the bag
  const drawTiles = (count: number) => {
    const newBag = [...letterBag];
    const drawnTiles = newBag.splice(0, count);
    
    // Update letter counts for drawn tiles
    const newCounts = { ...letterCounts };
    drawnTiles.forEach(tile => {
      newCounts[tile] = (newCounts[tile] || 0) + 1;
    });
    
    // Rebuild the rack with new tiles
    const newRack: string[] = [];
    Object.entries(newCounts).forEach(([letter, count]) => {
      for (let i = 0; i < count; i++) {
        newRack.push(letter);
      }
    });
    
    setLetterBag(newBag);
    setPlayerRack(newRack);
    setLetterCounts(newCounts);
    
    return drawnTiles;
  };

  // Handle tile click on the board
  const handleBoardClick = (row: number, col: number) => {
    if (!gameStarted || gameOver) return;
    
    // If a tile is already placed, select it for moving
    if (board[row][col]) {
      setSelectedTile({ type: 'board', row, col });
      return;
    }

    // If a board tile is selected, move it
    if (selectedTile?.type === 'board') {
      const newBoard = board.map(row => [...row]);
      const tileToMove = newBoard[selectedTile.row][selectedTile.col];
      
      // Remove from old position
      newBoard[selectedTile.row][selectedTile.col] = '';
      // Place in new position
      newBoard[row][col] = tileToMove;
      
      setBoard(newBoard);
      setSelectedTile(null);
      return;
    }

    // If a rack tile is selected, place it
    if (selectedTile?.type === 'rack') {
      const newBoard = board.map(row => [...row]);
      const tileToPlace = playerRack[selectedTile.tileIndex];
      
      // Place tile on board
      newBoard[row][col] = tileToPlace;
      
      // Update letter counts and create new rack
      const newCounts = { ...letterCounts };
      newCounts[tileToPlace] -= 1;
      
      // Rebuild the rack based on updated counts
      const newRack: string[] = [];
      Object.entries(newCounts).forEach(([letter, count]) => {
        for (let i = 0; i < count; i++) {
          newRack.push(letter);
        }
      });
      
      // If there are no more of this letter, remove it from the counts
      if (newCounts[tileToPlace] <= 0) {
        delete newCounts[tileToPlace];
      }
      
      setBoard(newBoard);
      setPlayerRack(newRack);
      setLetterCounts(newCounts);
      setSelectedTile(null);
      setSelectedRackIndices(new Set());
      setLastClickedRackIndex(null);
      
      setMessage(`Placed ${tileToPlace} on the board. ${newRack.length} tiles remaining.`);
    }
  };

  // Track the last clicked rack tile index
  const [lastClickedRackIndex, setLastClickedRackIndex] = useState<number | null>(null);

  // Handle rack tile click
  const handleRackClick = (index: number) => {
    if (!gameStarted || gameOver) return;
    
    // If the same tile is clicked again, deselect it
    if (lastClickedRackIndex === index) {
      setSelectedRackIndices(new Set());
      setSelectedTile(null);
      setLastClickedRackIndex(null);
      return;
    }
    
    // Select the clicked tile
    setSelectedRackIndices(new Set([index]));
    setSelectedTile({ type: 'rack', tileIndex: index });
    setLastClickedRackIndex(index);
  };

  // Submit the current word
  const submitWord = () => {
    // Calculate word score
    let wordScore = 0;
    let wordMultiplier = 1;
    
    // In a real implementation, you would also validate the word against a dictionary
    // and check that it's connected to existing words on the board
    
    // For now, we'll just calculate the base score of the played letters
    const newBoard = [...board];
    let lettersPlayed = 0;
    
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (newBoard[row][col]) {
          const squareType = getSquareType(row, col);
          const letter = newBoard[row][col];
          let letterScore = LETTER_VALUES[letter] || 0;
          
          // Apply letter multipliers
          if (squareType === 'double-letter') letterScore *= 2;
          if (squareType === 'triple-letter') letterScore *= 3;
          
          // Track word multipliers
          if (squareType === 'double-word') wordMultiplier *= 2;
          if (squareType === 'triple-word') wordMultiplier *= 3;
          
          wordScore += letterScore;
          lettersPlayed++;
        }
      }
    }
    
    // Apply word multiplier
    wordScore *= wordMultiplier;
    
    // Update score
    const newScore = score + wordScore;
    setScore(newScore);
    
    // Refill rack
    const tilesNeeded = 7 - playerRack.length + lettersPlayed;
    const newPlayerRack = playerRack.filter((_, i) => !selectedRackIndices.has(i));
    
    if (tilesNeeded > 0 && letterBag.length > 0) {
      const newTiles = drawTiles(Math.min(tilesNeeded, letterBag.length));
      newPlayerRack.push(...newTiles);
    }
    
    setPlayerRack(newPlayerRack);
    
    // Clear selection
    setSelectedRackIndices(new Set());
    
    if (letterBag.length === 0 && newPlayerRack.length === 0) {
      // Game over - no more tiles and player has used all their tiles
      endGame();
    } else {
      setMessage(`+${wordScore} points! ${letterBag.length} tiles remaining.`);
    }
  };

  // Skip turn
  const skipTurn = () => {
    setMessage('Turn skipped. Try to form a word next time!');
  };

  // Exchange tiles
  const exchangeTiles = () => {
    if (letterBag.length === 0) {
      setMessage('No more tiles in the bag!');
      return;
    }
    
    const newRack = [...playerRack];
    const newBag = [...letterBag];
    
    // Put current rack back in the bag and shuffle
    newBag.push(...newRack);
    const shuffledBag = shuffleArray(newBag);
    
    // Draw new tiles
    const newTiles = shuffledBag.splice(0, 7);
    
    setPlayerRack(newTiles);
    setLetterBag(shuffledBag);
    setMessage('Tiles exchanged. Your turn continues.');
  };

  // End game
  const endGame = () => {
    setGameOver(true);
    // Add 50 points for using all tiles
    const finalScore = playerRack.length === 0 ? score + 50 : score;
    if (playerRack.length === 0) {
      setMessage(`Game over! You used all your tiles! Final score: ${finalScore} points!`);
    } else {
      setMessage(`Game over! Final score: ${finalScore} points!`);
    }
    setScore(finalScore);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>Scrabble Game</title>
        <meta name="description" content="Play Scrabble online" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <header className="text-center mb-8 relative">
          <div className="flex items-center justify-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Scrabble</h1>
            <button 
              onClick={() => setShowHelp(true)}
              className="ml-3 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-bold hover:bg-blue-200 transition-colors"
              aria-label="Show help"
            >
              ?
            </button>
          </div>
          <div className="flex justify-center space-x-4 mb-4">
            <div className="bg-white p-3 rounded-lg shadow">
              <span className="font-semibold">Score:</span> {score} points
            </div>
            <div className="bg-white p-3 rounded-lg shadow">
              <span className="font-semibold">Tiles left:</span> {letterBag.length}
            </div>
          </div>
          <p className="text-lg text-gray-600">{message}</p>
          {!gameStarted && (
            <button
              onClick={startGame}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Start Game
            </button>
          )}
        </header>

        {gameStarted && (
          <div className="flex flex-col items-center">
            {/* Game Board */}
            <div className="bg-green-800 p-4 rounded-lg shadow-lg mb-8">
              <div className="grid gap-0 w-max" style={{ 
                display: 'grid',
                gridTemplateColumns: 'repeat(15, minmax(0, 1fr))',
                gridTemplateRows: 'repeat(15, minmax(0, 1fr))'
              }}>
                {board.map((row, rowIndex) =>
                  row.map((cell, colIndex) => {
                    const squareType = getSquareType(rowIndex, colIndex);
                    const isSelected = selectedTile && 'row' in selectedTile && 
                      selectedTile.row === rowIndex && selectedTile.col === colIndex;
                    
                    return (
                      <div
                        key={`${rowIndex}-${colIndex}`}
                        onClick={() => handleBoardClick(rowIndex, colIndex)}
                        className={`
                          relative w-8 h-8 sm:w-10 sm:h-10 border border-gray-600 flex items-center justify-center text-lg font-bold
                          ${cell ? 'bg-amber-100' : 'bg-amber-50'}
                          ${squareType === 'triple-word' ? '!bg-red-400' : ''}
                          ${squareType === 'double-word' ? '!bg-pink-300' : ''}
                          ${squareType === 'triple-letter' ? '!bg-blue-300' : ''}
                          ${squareType === 'double-letter' ? '!bg-blue-100' : ''}
                          ${isSelected ? 'ring-2 ring-blue-500' : ''}
                          cursor-pointer hover:bg-amber-200 transition-colors
                          aspect-square
                        `}
                        style={{
                          gridRow: rowIndex + 1,
                          gridColumn: colIndex + 1
                        }}
                      >
                        {cell && (
                          <>
                            <span className="absolute top-0 right-0 text-[8px] sm:text-[10px] font-normal pr-0.5 pt-0.5">
                              {LETTER_VALUES[cell] || 0}
                            </span>
                            <span>{cell}</span>
                          </>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Player Rack */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-2">Your Tiles</h2>
              <div className="flex space-x-2">
                {playerRack.map((tile, index) => (
                  <div
                    key={index}
                    onClick={() => handleRackClick(index)}
                    className={`
                      relative w-12 h-12 bg-amber-100 border-2 border-amber-300 rounded flex items-center justify-center 
                      text-xl font-bold cursor-pointer hover:bg-amber-200 transition-colors
                      ${selectedTile && 'tileIndex' in selectedTile && selectedTile.tileIndex === index ? 'ring-2 ring-blue-500' : ''}
                    `}
                  >
                    <span className="absolute top-0 right-1 text-xs font-normal">
                      {LETTER_VALUES[tile] || 0}
                    </span>
                    <span>{tile}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Game Controls */}
            <div className="flex space-x-4">
              <button
                onClick={submitWord}
                className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
              >
                Submit Word
              </button>
              <button
                onClick={skipTurn}
                className="bg-yellow-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-yellow-600 transition-colors"
                disabled={gameOver}
              >
                Skip Turn
              </button>
              <button
                onClick={exchangeTiles}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                disabled={letterBag.length === 0}
              >
                Exchange Tiles
              </button>
              <button
                onClick={endGame}
                className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-colors"
                disabled={gameOver}
              >
                {gameOver ? 'Game Over' : 'End Game'}
              </button>
            </div>
          </div>
        )}

        {/* Game Instructions */}
        {!gameStarted && (
          <div className="mt-12 max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-4">How to Play Scrabble</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Players take turns forming words on the board using their letter tiles.</li>
              <li>Words can be formed horizontally or vertically, but not diagonally.</li>
              <li>The first word must cover the center square (marked with ★).</li>
              <li>Each letter has a point value, and premium squares multiply letter or word scores.</li>
              <li>Score points by placing letters on premium squares to form valid words.</li>
              <li>Exchange tiles or skip your turn if needed.</li>
              <li>The game ends when all tiles have been drawn and one player uses all their tiles, or when both players pass twice in a row.</li>
            </ul>
          </div>
        )}
      </main>

      <footer className="text-center py-6 text-gray-600 text-sm">
        <p>Created with Next.js and TypeScript</p>
        <p className="mt-2">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </p>
      </footer>
      
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
    </div>
  );
}
