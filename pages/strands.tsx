import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

type Letter = {
  char: string;
  selected: boolean;
  isHint: boolean;
};

type Word = {
  text: string;
  found: boolean;
  isTheme: boolean;
};

const GRID_SIZE = 6;
const THEME_WORDS = [
  'BREAD', 'CROISSANT', 'BAGEL', 'DONUT', 'MUFFIN', 'TOAST'
];

const StrandsGame = () => {
  const [grid, setGrid] = useState<Letter[][]>([]);
  const [selectedLetters, setSelectedLetters] = useState<[number, number][]>([]);
  const [foundWords, setFoundWords] = useState<Word[]>(
    THEME_WORDS.map(word => ({
      text: word,
      found: false,
      isTheme: true
    }))
  );
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [showVictory, setShowVictory] = useState(false);

  // Initialize the game board
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Create a grid with random letters
    const newGrid: Letter[][] = [];
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    
    for (let i = 0; i < GRID_SIZE; i++) {
      const row: Letter[] = [];
      for (let j = 0; j < GRID_SIZE; j++) {
        row.push({
          char: letters[Math.floor(Math.random() * letters.length)],
          selected: false,
          isHint: false
        });
      }
      newGrid.push(row);
    }

    // Place theme words in the grid
    THEME_WORDS.forEach(word => {
      const direction = Math.random() > 0.5 ? 'horizontal' : 'vertical';
      placeWordInGrid(newGrid, word, direction);
    });

    setGrid(newGrid);
    setSelectedLetters([]);
    setFoundWords(THEME_WORDS.map(word => ({
      text: word,
      found: false,
      isTheme: true
    })));
    setHintsUsed(0);
    setShowVictory(false);
  };

  const placeWordInGrid = (grid: Letter[][], word: string, direction: 'horizontal' | 'vertical') => {
    const wordLength = word.length;
    let placed = false;
    
    while (!placed) {
      const startRow = Math.floor(Math.random() * (GRID_SIZE - (direction === 'vertical' ? wordLength : 0)));
      const startCol = Math.floor(Math.random() * (GRID_SIZE - (direction === 'horizontal' ? wordLength : 0)));
      
      let canPlace = true;
      
      // Check if we can place the word here
      for (let i = 0; i < wordLength; i++) {
        const row = direction === 'vertical' ? startRow + i : startRow;
        const col = direction === 'horizontal' ? startCol + i : startCol;
        
        if (grid[row][col].char !== word[i] && grid[row][col].char !== ' ') {
          canPlace = false;
          break;
        }
      }
      
      if (canPlace) {
        // Place the word
        for (let i = 0; i < wordLength; i++) {
          const row = direction === 'vertical' ? startRow + i : startRow;
          const col = direction === 'horizontal' ? startCol + i : startCol;
          
          grid[row][col] = {
            char: word[i],
            selected: false,
            isHint: true
          };
        }
        placed = true;
      }
    }
  };

  const handleLetterClick = (row: number, col: number) => {
    if (showVictory) return;
    
    const lastSelected = selectedLetters[selectedLetters.length - 1];
    const isAdjacent = !lastSelected || (
      Math.abs(lastSelected[0] - row) <= 1 && 
      Math.abs(lastSelected[1] - col) <= 1 &&
      !(lastSelected[0] === row && lastSelected[1] === col)
    );

    if (!isAdjacent && selectedLetters.length > 0) return;

    const isAlreadySelected = selectedLetters.some(([r, c]) => r === row && c === col);
    
    if (isAlreadySelected) {
      // Deselect this letter and all letters after it
      const index = selectedLetters.findIndex(([r, c]) => r === row && c === col);
      if (index !== -1) {
        setSelectedLetters(selectedLetters.slice(0, index));
      }
    } else {
      setSelectedLetters([...selectedLetters, [row, col]]);
    }
  };

  const checkWord = () => {
    if (selectedLetters.length < 3) {
      setSelectedLetters([]);
      return;
    }

    const word = selectedLetters
      .map(([row, col]) => grid[row][col].char)
      .join('');

    const foundWordIndex = foundWords.findIndex(w => 
      w.text === word || w.text === word.split('').reverse().join('')
    );

    if (foundWordIndex !== -1 && !foundWords[foundWordIndex].found) {
      const newFoundWords = [...foundWords];
      newFoundWords[foundWordIndex].found = true;
      setFoundWords(newFoundWords);
      
      // Mark letters as found
      const newGrid = grid.map(row => [...row]);
      selectedLetters.forEach(([row, col]) => {
        newGrid[row][col].selected = true;
      });
      setGrid(newGrid);
      
      // Check for victory
      if (newFoundWords.every(w => w.found)) {
        setShowVictory(true);
      }
    }
    
    setSelectedLetters([]);
  };

  const useHint = () => {
    if (hintsUsed >= 3 || showVictory) return;
    
    const remainingWords = foundWords.filter(w => !w.found);
    if (remainingWords.length === 0) return;
    
    const randomWord = remainingWords[Math.floor(Math.random() * remainingWords.length)];
    setHintsUsed(hintsUsed + 1);
    
    // Find and highlight the first letter of the word
    const targetChar = randomWord.text[0];
    const newGrid = grid.map(row => [...row]);
    
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (newGrid[i][j].char === targetChar && newGrid[i][j].isHint && !newGrid[i][j].selected) {
          newGrid[i][j].selected = true;
          setGrid(newGrid);
          return;
        }
      }
    }
  };

  // Check if we should submit the current selection
  useEffect(() => {
    if (selectedLetters.length > 0) {
      const timer = setTimeout(() => {
        checkWord();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [selectedLetters]);

  const renderGrid = () => {
    return (
      <div className="grid grid-cols-6 gap-1 bg-blue-50 p-2 rounded-lg">
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const isSelected = selectedLetters.some(([r, c]) => r === rowIndex && c === colIndex);
            const isLastSelected = selectedLetters.length > 0 && 
              selectedLetters[selectedLetters.length - 1][0] === rowIndex && 
              selectedLetters[selectedLetters.length - 1][1] === colIndex;
            
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`
                  w-12 h-12 flex items-center justify-center text-2xl font-bold rounded cursor-pointer
                  ${cell.selected ? 'bg-yellow-200' : isSelected ? 'bg-blue-200' : 'bg-white'}
                  ${isLastSelected ? 'ring-2 ring-blue-500' : ''}
                  transition-colors duration-200
                `}
                onClick={() => handleLetterClick(rowIndex, colIndex)}
              >
                {cell.char}
              </div>
            );
          })
        )}
      </div>
    );
  };

  const renderWordList = () => {
    return (
      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Theme Words:</h3>
        <div className="grid grid-cols-2 gap-2">
          {foundWords.map((word, index) => (
            <div 
              key={index}
              className={`p-2 rounded ${word.found ? 'line-through text-gray-500' : 'font-medium'}`}
            >
              {word.found ? word.text : '?'}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>NYT Strands - Wordle Solver</title>
        <meta name="description" content="Play the NYT Strands game" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-6">NYT Strands</h1>
        
        <div className="flex justify-center mb-6">
          <button
            onClick={() => setShowRules(!showRules)}
            className="text-blue-600 hover:underline"
          >
            {showRules ? 'Hide Rules' : 'How to Play'}
          </button>
        </div>

        {showRules && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-white rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-2">How to Play Strands</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Find theme words that have something in common.</li>
              <li>Tap and drag or click letters to select a word.</li>
              <li>Words can go in any direction and share letters.</li>
              <li>Selected letters will be highlighted in blue.</li>
              <li>Find all theme words to win!</li>
              <li>Use the hint button if you're stuck (max 3 hints per game).</li>
            </ul>
          </div>
        )}

        <div className="flex flex-col items-center">
          <div className="mb-4">
            <span className="font-medium">Hints used: </span>
            <span>{hintsUsed}/3</span>
          </div>
          
          {renderGrid()}
          
          <div className="mt-6 flex space-x-4">
            <button
              onClick={useHint}
              disabled={hintsUsed >= 3 || showVictory}
              className={`px-4 py-2 rounded-md ${
                hintsUsed >= 3 || showVictory
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              Get a Hint
            </button>
            <button
              onClick={initializeGame}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md"
            >
              New Game
            </button>
          </div>
          
          {renderWordList()}
          
          {showVictory && (
            <div className="mt-6 p-4 bg-green-100 text-green-800 rounded-lg text-center">
              <h2 className="text-2xl font-bold mb-2">Congratulations! 🎉</h2>
              <p>You've found all the theme words!</p>
              <button
                onClick={initializeGame}
                className="mt-4 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md"
              >
                Play Again
              </button>
            </div>
          )}
          
          <div className="mt-8">
            <Link href="/" className="text-blue-600 hover:underline">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StrandsGame;
