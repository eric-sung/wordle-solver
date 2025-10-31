import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';

type PipValue = 1 | 2 | 3 | 4 | 5 | 6 | null;
type Board = (PipValue | null)[][];

const GRID_SIZE = 6;
const MAX_PIPS = 6;

const PipsGame = () => {
  const [board, setBoard] = useState<Board>(
    Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null))
  );
  const [selectedNumber, setSelectedNumber] = useState<PipValue>(1);
  const [isComplete, setIsComplete] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // Check if the board is complete and valid
  useEffect(() => {
    const isBoardComplete = board.every(row => row.every(cell => cell !== null));
    if (isBoardComplete) {
      // Check if all rows and columns have unique numbers 1-6
      const isValid = checkBoardValidity();
      setIsComplete(isValid);
    } else {
      setIsComplete(false);
    }
  }, [board]);

  const checkBoardValidity = (): boolean => {
    // Check rows
    for (let i = 0; i < GRID_SIZE; i++) {
      const row = board[i];
      const rowNumbers = row.filter(Boolean) as number[];
      if (new Set(rowNumbers).size !== rowNumbers.length) {
        return false;
      }
    }

    // Check columns
    for (let j = 0; j < GRID_SIZE; j++) {
      const column = board.map(row => row[j]);
      const columnNumbers = column.filter(Boolean) as number[];
      if (new Set(columnNumbers).size !== columnNumbers.length) {
        return false;
      }
    }

    return true;
  };

  const handleCellClick = (row: number, col: number) => {
    if (isComplete) return;

    setBoard(prevBoard => {
      const newBoard = JSON.parse(JSON.stringify(prevBoard));
      newBoard[row][col] = newBoard[row][col] === selectedNumber ? null : selectedNumber;
      return newBoard;
    });
  };

  const clearBoard = () => {
    setBoard(Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(null)));
    setIsComplete(false);
  };

  const renderNumberButtons = () => {
    return Array.from({ length: MAX_PIPS }, (_, i) => i + 1).map(num => (
      <button
        key={num}
        className={`px-4 py-2 mx-1 rounded-md ${
          selectedNumber === num
            ? 'bg-blue-600 text-white'
            : 'bg-gray-200 hover:bg-gray-300'
        }`}
        onClick={() => setSelectedNumber(num as PipValue)}
      >
        {num}
      </button>
    ));
  };

  const renderPip = (count: number) => {
    const dots = [];
    for (let i = 0; i < count; i++) {
      dots.push(<div key={i} className="w-1 h-1 bg-black rounded-full"></div>);
    }
    return dots;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>NYT Pips Game - Wordle Solver</title>
        <meta name="description" content="Play the NYT Pips game" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-8">NYT Pips Game</h1>
        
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
            <h2 className="text-xl font-semibold mb-2">How to Play Pips</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Fill in the grid with numbers from 1 to 6.</li>
              <li>Each number represents a die face (1-6 pips).</li>
              <li>Numbers cannot repeat in any row or column.</li>
              <li>Click a cell to place the selected number, click again to remove.</li>
              <li>Change the selected number using the buttons below the grid.</li>
            </ul>
          </div>
        )}

        <div className="flex justify-center mb-6">
          <div className="grid grid-cols-6 gap-1 bg-black p-1 rounded-lg">
            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={`w-12 h-12 flex items-center justify-center rounded cursor-pointer ${
                    isComplete ? 'bg-green-100' : 'bg-white hover:bg-gray-100'
                  }`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                >
                  {cell && (
                    <div className="grid grid-cols-2 gap-1 p-1 w-8 h-8">
                      {renderPip(cell)}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex justify-center mb-6">
          <div className="flex space-x-2">
            {renderNumberButtons()}
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={clearBoard}
            className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
          >
            Clear Board
          </button>
        </div>

        {isComplete && (
          <div className="mt-6 text-center">
            <p className="text-green-600 font-semibold text-xl">
              Congratulations! You've completed the puzzle! 🎉
            </p>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/" className="text-blue-600 hover:underline">
            ← Back to Home
          </Link>
        </div>
      </main>
    </div>
  );
};

export default PipsGame;
