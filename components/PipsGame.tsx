import React, { useRef, useEffect, useState } from 'react';

interface Position {
  row: number;
  col: number;
}

interface Cell extends Position {
  value: number;
  regionId: number;
  hasDomino: boolean;
}

interface Region {
  id: number;
  condition: {
    type: 'sum' | 'equal' | 'notEqual' | 'lessThan' | 'greaterThan';
    value: number;
  };
  cells: Position[];
}

interface Domino {
  id: number;
  values: [number, number];
  position: Position | null;
  isVertical: boolean;
  isPlaced: boolean;
}

interface Puzzle {
  id: number;
  size: { rows: number; cols: number };
  regions: Region[];
  difficulty: 'easy' | 'medium' | 'hard';
}

const GRID_SIZE = 50;
const PADDING = 20;

export const PipsGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedDomino, setSelectedDomino] = useState<Domino | null>(null);
  const [dominoes, setDominoes] = useState<Domino[]>([]);
  const [board, setBoard] = useState<Cell[][]>([]);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<Position | null>(null);
  const [gameStatus, setGameStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [hint, setHint] = useState<string | null>(null);

  // Function to draw a single pip
  const drawPip = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  };

  // Function to draw pips based on value
  const drawPips = (ctx: CanvasRenderingContext2D, value: number, x: number, y: number, width: number, height: number) => {
    const pipSize = Math.min(width, height) * 0.15;
    const centerX = x + width / 2;
    const centerY = y + height / 2;
    const offset = Math.min(width, height) * 0.25;
    
    ctx.fillStyle = '#333';
    
    // Draw pips based on value (1-6)
    switch(value) {
      case 1:
        drawPip(ctx, centerX, centerY, pipSize);
        break;
      case 2:
        drawPip(ctx, x + offset, y + offset, pipSize);
        drawPip(ctx, x + width - offset, y + height - offset, pipSize);
        break;
      case 3:
        drawPip(ctx, x + offset, y + offset, pipSize);
        drawPip(ctx, centerX, centerY, pipSize);
        drawPip(ctx, x + width - offset, y + height - offset, pipSize);
        break;
      case 4:
        drawPip(ctx, x + offset, y + offset, pipSize);
        drawPip(ctx, x + width - offset, y + offset, pipSize);
        drawPip(ctx, x + offset, y + height - offset, pipSize);
        drawPip(ctx, x + width - offset, y + height - offset, pipSize);
        break;
      case 5:
        drawPip(ctx, x + offset, y + offset, pipSize);
        drawPip(ctx, x + width - offset, y + offset, pipSize);
        drawPip(ctx, centerX, centerY, pipSize);
        drawPip(ctx, x + offset, y + height - offset, pipSize);
        drawPip(ctx, x + width - offset, y + height - offset, pipSize);
        break;
      case 6:
        drawPip(ctx, x + offset, y + offset, pipSize);
        drawPip(ctx, x + offset, centerY, pipSize);
        drawPip(ctx, x + offset, y + height - offset, pipSize);
        drawPip(ctx, x + width - offset, y + offset, pipSize);
        drawPip(ctx, x + width - offset, centerY, pipSize);
        drawPip(ctx, x + width - offset, y + height - offset, pipSize);
        break;
    }
  };

  // Function to draw a single domino
  const drawDomino = (ctx: CanvasRenderingContext2D, domino: Domino, row: number, col: number) => {
    const x = col * GRID_SIZE + PADDING;
    const y = row * GRID_SIZE + PADDING;
    const width = domino.isVertical ? GRID_SIZE : GRID_SIZE * 2;
    const height = domino.isVertical ? GRID_SIZE * 2 : GRID_SIZE;
    const cornerRadius = 5;
    
    // Draw domino background with shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // Draw rounded rectangle for domino
    ctx.beginPath();
    ctx.moveTo(x + cornerRadius, y);
    ctx.arcTo(x + width, y, x + width, y + height, cornerRadius);
    ctx.arcTo(x + width, y + height, x, y + height, cornerRadius);
    ctx.arcTo(x, y + height, x, y, cornerRadius);
    ctx.arcTo(x, y, x + width, y, cornerRadius);
    ctx.closePath();
    
    // Fill with gradient
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, '#f8f9fa');
    gradient.addColorStop(1, '#e9ecef');
    ctx.fillStyle = gradient;
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = '#495057';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    
    ctx.restore();
    
    // Draw center line
    ctx.beginPath();
    if (domino.isVertical) {
      ctx.moveTo(x, y + height / 2);
      ctx.lineTo(x + width, y + height / 2);
    } else {
      ctx.moveTo(x + width / 2, y);
      ctx.lineTo(x + width / 2, y + height);
    }
    ctx.strokeStyle = '#adb5bd';
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Draw pips
    if (domino.isVertical) {
      // Top half (first value)
      drawPips(ctx, domino.values[0], x, y, width, height / 2);
      // Bottom half (second value)
      drawPips(ctx, domino.values[1], x, y + height / 2, width, height / 2);
    } else {
      // Left half (first value)
      drawPips(ctx, domino.values[0], x, y, width / 2, height);
      // Right half (second value)
      drawPips(ctx, domino.values[1], x + width / 2, y, width / 2, height);
    }
  };

  // Draw the game board
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !puzzle) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear the canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set up the grid style
    ctx.strokeStyle = '#e9ecef';
    ctx.lineWidth = 1;
    
    // Draw vertical lines
    for (let col = 0; col <= puzzle.size.cols; col++) {
      const x = col * GRID_SIZE + PADDING;
      ctx.beginPath();
      ctx.moveTo(x, PADDING);
      ctx.lineTo(x, puzzle.size.rows * GRID_SIZE + PADDING);
      ctx.stroke();
    }
    
    // Draw horizontal lines
    for (let row = 0; row <= puzzle.size.rows; row++) {
      const y = row * GRID_SIZE + PADDING;
      ctx.beginPath();
      ctx.moveTo(PADDING, y);
      ctx.lineTo(puzzle.size.cols * GRID_SIZE + PADDING, y);
      ctx.stroke();
    }
    
    // Draw region backgrounds, borders and conditions
    if (puzzle.regions) {
      const colors = ['#f0f8ff', '#e6f7ff', '#f0fff0', '#fff8e6', '#f5f5f5'];
      const borderColors = ['#7ab8ff', '#7ad1ff', '#90ee90', '#ffd27f', '#d3d3d3'];
      
      puzzle.regions.forEach((region, index) => {
        if (!region.cells || region.cells.length === 0) return;
        
        const color = colors[index % colors.length];
        const borderColor = borderColors[index % borderColors.length];
        
        // Draw region background
        region.cells.forEach(cell => {
          const x = cell.col * GRID_SIZE + PADDING;
          const y = cell.row * GRID_SIZE + PADDING;
          ctx.fillStyle = color;
          ctx.fillRect(x, y, GRID_SIZE, GRID_SIZE);
        });
        
        // Draw region border (dashed)
        const minRow = Math.min(...region.cells.map(cell => cell.row));
        const maxRow = Math.max(...region.cells.map(cell => cell.row));
        const minCol = Math.min(...region.cells.map(cell => cell.col));
        const maxCol = Math.max(...region.cells.map(cell => cell.col));
        
        // Set dashed line style
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = 2;
        
        // Draw border around the region
        const borderPadding = 1; // Slight padding to avoid overlapping with grid
        const x = minCol * GRID_SIZE + PADDING + borderPadding;
        const y = minRow * GRID_SIZE + PADDING + borderPadding;
        const width = (maxCol - minCol + 1) * GRID_SIZE - 2 * borderPadding;
        const height = (maxRow - minRow + 1) * GRID_SIZE - 2 * borderPadding;
        
        ctx.strokeRect(x, y, width, height);
        
        // Reset line dash for other drawings
        ctx.setLineDash([]);
        
        // Draw region condition
        if (region.condition) {
          // Find the top-left cell of the region to place the condition text
          const topLeftCell = region.cells.find(cell => 
            cell.row === minRow && cell.col === minCol
          );
          
          if (topLeftCell) {
            const x = topLeftCell.col * GRID_SIZE + PADDING + 5;
            const y = topLeftCell.row * GRID_SIZE + PADDING + 15;
            
            // Set text style
            ctx.font = 'bold 12px Arial';
            ctx.fillStyle = '#333';
            ctx.textBaseline = 'top';
            
            // Format condition text
            let conditionText = '';
            switch(region.condition.type) {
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
            
            // Add a background for better readability
            const textWidth = ctx.measureText(conditionText).width;
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fillRect(x - 2, y - 12, textWidth + 4, 16);
            
            // Draw the text
            ctx.fillStyle = '#333';
            ctx.fillText(conditionText, x, y - 10);
          }
        }
      }); // Close the regions.forEach
      
      // Redraw grid lines over the regions
      ctx.strokeStyle = '#ccc';
      for (let col = 0; col <= puzzle.size.cols; col++) {
        const x = col * GRID_SIZE + PADDING;
        ctx.beginPath();
        ctx.moveTo(x, PADDING);
        ctx.lineTo(x, puzzle.size.rows * GRID_SIZE + PADDING);
        ctx.stroke();
      }
      
      for (let row = 0; row <= puzzle.size.rows; row++) {
        const y = row * GRID_SIZE + PADDING;
        ctx.beginPath();
        ctx.moveTo(PADDING, y);
        ctx.lineTo(puzzle.size.cols * GRID_SIZE + PADDING, y);
        ctx.stroke();
      }
    }
  }, [puzzle, board]);
  
  // Initialize the game
  useEffect(() => {
    startNewGame();
  }, [level]);

  const startNewGame = () => {
    const newPuzzle = generatePuzzle(level);
    setPuzzle(newPuzzle);
    initializeBoard(newPuzzle);
    initializeDominoes(newPuzzle);
    setGameStatus('playing');
    setHint(null);
  };

  const generatePuzzle = (level: number): Puzzle => {
    // This is a simplified puzzle generator
    // In a real game, you'd want more sophisticated puzzle generation
    const difficulties = [
      { rows: 4, cols: 4, regions: 4 },
      { rows: 5, cols: 6, regions: 6 },
      { rows: 6, cols: 8, regions: 8 }
    ];
    
    const diff = difficulties[Math.min(level - 1, 2)];
    const regions: Region[] = [];
    
    // Generate regions
    for (let i = 0; i < diff.regions; i++) {
      const regionId = i + 1;
      const conditionType = ['sum', 'equal', 'notEqual', 'lessThan', 'greaterThan'][i % 5] as 
        'sum' | 'equal' | 'notEqual' | 'lessThan' | 'greaterThan';
      
      regions.push({
        id: regionId,
        condition: {
          type: conditionType,
          value: Math.floor(Math.random() * 5) + 1
        },
        cells: [
          { row: Math.floor(i / (diff.cols/2)), col: (i * 2) % diff.cols },
          { row: Math.floor(i / (diff.cols/2)), col: ((i * 2) + 1) % diff.cols }
        ]
      });
    }
    
    return {
      id: level,
      size: { rows: diff.rows, cols: diff.cols },
      regions,
      difficulty: level <= 3 ? 'easy' : level <= 6 ? 'medium' : 'hard'
    };
  };

  const initializeBoard = (puzzle: Puzzle) => {
    const newBoard: Cell[][] = [];
    for (let row = 0; row < puzzle.size.rows; row++) {
      const newRow: Cell[] = [];
      for (let col = 0; col < puzzle.size.cols; col++) {
        const region = puzzle.regions.find(r => 
          r.cells.some(cell => cell.row === row && cell.col === col)
        );
        
        newRow.push({
          row,
          col,
          value: 0,
          regionId: region?.id || 0,
          hasDomino: false
        });
      }
      newBoard.push(newRow);
    }
    setBoard(newBoard);
  };

  const initializeDominoes = (puzzle: Puzzle) => {
    const newDominoes: Domino[] = [];
    const totalCells = puzzle.size.rows * puzzle.size.cols;
    const dominoCount = totalCells / 2;
    
    for (let i = 0; i < dominoCount; i++) {
      newDominoes.push({
        id: i,
        values: [
          Math.floor(Math.random() * 6) + 1, 
          Math.floor(Math.random() * 6) + 1
        ],
        position: null,
        isVertical: false,
        isPlaced: false
      });
    }
    setDominoes(newDominoes);
  };

  const handleHint = () => {
    // Simple hint implementation - just show a message for now
    setHint('Try to match dominoes with the same number of pips!');
  };

  const handleDominoClick = (domino: Domino) => {
    setSelectedDomino(domino);
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, domino: Domino) => {
    e.dataTransfer.setData('text/plain', domino.id.toString());
    setSelectedDomino(domino);
  };

  const handleDragOver = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!selectedDomino || !canvasRef.current || !puzzle) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - PADDING;
    const y = e.clientY - rect.top - PADDING;

    // Calculate grid position
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);

    // Check if the drop position is valid
    if (
      row < 0 || 
      col < 0 || 
      row >= puzzle.size.rows || 
      col >= puzzle.size.cols ||
      (selectedDomino.isVertical && row === puzzle.size.rows - 1) ||
      (!selectedDomino.isVertical && col === puzzle.size.cols - 1)
    ) {
      return; // Invalid drop position
    }

    // Check if the target cells are empty
    const targetPos1 = { row, col };
    const targetPos2 = selectedDomino.isVertical 
      ? { row: row + 1, col }
      : { row, col: col + 1 };

    const cell1 = board[targetPos1.row]?.[targetPos1.col];
    const cell2 = board[targetPos2.row]?.[targetPos2.col];

    if (!cell1 || !cell2 || cell1.hasDomino || cell2.hasDomino) {
      return; // One or both cells are already occupied
    }

    // Update the domino's position
    setDominoes(prevDominoes =>
      prevDominoes.map(d =>
        d.id === selectedDomino.id
          ? {
              ...d,
              position: { row, col },
              isPlaced: true
            }
          : d
      )
    );

    // Update the board
    const newBoard = [...board];
    newBoard[targetPos1.row][targetPos1.col].hasDomino = true;
    newBoard[targetPos2.row][targetPos2.col].hasDomino = true;
    setBoard(newBoard);

    // Clear selection
    setSelectedDomino(null);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !puzzle) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - PADDING;
    const y = e.clientY - rect.top - PADDING;
    
    // Convert to grid coordinates
    const col = Math.floor(x / GRID_SIZE);
    const row = Math.floor(y / GRID_SIZE);
    
    // Check if the click is within the grid bounds
    if (row >= 0 && row < puzzle.size.rows && col >= 0 && col < puzzle.size.cols) {
      if (selectedDomino) {
        // If a domino is selected, try to place it at the clicked position
        const newDominoes = [...dominoes];
        const dominoIndex = newDominoes.findIndex(d => d.id === selectedDomino.id);
        
        if (dominoIndex !== -1) {
          newDominoes[dominoIndex] = {
            ...newDominoes[dominoIndex],
            position: { row, col },
            isPlaced: true
          };
          setDominoes(newDominoes);
          setSelectedDomino(null);
          
          // Update the board to mark the cell as occupied
          const newBoard = [...board];
          if (newBoard[row] && newBoard[row][col]) {
            newBoard[row][col].hasDomino = true;
            setBoard(newBoard);
          }
        }
      } else {
        // If no domino is selected, allow selecting a cell or other interactions
        console.log(`Clicked on cell (${row}, ${col})`);
      }
    }
  };

  // ... [Rest of the component code remains the same] ...
  
  return (
    <div className="pips-game">
      <div className="game-header">
        <h1>Pips Game <span className="level">Level {level}</span></h1>
        <div className="score">Score: {score}</div>
      </div>
      
      {hint && <div className="hint">{hint}</div>}
      
      <div className="game-container">
        <div className="domino-pool">
          <h3>Available Dominoes</h3>
          <div className="dominoes">
            {dominoes
              .filter(d => !d.isPlaced)
              .map(domino => (
                <div 
                  key={domino.id}
                  className={`domino ${selectedDomino?.id === domino.id ? 'selected' : ''}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, domino)}
                  onClick={() => handleDominoClick(domino)}
                >
                  <span>{domino.values[0]}</span>
                  <span>{domino.values[1]}</span>
                </div>
              ))}
          </div>
        </div>
        
        <div className="game-board">
          <canvas
            ref={canvasRef}
            width={puzzle ? puzzle.size.cols * GRID_SIZE + PADDING * 2 : 0}
            height={puzzle ? puzzle.size.rows * GRID_SIZE + PADDING * 2 : 0}
            onClick={handleCanvasClick}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          />
        </div>
      </div>
      
      <div className="controls">
        <button onClick={startNewGame} className="btn">New Game</button>
        <button onClick={handleHint} className="btn hint-btn">Hint</button>
        {level > 1 && (
          <button onClick={() => setLevel(l => Math.max(1, l - 1))} className="btn">
            Previous Level
          </button>
        )}
        <button onClick={() => setLevel(l => l + 1)} className="btn">
          Next Level
        </button>
      </div>
      
      <style jsx>{`
        .pips-game {
          padding: 20px;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          max-width: 1200px;
          margin: 0 auto;
        }
        
        .game-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #eee;
        }
        
        h1 {
          margin: 0;
          color: #2c3e50;
        }
        
        .level {
          font-size: 0.8em;
          background: #3498db;
          color: white;
          padding: 3px 8px;
          border-radius: 12px;
          margin-left: 10px;
        }
        
        .score {
          font-size: 1.2em;
          font-weight: bold;
          color: #27ae60;
        }
        
        .hint {
          background: #f8f9fa;
          padding: 10px 15px;
          border-radius: 5px;
          margin-bottom: 15px;
          border-left: 4px solid #3498db;
          font-style: italic;
        }
        
        .game-container {
          display: flex;
          gap: 30px;
          margin: 20px 0;
        }
        
        .game-board {
          flex: 1;
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          padding: 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 400px;
        }
        
        .domino-pool {
          width: 250px;
          background: white;
          border-radius: 8px;
          padding: 15px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .domino-pool h3 {
          margin-top: 0;
          color: #2c3e50;
          padding-bottom: 10px;
          border-bottom: 1px solid #eee;
        }
        
        .dominoes {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 10px;
        }
        
        .domino {
          position: relative;
          width: 60px;
          height: 30px;
          margin: 5px;
          background: #f8f9fa;
          border: 1.5px solid #495057;
          border-radius: 3px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 1px 1px 3px rgba(0, 0, 0, 0.1);
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0;
          overflow: hidden;
        }
        
        .domino::before {
          content: '';
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 1px;
          height: 100%;
          background: #adb5bd;
        }
        
        .domino:hover {
          background: #e9ecef;
          transform: translateY(-2px);
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }
        
        .domino.selected {
          border-color: #3498db;
          background: #e3f2fd;
        }
        
        .domino span {
          flex: 1;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9em;
          font-weight: bold;
          color: #212529;
          position: relative;
        }
        
        .domino span:first-child {
          border-right: 1px solid #adb5bd;
        }
        
        .controls {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          justify-content: center;
        }
        
        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 5px;
          background: #3498db;
          color: white;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .btn:hover {
          background: #2980b9;
          transform: translateY(-2px);
        }
        
        .hint-btn {
          background: #9b59b6;
        }
        
        .hint-btn:hover {
          background: #8e44ad;
        }
        
        @media (max-width: 900px) {
          .game-container {
            flex-direction: column;
          }
          
          .domino-pool {
            width: 100%;
          }
          
          .dominoes {
            flex-direction: row;
            flex-wrap: wrap;
          }
          
          .domino {
            width: calc(50% - 10px);
          }
        }
      `}</style>
    </div>
  );
};

export default PipsGame;
