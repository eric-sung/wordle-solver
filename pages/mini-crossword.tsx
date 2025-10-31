import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

type Cell = {
  value: string;
  number?: number;
  isBlack: boolean;
  isSelected: boolean;
  isAcross: boolean;
  isDown: boolean;
  userInput: string;
};

type Direction = 'across' | 'down';

type Clue = {
  number: number;
  clue: string;
  answer: string;
  row: number;
  col: number;
  direction: Direction;
};

// Sample mini crossword puzzle (5x5 grid)
const MINI_PUZZLE = {
  id: 1,
  title: 'Mini Crossword',
  author: 'NYT Games',
  date: '2023-10-31',
  grid: [
    ['H', 'E', 'L', 'L', 'O'],
    ['A', '', 'L', '', 'I'],
    ['P', 'I', 'E', 'C', 'E'],
    ['P', '', 'E', '', 'D'],
    ['Y', 'E', 'A', 'H', 'S']
  ],
  clues: {
    across: [
      { number: 1, clue: 'Greeting', answer: 'HELLO', row: 0, col: 0, direction: 'across' as const },
      { number: 4, clue: 'Portion', answer: 'PIECE', row: 2, col: 0, direction: 'across' as const },
      { number: 5, clue: 'Affirmative response', answer: 'YEAHS', row: 4, col: 0, direction: 'across' as const },
    ],
    down: [
      { number: 1, clue: 'Help', answer: 'HAPPY', row: 0, col: 0, direction: 'down' as const },
      { number: 2, clue: 'Chicago train', answer: 'ELBOW', row: 0, col: 1, direction: 'down' as const },
      { number: 3, clue: 'Lad', answer: 'LIE', row: 0, col: 2, direction: 'down' as const },
    ]
  }
};

