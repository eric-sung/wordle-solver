import { useState, useEffect } from 'react';
import Head from 'next/head';

type Cell = {
  value: number | null;
  isLocked: boolean;
  region: number;
};

type Domino = {
  id: number;
  values: [number, number];
  rotation: 0 | 90 | 180 | 270;
  position?: { row: number; col: number } | null;
  isPlaced: boolean;
};

type Region = {
  id: number;
  condition: {
    type: 'sum' | 'equal' | 'notEqual' | 'lessThan' | 'greaterThan';
    value: number;
  };
  cells: { row: number; col: number }[];
};

// Sample puzzle configuration
const SAMPLE_PUZZLE = {
  id: 1,
  size: { rows: 5, cols: 6 },
  regions: [
    {
      id: 1,
      condition: { type: 'sum', value: 5 },
      cells: [{row: 0, col: 0}, {row: 0, col: 1}]
    },
    {
      id: 2,
      condition: { type: 'equal', value: 0 },
      cells: [{row: 0, col: 2}, {row: 0, col: 3}]
    },
    {
      id: 3,
      condition: { type: 'notEqual', value: 0 },
      cells: [{row: 0, col: 4}, {row: 1, col: 4}]
    },
    {
      id: 4,
      condition: { type: 'lessThan', value: 8 },
      cells: [{row: 2, col: 0}, {row: 2, col: 1}]
    },
    {
      id: 5,
      condition: { type: 'greaterThan', value: 2 },
      cells: [{row: 3, col: 0}, {row: 3, col: 1}]
    },
  ] as Region[],
};

