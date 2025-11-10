import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// Type definitions
type GameTile = Phaser.GameObjects.Text & {
  text: string;
  visible: boolean;
  setVisible: (visible: boolean) => GameTile;
  setDepth: (value: number) => GameTile;
  getBounds: () => Phaser.Geom.Rectangle;
  x: number;
  y: number;
  setInteractive: () => GameTile;
  on: (event: string, callback: Function, context?: any) => GameTile;
  setOrigin: (x: number, y?: number) => GameTile;
  destroy: (fromScene?: boolean) => void;
  setData: (key: string, value: any) => GameTile;
  getData: (key: string) => any;
};

type GameSlot = Phaser.GameObjects.Rectangle & {
  setData: (key: string, value: any) => GameSlot;
  getData: (key: string) => any;
  x: number;
  y: number;
  setInteractive: (config?: Phaser.Types.Input.InputConfiguration) => GameSlot;
  on: (event: string, callback: Function, context?: any) => GameSlot;
  setStrokeStyle: (lineWidth: number, color: number, alpha?: number) => GameSlot;
  destroy: (fromScene?: boolean) => void;
  getBounds: (output?: Phaser.Geom.Rectangle) => Phaser.Geom.Rectangle;
  setOrigin: (x: number, y?: number) => GameSlot;
};

interface WordPosition {
  x: number;
  y: number;
  direction: 'horizontal' | 'vertical';
}

interface WordData {
  word: string;
  hint: string;
  position: WordPosition;
}

interface WordLists {
  easy: WordData[];
  medium: WordData[];
  hard: WordData[];
}

interface GameVars {
  grid: (string | null)[][];
  wordSlots: GameSlot[];
  letterTiles: GameTile[];
  draggedTile: GameTile | null;
  currentWords: WordData[];
  currentLevel: number;
  gridSize: { width: number; height: number };
  cellSize: number;
  gridOffset: { x: number; y: number };
}

// Game configuration will be created after Phaser is loaded