const MiniCrossword = () => {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [currentClue, setCurrentClue] = useState<Clue | null>(null);
  const [completed, setCompleted] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(false);
  const [showIncorrect, setShowIncorrect] = useState<boolean>(false);

  // Initialize the grid
  useEffect(() => {
    initializeGrid();
  }, []);

  const initializeGrid = () => {
    const newGrid: Cell[][] = [];
    const { grid: puzzleGrid, clues } = MINI_PUZZLE;
    const numberPositions = new Map<string, number>();
    let clueNumber = 1;

    // Process clues to assign numbers
    [...clues.across, ...clues.down].forEach(clue => {
      const key = `${clue.row},${clue.col}`;
      if (!numberPositions.has(key)) {
        numberPositions.set(key, clueNumber++);
      }
    });

    // Create the grid
    for (let row = 0; row < puzzleGrid.length; row++) {
      const newRow: Cell[] = [];
      for (let col = 0; col < puzzleGrid[row].length; col++) {
        const cellValue = puzzleGrid[row][col];
        if (cellValue === '') {
          newRow.push({
            value: '',
            isBlack: true,
            isSelected: false,
            isAcross: false,
            isDown: false,
            userInput: ''
          });
        } else {
          const key = `${row},${col}`;
          const number = numberPositions.get(key);
          const isAcross = clues.across.some(c => 
            c.row === row && c.col <= col && col < c.col + c.answer.length
          );
          const isDown = clues.down.some(c => 
            c.col === col && c.row <= row && row < c.row + c.answer.length
          );

          newRow.push({
            value: cellValue,
            number: number,
            isBlack: false,
            isSelected: false,
            isAcross,
            isDown,
            userInput: ''
          });
        }
      }
      newGrid.push(newRow);
    }
    setGrid(newGrid);
    // Select first cell
    if (newGrid[0] && !newGrid[0][0].isBlack) {
      handleCellClick(0, 0);
    }
  };

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isBlack) return;

    const newGrid = grid.map((r, rIdx) =>
      r.map((cell, cIdx) => ({
        ...cell,
        isSelected: rIdx === row && cIdx === col,
      }))
    );

    setGrid(newGrid);
    setSelectedCell({ row, col });
    
    // Find the current clue
    const clue = findClue(row, col, direction);
    if (clue) setCurrentClue(clue);
  };

  const findClue = (row: number, col: number, dir: Direction): Clue | null => {
    let foundClue: Clue | null = null;
    (Object.keys(MINI_PUZZLE.clues) as Direction[]).some(dir => {
      const found = MINI_PUZZLE.clues[dir].find(clue => {
        if (dir === 'across') {
          return clue.row === row && col >= clue.col && col < clue.col + clue.answer.length;
        } else {
          return clue.col === col && row >= clue.row && row < clue.row + clue.answer.length;
        }
      });
      
      if (found) {
        foundClue = { ...found, direction: dir };
        return true;
      }
      return false;
    });
    return foundClue;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!selectedCell) return;
    
    const { row, col } = selectedCell;
    const key = e.key.toUpperCase();
    
    // Handle letter input
    if (/^[A-Z]$/.test(key)) {
      const newGrid = [...grid];
      newGrid[row][col].userInput = key;
      setGrid(newGrid);
      
      // Move to next cell
      moveToNextCell(row, col);
      checkCompletion();
    }
    // Handle backspace/delete
    else if (e.key === 'Backspace' || e.key === 'Delete') {
      const newGrid = [...grid];
      newGrid[row][col].userInput = '';
      setGrid(newGrid);
    }
    // Handle arrow keys
    else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      let newRow = row;
      let newCol = col;
      
      switch (e.key) {
        case 'ArrowUp':
          newRow = Math.max(0, row - 1);
          break;
        case 'ArrowDown':
          newRow = Math.min(grid.length - 1, row + 1);
          break;
        case 'ArrowLeft':
          newCol = Math.max(0, col - 1);
          break;
        case 'ArrowRight':
          newCol = Math.min(grid[0].length - 1, col + 1);
          break;
      }
      
      if (newRow !== row || newCol !== col) {
        handleCellClick(newRow, newCol);
      }
    }
    // Toggle direction with space or enter
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const newDirection = direction === 'across' ? 'down' : 'across';
      setDirection(newDirection);
      
      // Update current clue when toggling direction
      const clue = findClue(row, col, newDirection);
      if (clue) setCurrentClue(clue);
    }
  };

  const moveToNextCell = (row: number, col: number) => {
    let newRow = row;
    let newCol = col;
    
    if (direction === 'across') {
      newCol = (col + 1) % grid[0].length;
      if (newCol === 0) newRow = (row + 1) % grid.length;
    } else {
      newRow = (row + 1) % grid.length;
      if (newRow === 0) newCol = (col + 1) % grid[0].length;
    }
    
    // Skip black cells
    while (newRow < grid.length && grid[newRow][newCol].isBlack) {
      if (direction === 'across') {
        newCol++;
        if (newCol >= grid[0].length) {
          newCol = 0;
          newRow++;
        }
      } else {
        newRow++;
        if (newRow >= grid.length) {
          newRow = 0;
          newCol++;
        }
      }
    }
    
    if (newRow < grid.length && newCol < grid[0].length) {
      handleCellClick(newRow, newCol);
    }
  };

  const checkCompletion = useCallback(() => {
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const cell = grid[row][col];
        if (!cell.isBlack && cell.userInput !== cell.value) {
          return false;
        }
      }
    }
    setCompleted(true);
    return true;
  }, [grid]);

  const handleClueClick = (clue: Clue) => {
    setDirection(clue.direction);
    handleCellClick(clue.row, clue.col);
  };

  const toggleCheck = () => {
    if (checking) {
      setShowIncorrect(false);
    } else {
      setShowIncorrect(true);
    }
    setChecking(!checking);
  };

  const revealCell = () => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    const newGrid = [...grid];
    newGrid[row][col].userInput = newGrid[row][col].value;
    setGrid(newGrid);
    checkCompletion();
  };

  const revealPuzzle = () => {
    const newGrid = grid.map(row =>
      row.map(cell => ({
        ...cell,
        userInput: cell.isBlack ? '' : cell.value,
      }))
    );
    setGrid(newGrid);
    setCompleted(true);
  };

  const resetPuzzle = () => {
    const newGrid = grid.map(row =>
      row.map(cell => ({
        ...cell,
        userInput: '',
      }))
    );
    setGrid(newGrid);
    setCompleted(false);
    setChecking(false);
    setShowIncorrect(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Mini Crossword | Word Games</title>
        <meta name="description" content="Play Mini Crossword - A fun word puzzle game" />
      </Head>

      <header className="bg-blue-600 text-white p-4">
        <div className="container mx-auto flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold">Word Games</Link>
          <nav>
            <ul className="flex space-x-4">
              <li><button onClick={() => setShowHelp(true)} className="hover:underline">Help</button></li>
            </ul>
          </nav>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <h1 className="text-3xl font-bold text-center my-6">Mini Crossword</h1>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Game Board */}
          <div className="flex-1 flex flex-col items-center">
            <div 
              className="grid grid-cols-5 gap-0 border-2 border-gray-800 bg-white shadow-lg"
              style={{ width: 'fit-content' }}
              onKeyDown={handleKeyDown}
              tabIndex={0}
            >
              {grid.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`
                      w-12 h-12 flex items-center justify-center relative
                      border border-gray-300
                      ${cell.isSelected ? 'bg-blue-100' : ''}
                      ${cell.isBlack ? 'bg-black' : 'bg-white'}
                      ${cell.userInput && cell.userInput !== cell.value && showIncorrect ? 'bg-red-100' : ''}
                      ${(rowIndex === 0 || grid[rowIndex - 1][colIndex].isBlack) && !cell.isBlack ? 'border-t-2 border-t-gray-800' : ''}
                      ${(colIndex === 0 || row[colIndex - 1].isBlack) && !cell.isBlack ? 'border-l-2 border-l-gray-800' : ''}
                      ${cell.isBlack ? 'border-r-2 border-b-2 border-gray-800' : ''}
                    `}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                  >
                    {!cell.isBlack && (
                      <>
                        {cell.number && (
                          <span className="absolute top-0 left-0 text-xs p-0.5 text-gray-600">
                            {cell.number}
                          </span>
                        )}
                        <span className={`text-xl font-bold ${cell.userInput ? 'text-blue-700' : 'text-transparent'}`}>
                          {cell.userInput || '.'}
                        </span>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Controls */}
            <div className="mt-6 flex flex-wrap justify-center gap-4">
              <button
                onClick={() => setDirection(d => d === 'across' ? 'down' : 'across')}
                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
              >
                {direction === 'across' ? 'Switch to Down' : 'Switch to Across'}
              </button>
              <button
                onClick={toggleCheck}
                className={`px-4 py-2 ${checking ? 'bg-yellow-500' : 'bg-gray-500'} text-white rounded hover:bg-opacity-90 transition-colors`}
              >
                {checking ? 'Hide Mistakes' : 'Check'}
              </button>
              <button
                onClick={revealCell}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
              >
                Reveal Cell
              </button>
              <button
                onClick={revealPuzzle}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                Reveal Puzzle
              </button>
              <button
                onClick={resetPuzzle}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
              >
                New Game
              </button>
            </div>
          </div>

          {/* Clues */}
          <div className="w-full md:w-80 space-y-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">
                {direction === 'across' ? 'Across' : 'Down'}
              </h2>
              <ul className="space-y-2">
                {MINI_PUZZLE.clues[direction].map((clue) => (
                  <li
                    key={`${clue.direction}-${clue.number}`}
                    className={`p-2 rounded cursor-pointer ${
                      currentClue?.number === clue.number && currentClue?.direction === clue.direction
                        ? 'bg-blue-100 font-medium'
                        : 'hover:bg-gray-100'
                    }`}
                    onClick={() => handleClueClick(clue)}
                  >
                    <span className="font-bold">{clue.number}.</span> {clue.clue}
                  </li>
                ))}
              </ul>
            </div>

            {completed && (
              <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded">
                <p className="font-bold">Puzzle Complete! 🎉</p>
                <p>Great job! You've solved the puzzle!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">How to Play Mini Crossword</h2>
                <button 
                  onClick={() => setShowHelp(false)}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  &times;
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">Objective</h3>
                  <p>Fill in the white squares with letters to form words based on the given clues.</p>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg">Controls</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Click</strong> on a square to select it</li>
                    <li><strong>Type</strong> a letter to fill in the selected square</li>
                    <li>Use <strong>arrow keys</strong> to move between squares</li>
                    <li>Press <strong>Space</strong> or <strong>Enter</strong> to switch between Across and Down</li>
                    <li>Click on a clue to jump to that word</li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-semibold text-lg">Tools</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Check</strong>: Highlights incorrect letters in red</li>
                    <li><strong>Reveal Cell</strong>: Shows the correct letter in the selected square</li>
                    <li><strong>Reveal Puzzle</strong>: Shows the solution to the entire puzzle</li>
                    <li><strong>New Game</strong>: Starts a new puzzle</li>
                  </ul>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <button
                  onClick={() => setShowHelp(false)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
                >
                  Got it!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MiniCrossword;
