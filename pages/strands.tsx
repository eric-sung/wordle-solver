import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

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

const STRANDS_PUZZLE = {
  id: 1,
  title: 'Strands',
  grid: [
    ['C', 'A', 'T', 'C', 'H'],
    ['R', 'I', 'N', 'G', 'E'],
    ['B', 'A', 'T', 'H', 'T'],
    ['P', 'O', 'O', 'L', 'U'],
    ['S', 'W', 'I', 'M', 'S'],
  ],
  theme: 'Things you do at the pool',
  themeWords: [
    { text: 'CATCH', positions: [{row: 0, col: 0}, {row: 0, col: 1}, {row: 0, col: 2}, {row: 0, col: 3}, {row: 0, col: 4}] },
    { text: 'BATHE', positions: [{row: 2, col: 0}, {row: 2, col: 1}, {row: 2, col: 2}, {row: 2, col: 3}, {row: 1, col: 4}] },
    { text: 'SWIM', positions: [{row: 4, col: 0}, {row: 4, col: 1}, {row: 4, col: 2}, {row: 4, col: 3}] },
    { text: 'POOL', positions: [{row: 3, col: 0}, {row: 3, col: 1}, {row: 3, col: 2}, {row: 3, col: 3}] },
  ]
};

const StrandsGame = () => {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [selectedCells, setSelectedCells] = useState<{row: number, col: number}[]>([]);
  const [foundWords, setFoundWords] = useState<Word[]>([]);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');
  const [hintCount, setHintCount] = useState<number>(0);

  // Initialize the grid
  useEffect(() => {
    initializeGrid();
  }, []);

  const initializeGrid = () => {
    const newGrid: Cell[][] = [];
    for (let row = 0; row < STRANDS_PUZZLE.grid.length; row++) {
      const newRow: Cell[] = [];
      for (let col = 0; col < STRANDS_PUZZLE.grid[row].length; col++) {
        newRow.push({
          letter: STRANDS_PUZZLE.grid[row][col],
          isSelected: false,
          isFound: false,
          isHint: false
        });
      }
      newGrid.push(newRow);
    }
    setGrid(newGrid);
    setFoundWords(STRANDS_PUZZLE.themeWords.map(word => ({
      ...word,
      isFound: false
    })));
  };

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isFound) return;

    const lastSelected = selectedCells[selectedCells.length - 1];
    const isAdjacent = !lastSelected || 
      (Math.abs(row - lastSelected.row) <= 1 && 
       Math.abs(col - lastSelected.col) <= 1 &&
       !(row === lastSelected.row && col === lastSelected.col));

    if (!isAdjacent && selectedCells.length > 0) return;

    const isAlreadySelected = selectedCells.some(cell => cell.row === row && cell.col === col);
    
    if (isAlreadySelected && selectedCells.length > 1) {
      // If double clicking the last selected cell, submit the word
      if (selectedCells[selectedCells.length - 1].row === row && 
          selectedCells[selectedCells.length - 1].col === col &&
          selectedCells.length > 1) {
        checkWord();
      }
      return;
    }

    if (!isAlreadySelected) {
      setSelectedCells([...selectedCells, { row, col }]);
      
      const newGrid = grid.map((r, rIdx) =>
        r.map((cell, cIdx) => ({
          ...cell,
          isSelected: cell.isSelected || (rIdx === row && cIdx === col)
        }))
      );
      setGrid(newGrid);
    }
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
    initializeGrid();
    setSelectedCells([]);
    setMessage('');
    setHintCount(0);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Strands | Word Games</title>
        <meta name="description" content="Play Strands - A fun word search game" />
      </Head>

      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center my-6">Strands</h1>
        
        <div className="flex justify-between items-center mb-4">
          <button 
            onClick={() => setShowHelp(true)}
            className="text-blue-600 hover:underline"
          >
            How to play
          </button>
          <div className="text-lg font-medium">{STRANDS_PUZZLE.theme}</div>
        </div>

        {message && (
          <div className={`text-center p-2 mb-4 rounded ${
            message.includes('Not a theme word') ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {message}
          </div>
        )}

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
                onClick={clearSelection}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={getHint}
                className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors"
                disabled={foundWords.every(w => w.isFound)}
              >
                Hint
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

export default StrandsGame;
