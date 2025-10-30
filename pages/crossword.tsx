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
          <h2 className="text-2xl font-bold">How to Play Crossword</h2>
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
            <p>Fill in the white squares with letters to form words based on the given clues. Words can go across or down in the grid.</p>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">How to Play</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Select a cell:</strong> Click on any white square to select it</li>
              <li><strong>Type letters:</strong> Start typing to fill in the selected cell</li>
              <li><strong>Navigate:</strong> Use arrow keys to move between cells</li>
              <li><strong>Switch direction:</strong> Press Tab or click the Across/Down buttons to change direction</li>
              <li><strong>Use clues:</strong> Click on a clue to jump to its position in the grid</li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold text-lg">Controls</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li><strong>Reveal Letter:</strong> Shows the correct letter in the current cell</li>
              <li><strong>Reveal Word:</strong> Shows the entire current word</li>
              <li><strong>Reset:</strong> Clears all your answers and starts over</li>
              <li><strong>Across/Down:</strong> Switch between horizontal and vertical words</li>
            </ul>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Tips</h3>
            <ul className="list-disc pl-5 space-y-2 text-blue-700">
              <li>Start with the shorter words first</li>
              <li>Look for words with unique letter patterns</li>
              <li>Use the crossing letters to help solve more challenging clues</li>
              <li>Don't be afraid to use the reveal options if you get stuck!</li>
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

// Sample crossword puzzle data
const SAMPLE_PUZZLE = {
  id: 1,
  title: 'Sample Crossword',
  author: 'Crossword Creator',
  date: '2023-10-30',
  grid: [
    ['H', 'E', 'L', 'L', 'O', '', 'W', 'O', 'R', 'L', 'D'],
    ['', '', 'L', '', '', '', 'O', '', '', '', ''],
    ['C', 'O', 'D', 'E', '', 'P', 'U', 'Z', 'Z', 'L', 'E'],
    ['', '', 'E', '', '', 'Y', '', '', '', '', ''],
    ['R', 'E', 'A', 'C', 'T', '', 'N', 'E', 'X', 'T', 'J', 'S'],
    ['', '', 'M', '', '', 'O', '', 'X', '', '', ''],
    ['J', 'A', 'V', 'A', 'S', 'C', 'R', 'I', 'P', 'T'],
    ['', '', 'S', '', '', 'K', '', 'T', '', '', ''],
    ['T', 'Y', 'P', 'E', 'S', 'C', 'R', 'I', 'P', 'T'],
  ],
  clues: {
    across: [
      { number: 1, clue: 'A common greeting', answer: 'HELLO', row: 0, col: 0 },
      { number: 6, clue: 'Our planet', answer: 'WORLD', row: 0, col: 6 },
      { number: 7, clue: 'What programmers write', answer: 'CODE', row: 2, col: 0 },
      { number: 8, clue: 'A challenging problem to solve', answer: 'PUZZLE', row: 2, col: 5 },
      { number: 9, clue: 'Popular JavaScript library', answer: 'REACT', row: 4, col: 0 },
      { number: 10, clue: 'JavaScript framework by Vercel', answer: 'NEXTJS', row: 4, col: 6 },
      { number: 11, clue: 'The language of the web', answer: 'JAVASCRIPT', row: 6, col: 0 },
      { number: 12, clue: 'JavaScript with types', answer: 'TYPESCRIPT', row: 8, col: 0 },
    ],
    down: [
      { number: 1, clue: 'HTML, CSS, and JavaScript', answer: 'HTML', row: 0, col: 0 },
      { number: 2, clue: 'A programming language', answer: 'ELM', row: 0, col: 1 },
      { number: 3, clue: 'Document Object Model', answer: 'DOM', row: 0, col: 2 },
      { number: 4, clue: 'Cascading Style Sheets', answer: 'CSS', row: 0, col: 3 },
      { number: 5, clue: 'Object Oriented Programming', answer: 'OOP', row: 0, col: 4 },
      { number: 6, clue: 'Web development framework', answer: 'NODE', row: 0, col: 6 },
      { number: 7, clue: 'Package manager for JavaScript', answer: 'YARN', row: 2, col: 5 },
    ],
  },
};

type Cell = {
  value: string;
  number?: number;
  isBlack: boolean;
  isSelected: boolean;
  isAcross: boolean;
  isDown: boolean;
};

