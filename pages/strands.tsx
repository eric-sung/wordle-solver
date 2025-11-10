import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { getRandomPuzzle } from '../data/strandsPuzzles';
import { GetServerSideProps } from 'next';

type Cell = {
  letter: string;
  isSelected: boolean;
  isFound: boolean;
  isHint: boolean;
};

type Word = {
  text: string;
  isFound: boolean;
  positions: { row: number; col: number }[];
};

interface StrandsGameProps {
  initialPuzzle: any;
}

const StrandsGame = ({ initialPuzzle }: StrandsGameProps) => {
  const [puzzle, setPuzzle] = useState(initialPuzzle);
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [selectedCells, setSelectedCells] = useState<{row: number, col: number}[]>([]);
  const [foundWords, setFoundWords] = useState<Word[]>([]);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [hintCount, setHintCount] = useState<number>(0);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  // Initialize the grid
  useEffect(() => {
    initializeGrid();
    // Reset game state when puzzle changes
    setSelectedCells([]);
    // setFoundWords([]);
    setMessage('');
    setHintCount(0);
  }, [puzzle]);

  const initializeGrid = () => {
    const newGrid: Cell[][] = [];
    for (let row = 0; row < puzzle.grid.length; row++) {
      const newRow: Cell[] = [];
      for (let col = 0; col < puzzle.grid[row].length; col++) {
        newRow.push({
          letter: puzzle.grid[row][col],
          isSelected: false,
          isFound: false,
          isHint: false
        });
      }
      newGrid.push(newRow);
    }
    setGrid(newGrid);
    setFoundWords(puzzle.themeWords.map((word: { text: string; positions: { row: number; col: number }[]; row?: number; col?: number }) => ({
      ...word,
      isFound: false
    })));
  };

  const handleCellClick = (row: number, col: number) => {
    const isAlreadySelected = selectedCells.some(cell => cell.row === row && cell.col === col);
    
    if (isAlreadySelected) {
      // If clicking the last selected cell and we have at least 2 cells selected, submit the word
      if (selectedCells.length > 1 && 
          selectedCells[selectedCells.length - 1].row === row && 
          selectedCells[selectedCells.length - 1].col === col) {
        checkWord();
      }
      return;
    }

    // Allow selection of any cell, including found (blue) ones
    setSelectedCells([...selectedCells, { row, col }]);
    
    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => ({
        ...cell,
        isSelected: cell.isSelected || (rIdx === row && cIdx === col)
      }))
    );
    setGrid(newGrid);
  };

  const checkWord = useCallback(() => {
    if (selectedCells.length < 3) {
      setMessage('Word too short!');
      clearSelection();
      return;
    }

    const word = selectedCells
      .map(({ row, col }) => grid[row][col].letter)
      .join('');

    console.log(word);

    const matchedWord = foundWords.find(
      w => w.text === word && !w.isFound
    );

    if (matchedWord) {
      // Mark word as found
      const newFoundWords = foundWords.map(w => 
        w.text === word ? { ...w, isFound: true } : w
      );
      setFoundWords(newFoundWords);

      // Update grid with found word
      const newGrid = [...grid];
      selectedCells.forEach(({ row, col }) => {
        newGrid[row][col].isFound = true;
      });
      setGrid(newGrid);
      
      setMessage(`Found: ${word}!`);
      
      // Check if all words are found
      if (newFoundWords.every(w => w.isFound)) {
        setMessage('Puzzle Complete! 🎉');
        setShowSuccess(true);
      }
    } else {
      setMessage('Not a theme word. Try again!');
    }

    clearSelection();
  }, [selectedCells, grid, foundWords]);

  const clearSelection = () => {
    const newGrid = grid.map(row =>
      row.map(cell => ({
        ...cell,
        isSelected: false
      }))
    );
    setGrid(newGrid);
    setSelectedCells([]);
  };

  const getHint = () => {
    const unfoundWord = foundWords.find(w => !w.isFound);
    if (!unfoundWord) return;

    // Show one letter from the word as a hint
    const hintPosition = unfoundWord.positions[hintCount % unfoundWord.positions.length];
    
    const newGrid = [...grid];
    newGrid[hintPosition.row][hintPosition.col].isHint = true;
    setGrid(newGrid);
    
    setHintCount(hintCount + 1);
    setMessage(`Hint: Letter ${hintCount + 1} of "${unfoundWord.text}" is highlighted`);
  };

  const resetGame = () => {
    const newPuzzle = getRandomPuzzle();
    setPuzzle(newPuzzle);
    setSelectedCells([]);
    setMessage('');
    setHintCount(0);
    setShowSuccess(false);
    initializeGrid();
  };


  return (
    <div className="min-h-screen bg-gray-100">
      {/* <Head>
        <title>Strands - Word Search Game</title>
        <meta name="description" content="Play Strands, a word search game" />
      </Head> */}

      <header className="text-center mb-6 relative">
          <div className="relative w-full">
            <div className="flex flex-col items-center gap-1">
              <h1 className="text-3xl font-bold text-gray-800">Strands</h1>
              <p className="text-sm text-gray-500">
                {puzzle.theme}
              </p>
            </div>
            <button 
              onClick={() => setShowHelp(true)}
              className="absolute top-0 right-0 w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center text-base font-bold hover:bg-gray-300 transition-colors"
              aria-label="How to play"
            >
              ?
            </button>
          </div>
        </header>

      <main className="container mx-auto p-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Game Board */}
          <div className="flex-1 flex flex-col items-center">
            <div 
              className="grid grid-cols-5 gap-0 border-2 border-gray-800 bg-white shadow-lg select-none"
              style={{ width: 'fit-content' }}
            >
              {grid.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      w-12 h-12 flex items-center justify-center text-xl font-bold cursor-pointer
                      border border-gray-200
                      ${cell.isSelected ? 'bg-yellow-200' : ''}
                      ${cell.isFound ? 'bg-blue-100' : ''}
                      ${cell.isHint ? 'bg-yellow-400' : ''}
                      hover:bg-gray-100
                      transition-colors
                    `}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    onDoubleClick={() => {
                      if (selectedCells.length > 1 && 
                          selectedCells[selectedCells.length - 1].row === rowIndex && 
                          selectedCells[selectedCells.length - 1].col === colIndex) {
                        checkWord();
                      }
                    }}
                  >
                    {cell.letter}
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 flex gap-4">
              <button
                onClick={checkWord}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                Submit
              </button>
              
              <button
                onClick={resetGame}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                New Game
              </button>
            </div>
          </div>

          {/* Found Words */}
          <div className="md:w-64">
            <h2 className="text-xl font-bold mb-4">Theme Words</h2>
           
            <ul className="space-y-2">
              {foundWords.map((word, index) => (
                <li 
                  key={index}
                  className={`p-2 rounded ${word.isFound ? 'bg-blue-100' : 'bg-gray-100'}`}
                >
                  {word.isFound ? word.text : '?'}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-lg max-w-md w-full mx-4">
            <div className="text-center">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-green-600 mb-2">Puzzle Complete!</h2>
              <p className="text-gray-700 mb-6">You've found all the theme words!</p>
              <button
                onClick={resetGame}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full"
              >
                Play Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">How to Play Strands</h2>
            <div className="space-y-4">
              <p>Find theme words to fill the board.</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>Theme words stay highlighted in blue when found.</li>
                <li>Drag or tap letters to create words.</li>
                <li>When tapping, double tap the last letter to submit.</li>
                <li>Theme words fill the board entirely.</li>
                <li>No theme words overlap.</li>
              </ul>
              <p className="text-sm text-gray-600">
                Based on NYT Strands game.
              </p>
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Got it!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const getServerSideProps: GetServerSideProps = async () => {
  // Get a random puzzle on the server side
  const initialPuzzle = getRandomPuzzle();
  
  return {
    props: {
      initialPuzzle,
    },
  };
};

export default StrandsGame;