const PipsGame = () => {
  const [board, setBoard] = useState<Cell[][]>([]);
  const [dominoes, setDominoes] = useState<Domino[]>([]);
  const [selectedDomino, setSelectedDomino] = useState<Domino | null>(null);
  const [showHelp, setShowHelp] = useState<boolean>(true);
  const [message, setMessage] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{row: number, col: number} | null>(null);

  // Initialize the game
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Initialize empty board
    const newBoard: Cell[][] = [];
    for (let row = 0; row < SAMPLE_PUZZLE.size.rows; row++) {
      const newRow: Cell[] = [];
      for (let col = 0; col < SAMPLE_PUZZLE.size.cols; col++) {
        const region = SAMPLE_PUZZLE.regions.find(r => 
          r.cells.some(cell => cell.row === row && cell.col === col)
        );
        newRow.push({
          value: null,
          isLocked: false,
          region: region?.id || 0
        });
      }
      newBoard.push(newRow);
    }
    setBoard(newBoard);

    // Initialize dominoes (all possible dominoes for a standard set)
    const newDominoes: Domino[] = [];
    let id = 0;
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        newDominoes.push({
          id: id++,
          values: [i, j],
          rotation: 0,
          isPlaced: false
        });
      }
    }
    setDominoes(newDominoes);
    setSelectedDomino(null);
    setMessage('');
  };

  const handleDominoClick = (domino: Domino) => {
    if (domino.isPlaced) {
      removeDomino(domino);
    } else {
      setSelectedDomino(domino);
    }
  };

  const rotateDomino = (domino: Domino) => {
    if (domino.isPlaced) return;
    
    setDominoes(prevDominoes => 
      prevDominoes.map(d => 
        d.id === domino.id 
          ? { ...d, rotation: ((d.rotation + 90) % 360) as 0 | 90 | 180 | 270 }
          : d
      )
    );
  };

  const removeDomino = (domino: Domino) => {
    if (!domino.position) return;
    
    const { row, col } = domino.position;
    const newBoard = [...board];
    
    // Clear the cells where the domino was placed
    newBoard[row][col].value = null;
    if (domino.rotation === 0 || domino.rotation === 180) {
      newBoard[row][col + 1]?.value !== undefined && (newBoard[row][col + 1].value = null);
    } else {
      newBoard[row + 1]?.[col]?.value !== undefined && (newBoard[row + 1][col].value = null);
    }
    
    setBoard(newBoard);
    
    // Mark domino as not placed
    setDominoes(prevDominoes => 
      prevDominoes.map(d => 
        d.id === domino.id 
          ? { ...d, isPlaced: false, position: null }
          : d
      )
    );
    
    setMessage('Domino removed');
    setTimeout(() => setMessage(''), 2000);
  };

  const handleCellClick = (row: number, col: number) => {
    if (!selectedDomino || board[row][col].value !== null) return;
    
    // Check if we can place the domino here
    const canPlace = canPlaceDomino(selectedDomino, row, col);
    if (!canPlace) {
      setMessage('Cannot place domino here');
      return;
    }
    
    // Place the domino
    placeDomino(selectedDomino, row, col);
  };

  const canPlaceDomino = (domino: Domino, row: number, col: number): boolean => {
    // Check if the domino would go out of bounds
    if (domino.rotation === 0 || domino.rotation === 180) {
      if (col >= board[0].length - 1) return false;
      if (board[row][col + 1].value !== null) return false;
    } else {
      if (row >= board.length - 1) return false;
      if (board[row + 1][col].value !== null) return false;
    }
    
    return true;
  };

  const placeDomino = (domino: Domino, row: number, col: number) => {
    const newBoard = [...board];
    
    // Place the first half of the domino
    newBoard[row][col].value = domino.rotation === 0 || domino.rotation === 90 
      ? domino.values[0] 
      : domino.values[1];
    
    // Place the second half of the domino
    if (domino.rotation === 0 || domino.rotation === 180) {
      // Horizontal placement
      newBoard[row][col + 1].value = domino.rotation === 0 
        ? domino.values[1] 
        : domino.values[0];
    } else {
      // Vertical placement
      newBoard[row + 1][col].value = domino.rotation === 90 
        ? domino.values[1] 
        : domino.values[0];
    }
    
    setBoard(newBoard);
    
    // Update the domino's state
    setDominoes(prevDominoes => 
      prevDominoes.map(d => 
        d.id === domino.id 
          ? { ...d, isPlaced: true, position: { row, col } }
          : d
      )
    );
    
    // Check if the puzzle is solved
    checkPuzzleSolved();
    
    // Clear selection
    setSelectedDomino(null);
  };

  const checkPuzzleSolved = () => {
    // Check if all dominoes are placed
    const allPlaced = dominoes.every(d => d.isPlaced);
    if (!allPlaced) return false;
    
    // Check region conditions
    const isSolved = SAMPLE_PUZZLE.regions.every(region => {
      const cells = region.cells.map(({row, col}) => board[row]?.[col] || {value: null});
      const values = cells.map(cell => cell.value).filter(v => v !== null) as number[];
      
      if (values.length === 0) return false;
      
      switch (region.condition.type) {
        case 'sum':
          return values.reduce((a, b) => a + b, 0) === region.condition.value;
        case 'equal':
          return new Set(values).size === 1;
        case 'notEqual':
          return new Set(values).size === values.length;
        case 'lessThan':
          return values.reduce((a, b) => a + b, 0) < region.condition.value;
        case 'greaterThan':
          return values.reduce((a, b) => a + b, 0) > region.condition.value;
        default:
          return false;
      }
    });
    
    if (isSolved) {
      setMessage('Puzzle solved! 🎉');
    }
    
    return isSolved;
  };

  // Render a single die face with dots (pips)
  const renderDieFace = (value: number) => {
    // Define dot positions for each possible value (1-6)
    const dotPositions = [
      [], // 0 (shouldn't happen)
      ['center'], // 1
      ['top-left', 'bottom-right'], // 2
      ['top-left', 'center', 'bottom-right'], // 3
      ['top-left', 'top-right', 'bottom-left', 'bottom-right'], // 4
      ['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'], // 5
      ['top-left', 'top-right', 'middle-left', 'middle-right', 'bottom-left', 'bottom-right'] // 6
    ];

    return (
      <div className="relative w-10 h-10 bg-white rounded border border-gray-300 p-1">
        {dotPositions[value]?.map((position) => (
          <div 
            key={position}
            className={`absolute w-2 h-2 bg-black rounded-full ${getDotPositionClass(position)}`}
          />
        ))}
      </div>
    );
  };

  // Helper function to position dots on the die face
  const getDotPositionClass = (position: string) => {
    const positions: { [key: string]: string } = {
      'top-left': 'top-1 left-1',
      'top-right': 'top-1 right-1',
      'middle-left': 'top-1/2 left-1 -translate-y-1/2',
      'middle-right': 'top-1/2 right-1 -translate-y-1/2',
      'bottom-left': 'bottom-1 left-1',
      'bottom-right': 'bottom-1 right-1',
      'center': 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
    };
    return positions[position] || '';
  };

  const renderDomino = (domino: Domino) => {
    const [value1, value2] = domino.rotation === 0 || domino.rotation === 90 
      ? domino.values 
      : [...domino.values].reverse();
    
    const isVertical = domino.rotation === 90 || domino.rotation === 270;
    
    return (
      <div 
        key={domino.id}
        className={`
          flex items-center justify-center rounded-lg 
          ${domino.isPlaced ? 'bg-green-50 border-2 border-green-500' : 'bg-white border-2 border-gray-300'}
          ${selectedDomino?.id === domino.id ? 'ring-2 ring-blue-500' : ''}
          ${isVertical ? 'flex-col h-28 w-14' : 'flex-row h-14 w-28'}
          cursor-pointer hover:shadow-md transition-all m-1
          ${domino.isPlaced ? 'shadow-inner' : 'shadow-sm'}
        `}
        onClick={() => handleDominoClick(domino)}
        onDoubleClick={(e) => {
          e.preventDefault();
          !domino.isPlaced && rotateDomino(domino);
        }}
      >
        <div className={`p-1 ${isVertical ? 'mb-1' : 'mr-1'}`}>
          {renderDieFace(value1)}
        </div>
        <div className={`${isVertical ? 'w-8 border-t-2' : 'h-8 border-l-2'} border-gray-300`}></div>
        <div className={`p-1 ${isVertical ? 'mt-1' : 'ml-1'}`}>
          {renderDieFace(value2)}
        </div>
      </div>
    );
  };

  const renderCell = (row: number, col: number) => {
    const cell = board[row][col];
    const region = SAMPLE_PUZZLE.regions.find(r => r.id === cell.region);
    const isRegionCorner = region?.cells.some(c => 
      c.row === row && c.col === col && 
      (c.row === Math.max(...region.cells.map(c => c.row)) && 
       c.col === Math.max(...region.cells.map(c => c.col)))
    );
    
    // If the cell is part of a region, use the region's color for the background
    const regionColors = [
      'bg-blue-50', 'bg-green-50', 'bg-yellow-50', 'bg-purple-50', 
      'bg-pink-50', 'bg-indigo-50', 'bg-cyan-50', 'bg-amber-50'
    ];
    const regionColor = region ? regionColors[region.id % regionColors.length] : 'bg-white';
    
    return (
      <div 
        key={`${row}-${col}`}
        className={`
          w-14 h-14 flex items-center justify-center border border-gray-200
          ${cell.value !== null ? `${regionColor} bg-opacity-70` : 'bg-white'}
          ${cell.isLocked ? 'bg-gray-100' : ''}
          relative group
          ${cell.value === null ? 'hover:bg-gray-50' : ''}
        `}
        onClick={() => handleCellClick(row, col)}
      >
        {cell.value !== null && (
          <div className="w-10 h-10 bg-white rounded border border-gray-300 shadow-inner flex items-center justify-center">
            {cell.value > 0 && (
              <div className="w-2 h-2 bg-black rounded-full"></div>
            )}
            {cell.value > 1 && (
              <div className="absolute top-1 left-1 w-2 h-2 bg-black rounded-full"></div>
            )}
            {cell.value > 2 && (
              <div className="absolute bottom-1 right-1 w-2 h-2 bg-black rounded-full"></div>
            )}
            {cell.value > 3 && (
              <div className="absolute bottom-1 left-1 w-2 h-2 bg-black rounded-full"></div>
            )}
            {cell.value > 4 && (
              <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full"></div>
            )}
            {cell.value > 5 && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-black rounded-full"></div>
            )}
          </div>
        )}
        {isRegionCorner && region && (
          <div className="absolute bottom-0 right-0 text-xs bg-yellow-200 px-1 rounded-tl">
            {region.condition.type === 'sum' && region.condition.value}
            {region.condition.type === 'equal' && '='}
            {region.condition.type === 'notEqual' && '≠'}
            {region.condition.type === 'lessThan' && `<${region.condition.value}`}
            {region.condition.type === 'greaterThan' && `>${region.condition.value}`}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <Head>
        <title>Pips | NYT Games</title>
        <meta name="description" content="Play Pips - A domino puzzle game inspired by NYT" />
      </Head>

      <main className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Pips</h1>
          <button 
            onClick={() => setShowHelp(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            How to Play
          </button>
        </div>

        {message && (
          <div className={`p-3 mb-4 rounded ${
            message.includes('solved') ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
          }`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Game Board */}
          <div className="lg:col-span-2">
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Puzzle</h2>
              <div className="inline-block border-2 border-gray-800">
                {board.map((row, rowIndex) => (
                  <div key={rowIndex} className="flex">
                    {row.map((_, colIndex) => renderCell(rowIndex, colIndex))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Domino Bank */}
          <div>
            <div className="bg-white p-4 rounded-lg shadow-md mb-6">
              <h2 className="text-xl font-semibold mb-4">Dominoes</h2>
              <div className="grid grid-cols-3 gap-2">
                {dominoes.map(domino => renderDomino(domino))}
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-2">Controls</h2>
              <div className="space-y-2">
                <p className="text-sm">• Tap to rotate dominoes</p>
                <p className="text-sm">• Drag to place (don't press too long)</p>
                <p className="text-sm">• Click placed dominoes to remove</p>
                <button 
                  onClick={initializeGame}
                  className="mt-4 w-full py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  New Game
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white p-6 rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-4">How to Play Pips</h2>
            <div className="space-y-4">
              <p>Pips is a domino puzzle game where you place dominoes strategically to solve puzzles.</p>
              
              <h3 className="font-semibold text-lg">Objective</h3>
              <p>Fill the entire board with all the dominoes to meet the conditions of each colored region.</p>
              
              <h3 className="font-semibold text-lg">Controls</h3>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Tap to rotate</strong> dominoes before placing them on the board.</li>
                <li><strong>Drag to place</strong> dominoes onto the board (don't press too long).</li>
                <li><strong>Click placed dominoes</strong> to remove them from the board.</li>
              </ul>
              
              <h3 className="font-semibold text-lg">Region Conditions</h3>
              <p>Colored regions have conditions that must be fulfilled:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Number (e.g., 5)</strong>: Dots must add up to this number</li>
                <li><strong>Equal (=)</strong>: All numbers in region must be the same</li>
                <li><strong>Not Equal (≠)</strong>: All numbers in region must be different</li>
                <li><strong>Less Than (&lt;8)</strong>: Sum must be less than this number</li>
                <li><strong>Greater Than (&gt;2)</strong>: Sum must be greater than this number</li>
              </ul>
              
              <div className="bg-blue-50 p-3 rounded-md">
                <p className="font-medium text-blue-800">Quick Tips:</p>
                <p>• Tap to rotate • Drag to place (not press) • Click placed dominoes to remove</p>
              </div>
              
              <p className="text-sm text-gray-600 mt-4">
                Inspired by NYT Games. This is a fan-made version for educational purposes.
              </p>
            </div>
            <div className="mt-6 text-right">
              <button
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Start Playing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PipsGame;