type Direction = 'across' | 'down';

type Clue = {
  number: number;
  clue: string;
  answer: string;
  row: number;
  col: number;
};

export default function Crossword() {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [currentClue, setCurrentClue] = useState<Clue | null>(null);
  const [showClueList, setShowClueList] = useState<boolean>(false);
  const [clueDirection, setClueDirection] = useState<Direction>('across');
  const [completed, setCompleted] = useState<boolean>(false);
  const [userInput, setUserInput] = useState<string[][]>([]);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  // Initialize the grid
  useEffect(() => {
    initializeGrid();
  }, []);

  const initializeGrid = () => {
    const newGrid: Cell[][] = [];
    const newUserInput: string[][] = [];
    const { grid: puzzleGrid, clues } = SAMPLE_PUZZLE;

    // Create number positions for clues
    const numberPositions = new Map<string, number>();
    let clueNumber = 1;

    // Process across clues
    for (const clue of clues.across) {
      const key = `${clue.row},${clue.col}`;
      if (!numberPositions.has(key)) {
        numberPositions.set(key, clueNumber++);
      }
    }

    // Process down clues
    for (const clue of clues.down) {
      const key = `${clue.row},${clue.col}`;
      if (!numberPositions.has(key)) {
        numberPositions.set(key, clueNumber++);
      }
    }

    // Create the grid
    for (let row = 0; row < puzzleGrid.length; row++) {
      const newRow: Cell[] = [];
      const newInputRow: string[] = [];
      for (let col = 0; col < puzzleGrid[row].length; col++) {
        const cellValue = puzzleGrid[row][col];
        if (cellValue === '') {
          newRow.push({
            value: '',
            isBlack: true,
            isSelected: false,
            isAcross: false,
            isDown: false,
          });
          newInputRow.push('');
        } else {
          const key = `${row},${col}`;
          const number = numberPositions.get(key);
          const isAcross = clues.across.some(
            (clue) => clue.row === row && clue.col <= col && col < clue.col + clue.answer.length
          );
          const isDown = clues.down.some(
            (clue) => clue.col === col && clue.row <= row && row < clue.row + clue.answer.length
          );

          newRow.push({
            value: cellValue,
            number,
            isBlack: false,
            isSelected: false,
            isAcross,
            isDown,
          });
          newInputRow.push('');
        }
      }
      newGrid.push(newRow);
      newUserInput.push([...newInputRow]);
    }

    setGrid(newGrid);
    setUserInput(newUserInput);
  };

  const handleCellClick = (row: number, col: number) => {
    if (grid[row][col].isBlack) return;

    const newGrid = [...grid];
    let newDirection = direction;
    let newSelectedCell = { row, col };

    // Toggle direction if clicking the same cell
    if (selectedCell && selectedCell.row === row && selectedCell.col === col) {
      newDirection = direction === 'across' ? 'down' : 'across';
      setDirection(newDirection);
    }

    // Find the current clue
    findAndSetCurrentClue(newSelectedCell.row, newSelectedCell.col, newDirection);

    // Update selected state
    for (let r = 0; r < newGrid.length; r++) {
      for (let c = 0; c < newGrid[r].length; c++) {
        newGrid[r][c].isSelected = false;
      }
    }

    // Highlight cells in the current word
    if (currentClue) {
      const { row: clueRow, col: clueCol, answer } = currentClue;
      const isAcross = newDirection === 'across';
      const length = answer.length;

      for (let i = 0; i < length; i++) {
        const r = isAcross ? clueRow : clueRow + i;
        const c = isAcross ? clueCol + i : clueCol;
        if (r < newGrid.length && c < newGrid[r].length) {
          newGrid[r][c].isSelected = true;
        }
      }
    }

    setSelectedCell(newSelectedCell);
    setGrid(newGrid);
  };

  const findAndSetCurrentClue = (row: number, col: number, dir: Direction) => {
    const { clues } = SAMPLE_PUZZLE;
    const clueList = dir === 'across' ? clues.across : clues.down;

    // Find the clue that contains this cell
    for (const clue of clueList) {
      const { row: clueRow, col: clueCol, answer } = clue;
      const isInClue =
        dir === 'across'
          ? row === clueRow && col >= clueCol && col < clueCol + answer.length
          : col === clueCol && row >= clueRow && row < clueRow + answer.length;

      if (isInClue) {
        setCurrentClue(clue);
        setDirection(dir);
        return;
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!selectedCell) return;

    const { row, col } = selectedCell;
    const newUserInput = [...userInput];
    let newRow = row;
    let newCol = col;

    if (e.key === 'Backspace') {
      if (userInput[row][col] === '') {
        // Move to the previous cell if current is empty
        if (direction === 'across') {
          newCol = Math.max(0, col - 1);
        } else {
          newRow = Math.max(0, row - 1);
        }
        newRow = newRow === row ? row : newRow;
        newCol = newCol === col ? col : newCol;
      }
      newUserInput[row][col] = '';
    } else if (e.key.match(/^[A-Za-z]$/)) {
      const letter = e.key.toUpperCase();
      newUserInput[row][col] = letter;

      // Move to the next cell
      if (direction === 'across') {
        newCol = Math.min(grid[row].length - 1, col + 1);
      } else {
        newRow = Math.min(grid.length - 1, row + 1);
      }

      // Skip black cells
      while (
        newRow < grid.length &&
        newCol < grid[newRow].length &&
        grid[newRow][newCol].isBlack
      ) {
        if (direction === 'across') {
          newCol++;
        } else {
          newRow++;
        }
      }

      // Check if we've completed the puzzle
      checkPuzzleCompletion();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const { row: newR, col: newC } = getNextCell(row, col, e.key);
      newRow = newR;
      newCol = newC;
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Toggle direction
      const newDir = direction === 'across' ? 'down' : 'across';
      setDirection(newDir);
      findAndSetCurrentClue(row, col, newDir);
      return;
    } else {
      return;
    }

    setUserInput(newUserInput);

    // Update selected cell and highlight
    if (newRow !== row || newCol !== col) {
      handleCellClick(newRow, newCol);
    }
  };

  const getNextCell = (row: number, col: number, key: string) => {
    switch (key) {
      case 'ArrowUp':
        return { row: Math.max(0, row - 1), col };
      case 'ArrowDown':
        return { row: Math.min(grid.length - 1, row + 1), col };
      case 'ArrowLeft':
        return { row, col: Math.max(0, col - 1) };
      case 'ArrowRight':
        return { row, col: Math.min(grid[row].length - 1, col + 1) };
      default:
        return { row, col };
    }
  };

  const checkPuzzleCompletion = () => {
    for (const clue of [...SAMPLE_PUZZLE.clues.across, ...SAMPLE_PUZZLE.clues.down]) {
      const { row, col, answer } = clue;
      const isAcross = SAMPLE_PUZZLE.clues.across.includes(clue);
      
      for (let i = 0; i < answer.length; i++) {
        const r = isAcross ? row : row + i;
        const c = isAcross ? col + i : col;
        
        if (r >= grid.length || c >= grid[r].length || 
            userInput[r][c]?.toUpperCase() !== answer[i]) {
          return false;
        }
      }
    }
    
    setCompleted(true);
    return true;
  };

  const renderClueList = (direction: Direction) => {
    const clues = direction === 'across' ? SAMPLE_PUZZLE.clues.across : SAMPLE_PUZZLE.clues.down;
    
    return (
      <div className="mt-4">
        <h3 className="text-lg font-semibold mb-2">{direction.toUpperCase()}</h3>
        <ul className="space-y-2">
          {clues.map((clue, index) => (
            <li 
              key={`${direction}-${index}`}
              className={`p-2 rounded cursor-pointer hover:bg-gray-100 ${
                currentClue === clue ? 'bg-blue-100' : ''
              }`}
              onClick={() => {
                setCurrentClue(clue);
                setDirection(direction);
                handleCellClick(clue.row, clue.col);
              }}
            >
              <span className="font-semibold">{clue.number}.</span> {clue.clue}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  const resetPuzzle = () => {
    const newUserInput = userInput.map(row => row.map(() => ''));
    setUserInput(newUserInput);
    setCompleted(false);
  };

  const revealLetter = () => {
    if (!currentClue) return;
    
    const { row, col, answer } = currentClue;
    const isAcross = direction === 'across';
    
    const newUserInput = [...userInput];
    const currentPos = isAcross 
      ? col - currentClue.col 
      : row - currentClue.row;
    
    if (currentPos >= 0 && currentPos < answer.length) {
      const r = isAcross ? row : currentClue.row + currentPos;
      const c = isAcross ? currentClue.col + currentPos : col;
      
      if (r < newUserInput.length && c < newUserInput[r].length) {
        newUserInput[r][c] = answer[currentPos];
        setUserInput(newUserInput);
        checkPuzzleCompletion();
      }
    }
  };

  const revealWord = () => {
    if (!currentClue) return;
    
    const { row, col, answer } = currentClue;
    const isAcross = direction === 'across';
    const newUserInput = [...userInput];
    
    for (let i = 0; i < answer.length; i++) {
      const r = isAcross ? row : row + i;
      const c = isAcross ? col + i : col;
      
      if (r < newUserInput.length && c < newUserInput[r].length) {
        newUserInput[r][c] = answer[i];
      }
    }
    
    setUserInput(newUserInput);
    checkPuzzleCompletion();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Head>
        <title>Crossword Puzzle | Word Games</title>
        <meta name="description" content="Play a fun crossword puzzle game" />
      </Head>

      <header className="bg-white shadow-sm py-4">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center">
            <h1 className="text-3xl font-bold text-gray-800">Crossword</h1>
            <button 
              onClick={() => setShowHelp(true)}
              className="ml-3 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-lg font-bold hover:bg-blue-200 transition-colors"
              aria-label="Show help"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          <div className="flex flex-col items-center">
            <div 
              className="bg-white p-6 rounded-xl shadow-lg inline-block"
              onKeyDown={handleKeyDown}
              tabIndex={0}
            >
              {grid.map((row, rowIndex) => (
                <div key={rowIndex} className="flex">
                  {row.map((cell, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={`
                        w-10 h-10 border flex items-center justify-center relative
                        ${cell.isBlack ? 'bg-black' : 'border-gray-300'}
                        ${cell.isSelected ? 'bg-blue-100' : 'bg-white'}
                        ${!cell.isBlack ? 'cursor-pointer' : ''}
                        ${cell.number ? 'pt-1 pl-1 items-start justify-start' : ''}
                      `}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                    >
                      {cell.number && (
                        <span className="absolute top-0 left-0 text-xs text-gray-500">
                          {cell.number}
                        </span>
                      )}
                      {!cell.isBlack && (
                        <input
                          type="text"
                          className={`
                            w-full h-full text-center font-bold text-lg bg-transparent
                            focus:outline-none focus:ring-1 focus:ring-blue-400
                            ${userInput[rowIndex]?.[colIndex] ? 'text-blue-700' : 'text-gray-800'}
                          `}
                          value={userInput[rowIndex]?.[colIndex] || ''}
                          onChange={() => {}} // To suppress React warning
                          maxLength={1}
                          onFocus={() => handleCellClick(rowIndex, colIndex)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Current clue */}
            {currentClue && (
              <div className="mt-6 p-4 bg-white rounded-lg shadow">
                <h3 className="font-semibold text-lg mb-2">
                  {direction.toUpperCase()} {currentClue.number}.
                </h3>
                <p>{currentClue.clue}</p>
              </div>
            )}

            {/* Controls */}
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <button
                onClick={() => setDirection('across')}
                className={`px-4 py-2 rounded ${
                  direction === 'across' ? 'bg-blue-600 text-white' : 'bg-gray-200'
                }`}
              >
                {direction === 'across' ? '➡️' : ''} Across
              </button>
              <button
                onClick={() => setDirection('down')}
                className={`px-4 py-2 rounded ${
                  direction === 'down' ? 'bg-blue-600 text-white' : 'bg-gray-200'
                }`}
              >
                {direction === 'down' ? '⬇️' : ''} Down
              </button>
              <button
                onClick={revealLetter}
                className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
              >
                Reveal Letter
              </button>
              <button
                onClick={revealWord}
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                Reveal Word
              </button>
              <button
                onClick={resetPuzzle}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Help modal */}
      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />

      {/* Completion modal */}
      {completed && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Puzzle Complete! 🎉</h2>
            <p className="mb-6">Congratulations! You've completed the crossword puzzle!</p>
            <div className="flex justify-end">
              <button
                onClick={() => setCompleted(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="py-4 border-t bg-white">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>© {new Date().getFullYear()} Word Games. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