// Game component
const PuzzleGame: React.FC = () => {
  const gameContainer = useRef<HTMLDivElement>(null);
  const [gameInitialized, setGameInitialized] = useState(false);
  const phaserGameRef = useRef<Phaser.Game | null>(null);

  // Game variables with proper typing
  const gameVars = useRef<GameVars & { hintText?: Phaser.GameObjects.Text }>({
    grid: [],
    wordSlots: [] as GameSlot[],
    letterTiles: [] as GameTile[],
    draggedTile: null as GameTile | null,
    currentWords: [],
    currentLevel: 0,
    gridSize: { width: 10, height: 10 },
    cellSize: 40,
    gridOffset: { x: 100, y: 100 },
    hintText: undefined
  });

  // Helper functions
  const onTileDragStart = (tile: GameTile) => {
    if (gameVars.current) {
      gameVars.current.draggedTile = tile;
    }
  };

  const onTileDragEnd = (scene: Phaser.Scene) => {
    if (!gameVars.current?.draggedTile) return;
    
    const tile = gameVars.current.draggedTile;
    const tileBounds = tile.getBounds();
    let slotFilled = false;
    
    // Find the closest slot to the dropped position
    let closestSlot: GameSlot | null = null;
    let minDistance = Infinity;
    
    gameVars.current.wordSlots.forEach(slot => {
      if (slot.getData('hasTile')) return;
      
      const slotBounds = slot.getBounds();
      if (Phaser.Geom.Rectangle.Overlaps(tileBounds, slotBounds)) {
        const dx = tile.x - slot.x;
        const dy = tile.y - slot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < minDistance) {
          minDistance = distance;
          closestSlot = slot;
        }
      }
    });
    
    if (closestSlot) {
      // Check if the letter matches the grid
      const gridX = closestSlot.getData('gridX');
      const gridY = closestSlot.getData('gridY');
      const expectedLetter = gameVars.current.grid[gridY][gridX];
      
      if (tile.text === expectedLetter) {
        // Place tile in slot
        tile.x = closestSlot.x;
        tile.y = closestSlot.y;
        tile.setVisible(true);
        
        // If there was already a tile in this slot, return it to the pool
        if (closestSlot.getData('hasTile')) {
          const existingLetter = closestSlot.getData('tileLetter');
          const existingTile = gameVars.current.letterTiles.find(
            t => t.text === existingLetter && !t.visible
          );
          
          if (existingTile) {
            existingTile.setVisible(true);
            existingTile.x = existingTile.getData('originalX');
            existingTile.y = existingTile.getData('originalY');
          }
        }
        
        closestSlot.setData('hasTile', true);
        closestSlot.setData('tileLetter', tile.text);
        slotFilled = true;
        
        // Check if all words are complete
        checkAllWordsComplete(scene);
      }
    }
    
    // Return tile to original position if not placed in a valid slot
    if (!slotFilled) {
      tile.x = tile.getData('originalX');
      tile.y = tile.getData('originalY');
    }
    
    gameVars.current.draggedTile = null;
  };

  const onSlotClick = (x: number, y: number) => {
    if (!gameVars.current) return;
    
    const slot = gameVars.current.wordSlots.find(s => 
      s.getData('gridX') === x && s.getData('gridY') === y
    );
    
    if (!slot || !slot.getData('hasTile')) return;
    
    const tileLetter = slot.getData('tileLetter');
    const tile = gameVars.current.letterTiles.find((t: GameTile) => 
      t.text === tileLetter && !t.visible
    );
    
    if (tile) {
      // Return tile to its original position
      tile.setVisible(true);
      tile.x = tile.getData('originalX');
      tile.y = tile.getData('originalY');
      
      slot.setData('hasTile', false);
      slot.setData('tileLetter', null);
    }
  };

  const checkWordComplete = (scene: Phaser.Scene) => {
    if (!gameVars.current) return;
    
    const word = gameVars.current.wordSlots
      .map((slot: GameSlot) => slot.getData('tileLetter') || '')
      .join('');
    
    if (word === gameVars.current.currentWord) {
      // Level completed
      scene.add.text(400, 400, 'Level Complete!', {
        fontSize: '32px',
        color: '#2ecc71',
        fontFamily: 'Arial'
      }).setOrigin(0.5);
      
      // Add next level button
      scene.add.text(400, 450, 'Next Level', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#3498db',
        padding: { x: 20, y: 10 },
        fontFamily: 'Arial'
      })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerdown', () => {
          if (gameVars.current) {
            gameVars.current.currentLevel++;
            startLevel(scene);
          }
        });
    }
  };

  // Initialize the game grid
  const initGrid = (words: WordData[]) => {
    if (!gameVars.current) return [];
    
    const { width, height } = gameVars.current.gridSize;
    const grid: (string | null)[][] = Array(height).fill(null).map(() => Array(width).fill(null));
    
    // Place words on the grid
    words.forEach(wordData => {
      const { word, position } = wordData;
      const { x, y, direction } = position;
      
      for (let i = 0; i < word.length; i++) {
        const char = word[i];
        const row = direction === 'horizontal' ? y : y + i;
        const col = direction === 'horizontal' ? x + i : x;
        
        if (row >= 0 && row < height && col >= 0 && col < width) {
          // If the cell is empty or has the same letter, place the letter
          if (!grid[row][col] || grid[row][col] === char) {
            grid[row][col] = char;
          }
        }
      }
    });
    
    return grid;
  };

  // Check if all words are correctly placed
  const checkAllWordsComplete = (scene: Phaser.Scene) => {
    if (!gameVars.current) return;
    
    const allCorrect = gameVars.current.wordSlots.every(slot => {
      const hasTile = slot.getData('hasTile');
      const tileLetter = slot.getData('tileLetter');
      const gridX = slot.getData('gridX');
      const gridY = slot.getData('gridY');
      
      if (!hasTile || !tileLetter || gridX === undefined || gridY === undefined) return false;
      
      // Check if the placed letter matches the grid
      return gameVars.current?.grid[gridY][gridX] === tileLetter;
    });
    
    if (allCorrect) {
      // Level completed
      scene.add.text(400, 400, 'Level Complete!', {
        fontSize: '32px',
        color: '#2ecc71',
        fontFamily: 'Arial'
      }).setOrigin(0.5);
      
      // Add next level button
      scene.add.text(400, 450, 'Next Level', {
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#3498db',
        padding: { x: 20, y: 10 },
        fontFamily: 'Arial'
      })
        .setOrigin(0.5)
        .setInteractive()
        .on('pointerdown', () => {
          if (gameVars.current) {
            gameVars.current.currentLevel++;
            startLevel(scene);
          }
        });
    }
  };

  // Start level function
  const startLevel = (scene: Phaser.Scene) => {
    if (!gameVars.current) return;
    
    // Clear previous level
    gameVars.current.wordSlots.forEach(slot => slot.destroy());
    gameVars.current.letterTiles.forEach(tile => tile.destroy());
    gameVars.current.wordSlots = [];
    gameVars.current.letterTiles = [];
    gameVars.current.draggedTile = null;

    // Get current level words
    const difficulty = gameVars.current.currentLevel < 3 ? 'easy' : 
                     gameVars.current.currentLevel < 6 ? 'medium' : 'hard';
    const currentWords = [...wordLists[difficulty]];
    gameVars.current.currentWords = currentWords;
    
    // Initialize grid with words
    gameVars.current.grid = initGrid(currentWords);
    
    // Clear previous hint if exists
    if (gameVars.current.hintText) {
      gameVars.current.hintText.destroy();
    }
    
    // Create hints text
    const hintsText = currentWords.map((word, index) => 
      `${index + 1}. ${word.hint}`
    ).join('\n');
    
    gameVars.current.hintText = scene.add.text(
      gameVars.current.gridOffset.x + gameVars.current.gridSize.width * gameVars.current.cellSize + 20, 
      gameVars.current.gridOffset.y, 
      `Hints:\n${hintsText}`, 
      {
        fontSize: '14px',
        color: '#555',
        fontFamily: 'Arial',
        align: 'left',
        wordWrap: { width: 200, useAdvancedWrap: true }
      }
    );

    // Create grid slots
    const { cellSize, gridOffset, gridSize } = gameVars.current;
    
    // Draw grid and create slots
    for (let y = 0; y < gridSize.height; y++) {
      for (let x = 0; x < gridSize.width; x++) {
        // Skip empty cells
        if (!gameVars.current.grid[y][x]) continue;
        
        const slotX = gridOffset.x + x * cellSize + cellSize / 2;
        const slotY = gridOffset.y + y * cellSize + cellSize / 2;
        
        const slot = scene.add.rectangle(
          slotX,
          slotY,
          cellSize - 4,
          cellSize - 4,
          0xffffff,
          1
        )
          .setStrokeStyle(1, 0xcccccc)
          .setInteractive()
          .on('pointerdown', () => onSlotClick(x, y));
        
        // Store grid position in slot data
        slot.setData('gridX', x);
        slot.setData('gridY', y);
        slot.setData('hasTile', false);
        slot.setData('tileLetter', null);
        
        gameVars.current.wordSlots.push(slot);
        
        // Add grid coordinates (for debugging)
        scene.add.text(
          slotX - cellSize/2 + 2, 
          slotY - cellSize/2 + 2, 
          `${x},${y}`, 
          { fontSize: '8px', color: '#ccc' }
        );
      }
    }

    // Create letter tiles from all words
    const allLetters = currentWords.flatMap(wordData => wordData.word.split(''));
    const uniqueLetters = [...new Set(allLetters)];
    const letters = shuffleArray(uniqueLetters);
    
    // Create letter tiles
    const tilesStartX = 100;
    const tilesStartY = gridOffset.y + gridSize.height * cellSize + 30;
    
    letters.forEach((letter, index) => {
      const tile = scene.add.text(
        tilesStartX + (index * (cellSize + 10)),
        tilesStartY,
        letter,
        {
          fontSize: '20px',
          color: '#333',
          fontFamily: 'Arial',
          backgroundColor: '#aaccff',
          padding: { x: 10, y: 8 },
        }
      )
        .setOrigin(0.5)
        .setInteractive()
        .setData('originalX', tilesStartX + (index * (cellSize + 10)))
        .setData('originalY', tilesStartY)
        .on('pointerdown', () => onTileDragStart(tile))
        .on('pointerup', () => onTileDragEnd(scene))
        .on('pointerout', () => onTileDragEnd(scene))
        .on('pointermove', (pointer: Phaser.Input.Pointer) => {
          if (pointer.isDown && gameVars.current?.draggedTile === tile) {
            tile.x = pointer.x;
            tile.y = pointer.y;
          }
        });

      gameVars.current.letterTiles.push(tile);
    });
  };

  // Sample word list with difficulty levels and positions
  const wordLists: WordLists = {
    easy: [
      { 
        word: 'APPLE', 
        hint: 'A common red or green fruit',
        position: { x: 1, y: 1, direction: 'horizontal' }
      },
      { 
        word: 'TEA', 
        hint: 'A hot drink made from leaves',
        position: { x: 3, y: 0, direction: 'vertical' }
      },
      { 
        word: 'PEN', 
        hint: 'Used for writing with ink',
        position: { x: 1, y: 3, direction: 'vertical' }
      },
    ],
    medium: [
      { 
        word: 'BANANA', 
        hint: 'A long curved fruit with yellow skin',
        position: { x: 2, y: 2, direction: 'horizontal' }
      },
      { 
        word: 'ELEPHANT', 
        hint: 'A large mammal with a trunk',
        position: { x: 1, y: 1, direction: 'vertical' }
      },
      { 
        word: 'UMBRELLA', 
        hint: 'Used to protect from rain',
        position: { x: 5, y: 1, direction: 'vertical' }
      },
    ],
    hard: [
      { 
        word: 'KALEIDOSCOPE', 
        hint: 'Optical instrument with changing patterns',
        position: { x: 0, y: 0, direction: 'horizontal' }
      },
      { 
        word: 'EXTRAVAGANZA', 
        hint: 'Elaborate and spectacular display',
        position: { x: 4, y: 2, direction: 'vertical' }
      },
      { 
        word: 'QUINTESSENCE', 
        hint: 'The most perfect or typical example',
        position: { x: 6, y: 0, direction: 'horizontal' }
      },
    ]
  };

  // Shuffle array function
  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Load Phaser dynamically on client side
  useEffect(() => {
    // Skip on server-side
    if (typeof window === 'undefined') return;
    
    // Store the current ref to avoid closure issues
    const currentGameContainer = gameContainer.current;
    if (!currentGameContainer) return;
    
    // Cleanup function
    const cleanup = () => {
      // Clear game objects
      if (gameVars.current) {
        gameVars.current.wordSlots = [];
        gameVars.current.letterTiles = [];
        gameVars.current.draggedTile = null;
        if (gameVars.current.hintText) {
          gameVars.current.hintText.destroy();
          gameVars.current.hintText = undefined;
        }
      }
      
      // Clean up Phaser instance
      if (phaserGameRef.current) {
        try {
          phaserGameRef.current.destroy(true);
        } catch (e) {
          console.warn('Error while destroying Phaser instance:', e);
        }
        phaserGameRef.current = null;
      }
      
      if ((window as any).__PHASER_GAME_INSTANCE__) {
        (window as any).__PHASER_GAME_INSTANCE__ = null;
      }  
    };

    // Clean up any existing game instance
    cleanup();

    const loadPhaser = async () => {
      try {
        const PhaserModule = await import('phaser');
        
        // Initialize game after Phaser is loaded
        if (phaserGameRef.current) return; // Skip if already initialized
        
        const config: Phaser.Types.Core.GameConfig = {
          type: PhaserModule.AUTO,
          width: 800,
          height: 600,
          parent: currentGameContainer,
          scene: {
            preload: function(this: Phaser.Scene) {
              // Load any assets here if needed
            },
            create: function(this: Phaser.Scene) {
                // Add title
                this.add.text(400, 50, 'Word Fill Puzzle', {
                  fontSize: '32px',
                  color: '#333',
                  fontFamily: 'Arial'
                }).setOrigin(0.5);
                
                // Start the first level
                startLevel(this);
              },
              update: function() {
                // Update logic if needed
              }
            },
            physics: {
              default: 'arcade',
              arcade: {
                gravity: { x: 0, y: 0 },
                debug: false
              }
            }
        };
        
        phaserGameRef.current = new PhaserModule.Game(config);
        (window as any).__PHASER_GAME_INSTANCE__ = phaserGameRef.current;
        setGameInitialized(true);
      } catch (error) {
        console.error('Error initializing Phaser:', error);
      }
    };
    
    // Initialize the game
    loadPhaser().catch(error => {
      console.error('Failed to load Phaser:', error);
    });
    
    // Cleanup function for the effect
    return () => {
      cleanup();
    };
  }, []); // Empty dependency array means this effect runs once on mount

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-6">Word Fill Puzzle</h1>
        <div ref={gameContainer} className="w-full h-[600px] bg-white rounded-lg shadow-lg">
          {!gameInitialized && (
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-gray-600">Loading game...</p>
            </div>
          )}
        </div>
        <div className="mt-6 text-center">
          <p className="text-gray-600 mb-4">
            Drag and drop the letters to fill in the blanks and complete the word.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PuzzleGame;
