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
  const gameVars = useRef<GameVars & { 
    hintText?: Phaser.GameObjects.Text;
    levelText?: Phaser.GameObjects.Text;
    scoreText?: Phaser.GameObjects.Text;
    score: number;
  }>({
    grid: [],
    wordSlots: [] as GameSlot[],
    letterTiles: [] as GameTile[],
    draggedTile: null as GameTile | null,
    currentWords: [],
    currentLevel: 0,
    gridSize: { width: 8, height: 8 }, // Reduced grid size to fit better
    cellSize: 50, // Slightly smaller cells to fit the grid
    gridOffset: { x: 50, y: 100 }, // Adjusted offset
    hintText: undefined,
    levelText: undefined,
    scoreText: undefined,
    score: 0
  });
  
  // Color scheme
  const colors = {
    background: 0xf8f9fa,
    gridLine: 0xdee2e6,
    slotEmpty: 0xffffff,
    slotFilled: 0xe9ecef,
    tile: 0x4dabf7,
    tileHover: 0x339af0,
    text: 0x212529,
    success: 0x40c057,
    error: 0xff8787,
    accent: 0x5c7cfa
  };

  // Helper functions
  const onTileDragStart = (tile: Phaser.GameObjects.Container, scene: Phaser.Scene) => {
    if (gameVars.current) {
      gameVars.current.draggedTile = tile as unknown as GameTile;
      
      // Add hover effect with tween
      scene.tweens.add({
        targets: tile,
        scaleX: 1.1,
        scaleY: 1.1,
        duration: 100,
        ease: 'Power1'
      });
      
      // Bring to top
      tile.setDepth(1001);
    }
  };

  const onTileDragEnd = (scene: Phaser.Scene) => {
    const { draggedTile } = gameVars.current;
    
    if (draggedTile) {
      const tile = draggedTile as unknown as Phaser.GameObjects.Container;
      
      // Reset appearance with tween
      scene.tweens.add({
        targets: tile,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
        ease: 'Power1'
      });
      
      // Find the closest slot
      const closestSlot = findClosestSlot(draggedTile);
      
      if (closestSlot) {
        // Snap to slot if close enough
        const distance = Phaser.Math.Distance.Between(
          tile.x, 
          tile.y, 
          closestSlot.x, 
          closestSlot.y
        );
        
        if (distance < 40) { // Snap threshold
          snapToSlot(tile, closestSlot, scene);
        } else {
          returnToOriginalPosition(tile, scene);
        }
      } else {
        returnToOriginalPosition(tile, scene);
      }
      
      gameVars.current.draggedTile = null;
    }
  };

  const findClosestSlot = (tile: Phaser.GameObjects.Container | GameTile): GameSlot | null => {
    let closestSlot: GameSlot | null = null;
    let minDistance = Number.MAX_SAFE_INTEGER;
    
    for (const slot of gameVars.current.wordSlots) {
      const distance = Phaser.Math.Distance.Between(
        tile.x,
        tile.y,
        slot.x,
        slot.y
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        closestSlot = slot;
      }
    }
    
    return closestSlot;
  };

  const snapToSlot = (tile: Phaser.GameObjects.Container, slot: GameSlot, scene: Phaser.Scene) => {
    scene.tweens.add({
      targets: tile,
      x: slot.x,
      y: slot.y,
      duration: 150,
      ease: 'Back.easeOut',
      onComplete: () => {
        // Check if the letter matches the slot
        const slotLetter = slot.getData('letter');
        const tileText = tile.getAt(1) as Phaser.GameObjects.Text;
        const tileLetter = tileText.text;
        
        if (slotLetter === tileLetter) {
          // Correct placement
          slot.setFillStyle(colors.success, 0.3);
          
          // Play success sound if available
          if (gameVars.current.sounds?.success) {
            gameVars.current.sounds.success.play();
          }
          
          // Check if level is complete
          checkLevelComplete();
        } else {
          // Incorrect placement
          slot.setFillStyle(colors.error, 0.3);
          
          // Play error sound if available
          if (gameVars.current.sounds?.error) {
            gameVars.current.sounds.error.play();
          }
          
          // Return to original position after delay
          if (scene && scene.time) {
            scene.time.delayedCall(500, () => {
              returnToOriginalPosition(tile, scene);
            });
          }
        }
      }
    });
  };

  const returnToOriginalPosition = (tile: Phaser.GameObjects.Container, scene: Phaser.Scene) => {
    const originalX = tile.getData('originalX');
    const originalY = tile.getData('originalY');
    
    scene.tweens.add({
      targets: tile,
      x: originalX,
      y: originalY,
      duration: 200,
      ease: 'Back.easeOut',
      onComplete: () => {
        tile.setDepth(0);
      }
    });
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
    
    // Clear previous level with fade out
    gameVars.current.wordSlots.forEach(slot => {
      scene.tweens.add({
        targets: slot,
        alpha: 0,
        duration: 200,
        onComplete: () => slot.destroy()
      });
    });
    
    gameVars.current.letterTiles.forEach(tile => {
      scene.tweens.add({
        targets: tile,
        alpha: 0,
        duration: 200,
        onComplete: () => tile.destroy()
      });
    });
    
    gameVars.current.wordSlots = [];
    gameVars.current.letterTiles = [];
    gameVars.current.draggedTile = null;
    
    // Add level text
    if (gameVars.current.levelText) {
      gameVars.current.levelText.destroy();
    }
    
    gameVars.current.levelText = scene.add.text(
      20, 20, 
      `Level: ${gameVars.current.currentLevel + 1}`, 
      {
        fontSize: '24px',
        fontFamily: 'Arial',
        color: `#${colors.text.toString(16).padStart(6, '0')}`,
        backgroundColor: `#${colors.accent.toString(16).padStart(6, '0')}40`,
        padding: { x: 10, y: 5 },
        borderRadius: 5
      }
    ).setOrigin(0, 0);
    
    // Add score text
    if (!gameVars.current.scoreText) {
      gameVars.current.scoreText = scene.add.text(
        20, 60,
        `Score: ${gameVars.current.score}`,
        {
          fontSize: '20px',
          fontFamily: 'Arial',
          color: `#${colors.text.toString(16).padStart(6, '0')}`,
          backgroundColor: `#${colors.accent.toString(16).padStart(6, '0')}40`,
          padding: { x: 10, y: 5 },
          borderRadius: 5
        }
      ).setOrigin(0, 0);
    }

    // Get current level words
    const difficulty = gameVars.current.currentLevel < 3 ? 'easy' : 
                     gameVars.current.currentLevel < 6 ? 'medium' : 'hard';
    const currentWords = [...wordLists[difficulty]];
    gameVars.current.currentWords = currentWords;
    
    // Initialize grid with words
    gameVars.current.grid = initGrid(currentWords);
    
    // Log the grid for debugging
    console.log('Grid:', gameVars.current.grid);
    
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

    // Create grid background
    const { cellSize, gridOffset, gridSize } = gameVars.current;
    
    // Calculate grid dimensions
    const gridWidth = gridSize.width * cellSize;
    const gridHeight = gridSize.height * cellSize;
    
    // Center the grid horizontally
    const centeredX = (1000 - gridWidth) / 2;
    gameVars.current.gridOffset.x = centeredX;
    
    // Draw grid background
    const gridBg = scene.add.rectangle(
      centeredX + gridWidth / 2,
      gridOffset.y + gridHeight / 2,
      gridWidth,
      gridHeight,
      colors.background,
      0.5
    );
    
    // Draw grid lines
    for (let i = 0; i <= gridSize.width; i++) {
      scene.add.line(
        centeredX + i * cellSize,
        gridOffset.y,
        0, 0,
        0, gridHeight,
        colors.gridLine
      ).setOrigin(0, 0);
    }
    
    for (let i = 0; i <= gridSize.height; i++) {
      scene.add.line(
        centeredX,
        gridOffset.y + i * cellSize,
        0, 0,
        gridWidth, 0,
        colors.gridLine
      ).setOrigin(0, 0);
    }
    
    // Create slots
    for (let y = 0; y < gridSize.height; y++) {
      for (let x = 0; x < gridSize.width; x++) {
        // Skip empty cells
        if (!gameVars.current.grid[y] || !gameVars.current.grid[y][x]) continue;
        
        const slotX = gridOffset.x + x * cellSize + cellSize / 2;
        const slotY = gridOffset.y + y * cellSize + cellSize / 2;
        
        const slot = scene.add.rectangle(
          slotX,
          slotY,
          cellSize - 6,
          cellSize - 6,
          colors.slotEmpty,
          1
        )
          .setStrokeStyle(2, colors.gridLine)
          .setInteractive(
            new Phaser.Geom.Rectangle(
              -cellSize/2 + 3, 
              -cellSize/2 + 3, 
              cellSize - 6, 
              cellSize - 6
            ),
            Phaser.Geom.Rectangle.Contains
          )
          .on('pointerdown', () => onSlotClick(x, y))
          .on('pointerover', () => {
            if (gameVars.current.draggedTile) {
              slot.fillColor = colors.tileHover;
            }
          })
          .on('pointerout', () => {
            if (!slot.getData('hasTile')) {
              slot.fillColor = colors.slotEmpty;
            } else {
              slot.fillColor = colors.slotFilled;
            }
          });
        
        // Store grid position in slot data
        slot.setData('gridX', x);
        slot.setData('gridY', y);
        slot.setData('hasTile', false);
        slot.setData('tileLetter', null);
        
        // Add letter indicator (for debugging)
        if (process.env.NODE_ENV === 'development') {
          scene.add.text(
            slotX - cellSize/2 + 2, 
            slotY - cellSize/2 + 2, 
            gameVars.current.grid[y][x] || '', 
            { 
              fontSize: '10px', 
              color: '#aaa',
              fontStyle: 'italic'
            }
          ).setOrigin(0, 0);
        }
        
        gameVars.current.wordSlots.push(slot);
      }
    }

    // Create letter tiles from all words
    const allLetters = currentWords.flatMap(wordData => wordData.word.split(''));
    const uniqueLetters = [...new Set(allLetters)];
    const letters = shuffleArray(uniqueLetters);
    
    // Position tiles first to calculate positions
    const tilesStartX = gridOffset.x + (gridSize.width * cellSize - (letters.length * (cellSize + 10) - 10)) / 2 + cellSize/2;
    const tilesStartY = gridOffset.y + gridSize.height * cellSize + 30 + cellSize/2;
    
    // Create letter tiles container with higher depth
    const tilesContainer = scene.add.container(0, 0).setDepth(1000);
    
    // Create background for the tiles area
    const tilesBg = scene.add.rectangle(
      gridOffset.x + (gridSize.width * cellSize) / 2,
      gridOffset.y + gridSize.height * cellSize + 30 + (cellSize * 1.5) / 2,
      gridSize.width * cellSize,
      cellSize * 1.5,
      colors.background,
      0.8
    );
    
    // Add border (don't make it interactive to avoid blocking clicks)
    tilesBg.setStrokeStyle(1, colors.gridLine);
    tilesContainer.add(tilesBg);
    
    // Add drop shadow using graphics
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.1);
    shadow.fillRoundedRect(
      gridOffset.x + 2,
      gridOffset.y + gridSize.height * cellSize + 32,
      gridSize.width * cellSize,
      cellSize * 1.5,
      4
    );
    shadow.setDepth(-1);
    tilesContainer.add(shadow);
    
    // Add title for letter bank
    scene.add.text(
      gridOffset.x,
      tilesStartY - cellSize/2 - 20,
      'Drag letters to the grid:',
      {
        fontSize: '16px',
        color: `#${colors.text.toString(16).padStart(6, '0')}`,
        fontFamily: 'Arial'
      }
    ).setOrigin(0, 0.5);
    
    letters.forEach((letter, index) => {
      // Create a container for each tile for better interaction handling
      const tileContainer = scene.add.container(
        tilesStartX + (index * (cellSize + 10)),
        tilesStartY
      ).setDepth(1001);
      
      // Create the tile background
      const tileBg = scene.add.graphics()
        .fillStyle(parseInt(colors.tile.toString(16).padStart(6, '0'), 16))
        .fillRoundedRect(
          -cellSize/2,
          -cellSize/2,
          cellSize,
          cellSize,
          4
        )
        .lineStyle(1, parseInt(colors.text.toString(16).padStart(6, '0'), 16))
        .strokeRoundedRect(
          -cellSize/2,
          -cellSize/2,
          cellSize,
          cellSize,
          4
        );
      
      // Create the letter text
      const tileText = scene.add.text(
        0,
        0,
        letter.toUpperCase(),
        {
          fontSize: `${Math.floor(cellSize * 0.6)}px`,
          color: `#${colors.text.toString(16).padStart(6, '0')}`,
          fontFamily: 'Arial',
          align: 'center',
        }
      ).setOrigin(0.5);
      
      // Add elements to container
      tileContainer.add([tileBg, tileText]);
      
      // Set up interactivity on the container
      tileContainer.setSize(cellSize, cellSize);
      tileContainer.setInteractive(
        new Phaser.Geom.Rectangle(
          -cellSize/2, 
          -cellSize/2, 
          cellSize, 
          cellSize
        ),
        Phaser.Geom.Rectangle.Contains
      );
      
      // Store the tile reference
      const tile = tileContainer as unknown as GameTile;
      // Store the original position
      tileContainer.setData('originalX', tilesStartX + (index * (cellSize + 10)));
      tileContainer.setData('originalY', tilesStartY);
      
      // Store the tile's original scale for hover effect
      tileContainer.setData('originalScale', 1);
      
      // Store the original position for dragging
      const originalX = tileContainer.x;
      const originalY = tileContainer.y;
      let isDragging = false;

      // Set up event handlers
      tileContainer
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          isDragging = true;
          onTileDragStart(tileContainer, scene);
          // Bring to front
          tileContainer.setDepth(1001);
        })
        .on('pointerup', () => {
          if (isDragging) {
            onTileDragEnd(scene);
            isDragging = false;
          }
        })
        .on('pointerout', () => {
          if (isDragging) {
            onTileDragEnd(scene);
            isDragging = false;
          }
        })
        .on('pointermove', (pointer: Phaser.Input.Pointer) => {
          if (isDragging && pointer.isDown) {
            tileContainer.x = pointer.x;
            tileContainer.y = pointer.y;
          }
        });

      // Hover effects
      tileContainer.on('pointerover', () => {
        if (!gameVars.current.draggedTile) {
          tileContainer.setData('originalScale', tileContainer.scaleX);
          scene.tweens.add({
            targets: tileContainer,
            scaleX: 1.1,
            scaleY: 1.1,
            duration: 100,
            ease: 'Power1'
          });
        }
      });

      tileContainer.on('pointerout', () => {
        if (!gameVars.current.draggedTile || gameVars.current.draggedTile !== tileContainer) {
          const originalScale = tileContainer.getData('originalScale') || 1;
          scene.tweens.add({
            targets: tileContainer,
            scaleX: originalScale,
            scaleY: originalScale,
            duration: 100,
            ease: 'Power1'
          });
        }
      });
      
      // Add to game variables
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
          width: 1000,
          height: 1000, // Increased height to accommodate the grid and controls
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-2 text-indigo-800">Word Fill Puzzle</h1>
        <p className="text-center text-indigo-600 mb-6">
          Drag and drop letters to complete the crossword
        </p>
        
        <div 
          ref={gameContainer} 
          className="w-full bg-white rounded-xl shadow-xl overflow-hidden"
          style={{
            height: 'calc(100vh - 180px)',
            minHeight: '800px',
            maxHeight: '1000px',
            background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
            margin: '0 auto',
            maxWidth: '1200px'
          }}
        >
          {!gameInitialized && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm">
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500 mb-4"></div>
              <p className="text-gray-600 text-lg">Loading game...</p>
              <p className="text-gray-500 text-sm mt-2">This may take a moment</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 text-center">
          <div className="inline-flex items-center space-x-4 bg-white/80 backdrop-blur-sm px-6 py-3 rounded-full shadow-sm">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-green-400"></span>
              <span className="text-sm text-gray-600">Drag letters to the grid</span>
            </div>
            <div className="h-6 w-px bg-gray-200"></div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-blue-400"></span>
              <span className="text-sm text-gray-600">Complete all words to advance</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PuzzleGame;
