import React, { useState, useEffect, useRef, useCallback } from 'react';

type Position = {
  row: number;
  col: number;
};

interface Cell extends Position {
  value: number;
  regionId: number;
  hasDomino: boolean;
  dominoId?: number;
}

interface Region {
  id: number;
  condition: {
    type: 'sum' | 'equal' | 'notEqual' | 'lessThan' | 'greaterThan';
    value: number;
  };
  cells: Position[];
  color: string;
}

interface Domino {
  id: number;
  values: [number, number];
  position: Position | null;
  isVertical: boolean;
  isPlaced: boolean;
}

const GRID_SIZE = 40;
const PADDING = 20;
const DOMINO_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD',
  '#D4A5A5', '#9B97B2', '#E8F9FD', '#B5EAEA', '#FFBCBC'
];

const generatePuzzle = (level: number = 1) => {
  // Simple puzzle configuration - can be expanded for more complex puzzles
  const puzzles = [
    // Level 1 - 4x4 grid with 4 regions
    {
      id: 1,
      size: { rows: 4, cols: 4 },
      regions: [
        {
          id: 1,
          cells: [{row: 0, col: 0}, {row: 0, col: 1}],
          condition: { type: 'sum', value: 4 },
          color: DOMINO_COLORS[0]
        },
        {
          id: 2,
          cells: [{row: 0, col: 2}, {row: 0, col: 3}],
          condition: { type: 'sum', value: 5 },
          color: DOMINO_COLORS[1]
        },
        {
          id: 3,
          cells: [{row: 1, col: 0}, {row: 2, col: 0}],
          condition: { type: 'sum', value: 6 },
          color: DOMINO_COLORS[2]
        },
        {
          id: 4,
          cells: [
            {row: 1, col: 1}, {row: 1, col: 2}, {row: 1, col: 3},
            {row: 2, col: 1}, {row: 2, col: 2}, {row: 2, col: 3},
            {row: 3, col: 0}, {row: 3, col: 1}, {row: 3, col: 2}, {row: 3, col: 3}
          ],
          condition: { type: 'greaterThan', value: 10 },
          color: DOMINO_COLORS[3]
        }
      ]
    },
    // Add more levels as needed
  ];

  return puzzles[level - 1] || puzzles[0];
};

const initializeBoard = (puzzle: any): Cell[][] => {
  const { size, regions } = puzzle;
  const board: Cell[][] = [];

  // Initialize empty board
  for (let row = 0; row < size.rows; row++) {
    const rowCells: Cell[] = [];
    for (let col = 0; col < size.cols; col++) {
      rowCells.push({
        row,
        col,
        value: 0,
        regionId: -1,
        hasDomino: false
      });
    }
    board.push(rowCells);
  }

  // Assign region IDs and colors to cells
  regions.forEach((region: Region) => {
    region.cells.forEach(({ row, col }) => {
      if (row >= 0 && row < size.rows && col >= 0 && col < size.cols) {
        board[row][col].regionId = region.id;
      }
    });
  });

  return board;
};

const initializeDominoes = (count: number = 10): Domino[] => {
  const dominoes: Domino[] = [];
  const usedValues = new Set<string>();
  
  // Generate unique domino pairs
  while (dominoes.length < count) {
    const a = Math.floor(Math.random() * 6) + 1; // 1-6
    const b = Math.floor(Math.random() * 6) + 1; // 1-6
    const key = `${Math.min(a, b)}-${Math.max(a, b)}`;
    
    if (!usedValues.has(key)) {
      usedValues.add(key);
      dominoes.push({
        id: dominoes.length + 1,
        values: [a, b],
        position: null,
        isVertical: false,
        isPlaced: false
      });
    }
  }
  
  return dominoes;
};

const PipsGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedDomino, setSelectedDomino] = useState<Domino | null>(null);
  const [dominoes, setDominoes] = useState<Domino[]>([]);
  const [board, setBoard] = useState<Cell[][]>([]);
  const [puzzle, setPuzzle] = useState<any>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [level, setLevel] = useState(1);
  const [message, setMessage] = useState('');
  const [showMessage, setShowMessage] = useState(false);
  const [hint, setHint] = useState<{position: Position, isVertical: boolean} | null>(null);

  // Initialize game
  useEffect(() => {
    startNewGame(level);
  }, [level]);

  const startNewGame = useCallback((newLevel: number) => {
    const newPuzzle = generatePuzzle(newLevel);
    const newBoard = initializeBoard(newPuzzle);
    const newDominoes = initializeDominoes(10); // Adjust number of dominoes as needed
    
    setPuzzle(newPuzzle);
    setBoard(newBoard);
    setDominoes(newDominoes);
    setSelectedDomino(null);
    setHint(null);
    showTemporaryMessage(`Level ${newLevel} - Place dominoes to satisfy all region conditions`);
  }, []);

  const showTemporaryMessage = (msg: string, duration: number = 3000) => {
    setMessage(msg);
    setShowMessage(true);
    setTimeout(() => setShowMessage(false), duration);
  };

  // Draw game board
  useEffect(() => {
    if (!canvasRef.current || !puzzle) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { rows, cols } = puzzle.size;
    const width = cols * GRID_SIZE + PADDING * 2;
    const height = rows * GRID_SIZE + PADDING * 2;
    
    // Set canvas size
    canvas.width = width;
    canvas.height = height;
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw regions with colors
    puzzle.regions.forEach((region: Region) => {
      // Draw region background
      ctx.fillStyle = `${region.color}33`; // Add transparency
      region.cells.forEach(({ row, col }) => {
        ctx.fillRect(
          col * GRID_SIZE + PADDING,
          row * GRID_SIZE + PADDING,
          GRID_SIZE,
          GRID_SIZE
        );
      });
      
      // Draw region border (dashed)
      ctx.strokeStyle = region.color;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      
      // Find bounding box of region
      const minRow = Math.min(...region.cells.map(c => c.row));
      const maxRow = Math.max(...region.cells.map(c => c.row));
      const minCol = Math.min(...region.cells.map(c => c.col));
      const maxCol = Math.max(...region.cells.map(c => c.col));
      
      // Draw border around the region
      const x = minCol * GRID_SIZE + PADDING;
      const y = minRow * GRID_SIZE + PADDING;
      const widthRegion = (maxCol - minCol + 1) * GRID_SIZE;
      const heightRegion = (maxRow - minRow + 1) * GRID_SIZE;
      
      ctx.strokeRect(x, y, widthRegion, heightRegion);
      ctx.setLineDash([]);
      
      // Draw condition text
      const centerX = (minCol + (maxCol - minCol + 1) / 2) * GRID_SIZE + PADDING;
      const centerY = (minRow + (maxRow - minRow + 1) / 2) * GRID_SIZE + PADDING;
      
      let conditionText = '';
      switch (region.condition.type) {
        case 'sum':
          conditionText = `Σ=${region.condition.value}`;
          break;
        case 'equal':
          conditionText = `=${region.condition.value}`;
          break;
        case 'notEqual':
          conditionText = `≠${region.condition.value}`;
          break;
        case 'lessThan':
          conditionText = `<${region.condition.value}`;
          break;
        case 'greaterThan':
          conditionText = `>${region.condition.value}`;
          break;
      }
      
      ctx.fillStyle = '#333';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Add text background for better visibility
      const textMetrics = ctx.measureText(conditionText);
      const textWidth = textMetrics.width;
      const textHeight = 20;
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.fillRect(
        centerX - textWidth / 2 - 4,
        centerY - textHeight / 2 - 2,
        textWidth + 8,
        textHeight + 4
      );
      
      ctx.fillStyle = '#333';
      ctx.fillText(conditionText, centerX, centerY + 1);
    });
    
    // Draw grid lines
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    
    // Vertical lines
    for (let col = 0; col <= cols; col++) {
      ctx.beginPath();
      ctx.moveTo(col * GRID_SIZE + PADDING, PADDING);
      ctx.lineTo(col * GRID_SIZE + PADDING, rows * GRID_SIZE + PADDING);
      ctx.stroke();
    }
    
    // Horizontal lines
    for (let row = 0; row <= rows; row++) {
      ctx.beginPath();
      ctx.moveTo(PADDING, row * GRID_SIZE + PADDING);
      ctx.lineTo(cols * GRID_SIZE + PADDING, row * GRID_SIZE + PADDING);
      ctx.stroke();
    }
    
    // Draw hint
    if (hint) {
      const { position, isVertical } = hint;
      ctx.fillStyle = 'rgba(76, 175, 80, 0.3)';
      ctx.fillRect(
        position.col * GRID_SIZE + PADDING,
        position.row * GRID_SIZE + PADDING,
        isVertical ? GRID_SIZE : GRID_SIZE * 2,
        isVertical ? GRID_SIZE * 2 : GRID_SIZE
      );
    }
  }, [puzzle, hint]);

  // Draw dominoes on the board
  useEffect(() => {
    if (!canvasRef.current || !puzzle) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Draw placed dominoes
    dominoes
      .filter(domino => domino.isPlaced && domino.position)
      .forEach(domino => drawDomino(ctx, domino));
    
    // Draw selected domino being dragged
    if (isDragging && selectedDomino && dragStart) {
      drawDomino(ctx, {
        ...selectedDomino,
        position: dragStart,
        isPlaced: false
      }, true);
    }
  }, [dominoes, isDragging, selectedDomino, dragStart, puzzle]);

  const drawDomino = (
    ctx: CanvasRenderingContext2D, 
    domino: Domino, 
    isGhost: boolean = false
  ) => {
    if (!domino.position) return;
    
    const { row, col } = domino.position;
    const [value1, value2] = domino.values;
    const isVertical = domino.isVertical;
    
    const x = col * GRID_SIZE + PADDING;
    const y = row * GRID_SIZE + PADDING;
    const width = isVertical ? GRID_SIZE : GRID_SIZE * 2;
    const height = isVertical ? GRID_SIZE * 2 : GRID_SIZE;
    
    // Draw domino background
    ctx.save();
    
    // Add shadow
    if (!isGhost) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;
    }
    
    // Draw rounded rectangle
    const radius = 5;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    
    // Fill with gradient
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, '#f8f9fa');
    gradient.addColorStop(1, '#e9ecef');
    ctx.fillStyle = isGhost ? 'rgba(248, 249, 250, 0.7)' : gradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = isGhost ? '#999' : '#333';
    ctx.lineWidth = isGhost ? 1 : 2;
    ctx.stroke();
    
    // Draw center line
    ctx.beginPath();
    if (isVertical) {
      ctx.moveTo(x, y + height / 2);
      ctx.lineTo(x + width, y + height / 2);
    } else {
      ctx.moveTo(x + width / 2, y);
      ctx.lineTo(x + width / 2, y + height);
    }
    ctx.strokeStyle = isGhost ? '#999' : '#666';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Draw pips
    const drawPip = (x: number, y: number, size: number) => {
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fillStyle = isGhost ? '#999' : '#333';
      ctx.fill();
    };
    
    // Draw value1 (first half of domino)
    const halfWidth = isVertical ? width : width / 2;
    const halfHeight = isVertical ? height / 2 : height;
    const centerX1 = isVertical ? x + halfWidth / 2 : x + halfWidth / 2;
    const centerY1 = isVertical ? y + halfHeight / 2 : y + halfHeight / 2;
    
    drawPips(ctx, value1, centerX1, centerY1, halfWidth, halfHeight, isGhost);
    
    // Draw value2 (second half of domino)
    const centerX2 = isVertical ? x + halfWidth / 2 : x + halfWidth + halfWidth / 2;
    const centerY2 = isVertical ? y + halfHeight + halfHeight / 2 : y + halfHeight / 2;
    
    drawPips(ctx, value2, centerX2, centerY2, halfWidth, halfHeight, isGhost);
    
    ctx.restore();
  };

  const drawPips = (
    ctx: CanvasRenderingContext2D, 
    value: number, 
    x: number, 
    y: number, 
    width: number, 
    height: number,
    isGhost: boolean
  ) => {
    if (value < 1 || value > 6) return;
    
    const pipSize = Math.min(width, height) * 0.15;
    const offset = Math.min(width, height) * 0.2;
    
    ctx.fillStyle = isGhost ? '#999' : '#333';
    
    // Draw pips based on value (1-6)
    switch (value) {
      case 1:
        drawPip(x, y, pipSize);
        break;
      case 2:
        drawPip(x - offset, y - offset, pipSize);
        drawPip(x + offset, y + offset, pipSize);
        break;
      case 3:
        drawPip(x - offset, y - offset, pipSize);
        drawPip(x, y, pipSize);
        drawPip(x + offset, y + offset, pipSize);
        break;
      case 4:
        drawPip(x - offset, y - offset, pipSize);
        drawPip(x + offset, y - offset, pipSize);
        drawPip(x - offset, y + offset, pipSize);
        drawPip(x + offset, y + offset, pipSize);
        break;
      case 5:
        drawPip(x - offset, y - offset, pipSize);
        drawPip(x + offset, y - offset, pipSize);
        drawPip(x, y, pipSize);
        drawPip(x - offset, y + offset, pipSize);
        drawPip(x + offset, y + offset, pipSize);
        break;
      case 6:
        drawPip(x - offset, y - offset, pipSize);
        drawPip(x - offset, y, pipSize);
        drawPip(x - offset, y + offset, pipSize);
        drawPip(x + offset, y - offset, pipSize);
        drawPip(x + offset, y, pipSize);
        drawPip(x + offset, y + offset, pipSize);
        break;
    }
    
    function drawPip(x: number, y: number, size: number) {
      ctx.beginPath();
      ctx.arc(x, y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const handleDominoClick = (domino: Domino) => {
    if (domino.isPlaced) {
      // Rotate placed domino
      const updatedDominoes = dominoes.map(d => 
        d.id === domino.id ? { ...d, isVertical: !d.isVertical } : d
      );
      setDominoes(updatedDominoes);
    } else {
      // Select domino from pool
      setSelectedDomino(domino);
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!selectedDomino || !puzzle) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left - PADDING;
    const y = e.clientY - rect.top - PADDING;
    
    // Calculate grid position
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);
    
    // Check if position is valid
    if (
      row >= 0 && 
      row < puzzle.size.rows && 
      col >= 0 && 
      col < puzzle.size.cols
    ) {
      setIsDragging(true);
      setDragStart({ row, col });
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !dragStart || !selectedDomino) return;
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    
    const x = e.clientX - rect.left - PADDING;
    const y = e.clientY - rect.top - PADDING;
    
    // Calculate grid position
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);
    
    // Update drag position if it changed
    if (dragStart.row !== row || dragStart.col !== col) {
      setDragStart({ row, col });
    }
  };

  const handleCanvasMouseUp = () => {
    if (!isDragging || !dragStart || !selectedDomino) {
      setIsDragging(false);
      return;
    }
    
    const { row, col } = dragStart;
    const isVertical = selectedDomino.isVertical;
    
    // Check if the domino can be placed at the target position
    const canPlace = canPlaceDomino(row, col, isVertical, selectedDomino.id);
    
    if (canPlace) {
      // Place the domino on the board
      placeDomino(selectedDomino, row, col);
    } else {
      // Show error message
      showTemporaryMessage('Cannot place domino here');
    }
    
    // Reset drag state
    setIsDragging(false);
    setDragStart(null);
  };

  const canPlaceDomino = (
    row: number, 
    col: number, 
    isVertical: boolean, 
    dominoId: number
  ): boolean => {
    if (!puzzle) return false;
    
    const { rows, cols } = puzzle.size;
    
    // Check if domino would be out of bounds
    if (isVertical) {
      if (row < 0 || row >= rows - 1 || col < 0 || col >= cols) {
        return false;
      }
    } else {
      if (row < 0 || row >= rows || col < 0 || col >= cols - 1) {
        return false;
      }
    }
    
    // Check if cells are already occupied
    const cell1 = board[row]?.[col];
    let cell2;
    
    if (isVertical) {
      cell2 = board[row + 1]?.[col];
    } else {
      cell2 = board[row]?.[col + 1];
    }
    
    if (!cell1 || !cell2 || cell1.hasDomino || cell2.hasDomino) {
      return false;
    }
    
    return true;
  };

  const placeDomino = (domino: Domino, row: number, col: number) => {
    const { isVertical } = domino;
    const newBoard = JSON.parse(JSON.stringify(board));
    
    // Mark cells as occupied
    newBoard[row][col].hasDomino = true;
    newBoard[row][col].dominoId = domino.id;
    
    if (isVertical) {
      newBoard[row + 1][col].hasDomino = true;
      newBoard[row + 1][col].dominoId = domino.id;
    } else {
      newBoard[row][col + 1].hasDomino = true;
      newBoard[row][col + 1].dominoId = domino.id;
    }
    
    // Update domino state
    const updatedDominoes = dominoes.map(d => 
      d.id === domino.id 
        ? { 
            ...d, 
            isPlaced: true, 
            position: { row, col } 
          } 
        : d
    );
    
    setBoard(newBoard);
    setDominoes(updatedDominoes);
    setSelectedDomino(null);
    
    // Check if puzzle is solved
    if (isPuzzleSolved(updatedDominoes, newBoard)) {
      showTemporaryMessage('Congratulations! You solved the puzzle!', 5000);
    }
  };

  const isPuzzleSolved = (dominoes: Domino[], board: Cell[][]): boolean => {
    if (!puzzle) return false;
    
    // Check if all dominoes are placed
    if (dominoes.some(d => !d.isPlaced)) {
      return false;
    }
    
    // Check all region conditions
    return puzzle.regions.every((region: Region) => {
      const regionCells = region.cells;
      const values: number[] = [];
      
      // Collect all values in the region
      for (const { row, col } of regionCells) {
        const cell = board[row]?.[col];
        if (cell && cell.hasDomino) {
          // Find the domino this cell belongs to
          const domino = dominoes.find(d => d.id === cell.dominoId);
          if (domino && domino.position) {
            const isFirstCell = 
              (domino.isVertical && row === domino.position.row) ||
              (!domino.isVertical && col === domino.position.col);
              
            values.push(domino.values[isFirstCell ? 0 : 1]);
          }
        }
      }
      
      // Check condition based on type
      const sum = values.reduce((a, b) => a + b, 0);
      
      switch (region.condition.type) {
        case 'sum':
          return sum === region.condition.value;
        case 'equal':
          return values.every(v => v === region.condition.value);
        case 'notEqual':
          return values.every(v => v !== region.condition.value);
        case 'lessThan':
          return sum < region.condition.value;
        case 'greaterThan':
          return sum > region.condition.value;
        default:
          return false;
      }
    });
  };

  const handleHint = () => {
    if (!puzzle) return;
    
    // Find an empty cell that can have a domino placed
    for (let row = 0; row < puzzle.size.rows; row++) {
      for (let col = 0; col < puzzle.size.cols; col++) {
        if (board[row][col].hasDomino) continue;
        
        // Check horizontal placement
        if (col < puzzle.size.cols - 1 && !board[row][col + 1].hasDomino) {
          setHint({ position: { row, col }, isVertical: false });
          showTemporaryMessage('Try placing a domino horizontally here');
          return;
        }
        
        // Check vertical placement
        if (row < puzzle.size.rows - 1 && !board[row + 1][col].hasDomino) {
          setHint({ position: { row, col }, isVertical: true });
          showTemporaryMessage('Try placing a domino vertically here');
          return;
        }
      }
    }
    
    showTemporaryMessage('No hints available');
  };

  const handleReset = () => {
    startNewGame(level);
  };

  const handleLevelChange = (newLevel: number) => {
    setLevel(newLevel);
    startNewGame(newLevel);
  };

  return (
    <div className="pips-game-container">
      <div className="game-controls">
        <div className="level-selector">
          <span>Level: </span>
          <select 
            value={level} 
            onChange={(e) => handleLevelChange(Number(e.target.value))}
            className="level-select"
          >
            {[1, 2, 3, 4, 5].map(lvl => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
        
        <div className="game-actions">
          <button 
            onClick={handleHint}
            className="btn btn-hint"
            title="Get a hint"
          >
            <span className="material-icons">lightbulb</span>
            <span>Hint</span>
          </button>
          
          <button 
            onClick={handleReset}
            className="btn btn-reset"
            title="Reset current level"
          >
            <span className="material-icons">refresh</span>
            <span>Reset</span>
          </button>
        </div>
      </div>
      
      <div className="game-layout">
        <div className="domino-pool">
          <h3>Available Dominoes</h3>
          <div className="domino-list">
            {dominoes
              .filter(domino => !domino.isPlaced)
              .map(domino => (
                <div 
                  key={domino.id}
                  className={`domino-item ${selectedDomino?.id === domino.id ? 'selected' : ''}`}
                  onClick={() => handleDominoClick(domino)}
                >
                  <div className="domino-value">{domino.values[0]}</div>
                  <div className="domino-value">{domino.values[1]}</div>
                </div>
              ))}
          </div>
        </div>
        
        <div className="game-board-container">
          <div className="canvas-wrapper">
            <canvas
              ref={canvasRef}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              className="game-board"
            />
            
            {showMessage && (
              <div className="message-overlay">
                <div className="message-content">
                  {message}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <style jsx>{`
        .pips-game-container {
          display: flex;
          flex-direction: column;
          max-width: 1200px;
          margin: 0 auto;
          padding: 1rem;
        }
        
        .game-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .level-selector {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 500;
        }
        
        .level-select {
          padding: 0.4rem 0.6rem;
          border-radius: 4px;
          border: 1px solid #ccc;
          font-size: 0.9rem;
          background-color: white;
        }
        
        .game-actions {
          display: flex;
          gap: 0.75rem;
        }
        
        .btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 4px;
          font-size: 0.9rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .btn-hint {
          background-color: #4CAF50;
          color: white;
        }
        
        .btn-reset {
          background-color: #f44336;
          color: white;
        }
        
        .btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        
        .btn:active {
          transform: translateY(0);
        }
        
        .game-layout {
          display: flex;
          gap: 2rem;
          flex-wrap: wrap;
        }
        
        .domino-pool {
          flex: 1;
          min-width: 200px;
        }
        
        .domino-pool h3 {
          margin-top: 0;
          margin-bottom: 1rem;
          color: #333;
          font-size: 1.2rem;
        }
        
        .domino-list {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
          gap: 0.75rem;
        }
        
        .domino-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          border: 2px solid #dee2e6;
          border-radius: 8px;
          padding: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          aspect-ratio: 1/1;
        }
        
        .domino-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          border-color: #4a6bdf;
        }
        
        .domino-item.selected {
          border-color: #4a6bdf;
          background-color: #e9ecef;
          box-shadow: 0 0 0 2px rgba(74, 107, 223, 0.3);
        }
        
        .domino-value {
          font-size: 1.25rem;
          font-weight: bold;
          color: #333;
        }
        
        .game-board-container {
          flex: 3;
          min-width: 300px;
        }
        
        .canvas-wrapper {
          position: relative;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }
        
        .game-board {
          display: block;
          width: 100%;
          max-width: 100%;
          background: white;
          touch-action: none;
        }
        
        .message-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: rgba(0, 0, 0, 0.7);
          z-index: 10;
          animation: fadeIn 0.3s ease;
        }
        
        .message-content {
          background: white;
          padding: 1rem 2rem;
          border-radius: 4px;
          font-weight: 500;
          color: #333;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @media (max-width: 768px) {
          .game-layout {
            flex-direction: column;
          }
          
          .domino-pool {
            order: 2;
          }
          
          .game-board-container {
            order: 1;
          }
          
          .domino-list {
            grid-template-columns: repeat(auto-fill, minmax(70px, 1fr));
          }
        }
      `}</style>
    </div>
  );
};

export default PipsGame;
