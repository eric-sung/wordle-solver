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

interface WordData {
  word: string;
  hint: string;
}

interface WordLists {
  easy: WordData[];
  medium: WordData[];
  hard: WordData[];
}

interface GameVars {
  wordSlots: GameSlot[];
  letterTiles: GameTile[];
  draggedTile: GameTile | null;
  currentWord: string;
  currentLevel: number;
}

// Game configuration will be created after Phaser is loaded

// Game component
const PuzzleGame: React.FC = () => {
  const gameContainer = useRef<HTMLDivElement>(null);
  const [gameInitialized, setGameInitialized] = useState(false);
  const phaserGameRef = useRef<Phaser.Game | null>(null);

  // Game variables with proper typing
  const gameVars = useRef<GameVars & { hintText?: Phaser.GameObjects.Text }>({
    wordSlots: [] as GameSlot[],
    letterTiles: [] as GameTile[],
    draggedTile: null as GameTile | null,
    currentWord: '',
    currentLevel: 0,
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

    gameVars.current.wordSlots.forEach((slot, index) => {
      if (slot.getData('hasTile')) return;
      
      const slotBounds = slot.getBounds();
      if (Phaser.Geom.Rectangle.Overlaps(tileBounds, slotBounds)) {
        // Place tile in slot
        tile.x = slot.x;
        tile.y = slot.y;
        slot.setData('hasTile', true);
        slot.setData('tileLetter', tile.text);
        gameVars.current.draggedTile = null;
        slotFilled = true;
        
        // Check if word is complete
        checkWordComplete(scene);
      }
    });

    // Return tile to original position if not placed in a slot
    if (!slotFilled && gameVars.current.draggedTile) {
      const tileIndex = gameVars.current.letterTiles.indexOf(tile);
      const tilesStartX = 400 - ((gameVars.current.letterTiles.length * 60) / 2);
      tile.x = tilesStartX + (tileIndex * 60);
      tile.y = 300;
      gameVars.current.draggedTile = null;
    }
  };

  const onSlotClick = (slotIndex: number) => {
    if (!gameVars.current) return;
    
    const slot = gameVars.current.wordSlots[slotIndex];
    if (!slot || !slot.getData('hasTile')) return;
    
    const tileLetter = slot.getData('tileLetter');
    const tile = gameVars.current.letterTiles.find((t: GameTile) => t.text === tileLetter && !t.visible);
    
    if (tile) {
      tile.setVisible(true);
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

  // Start level function
  const startLevel = (scene: Phaser.Scene) => {
    if (!gameVars.current) return;
    
    // Clear previous level
    gameVars.current.wordSlots.forEach(slot => slot.destroy());
    gameVars.current.letterTiles.forEach(tile => tile.destroy());
    gameVars.current.wordSlots = [];
    gameVars.current.letterTiles = [];
    gameVars.current.draggedTile = null;

    // Get current level word
    const difficulty = gameVars.current.currentLevel < 3 ? 'easy' : 
                     gameVars.current.currentLevel < 6 ? 'medium' : 'hard';
    const wordData = wordLists[difficulty][gameVars.current.currentLevel % 3];
    gameVars.current.currentWord = wordData.word;
    
    // Clear previous hint if exists
    if (gameVars.current.hintText) {
      gameVars.current.hintText.destroy();
    }
    
    // Create new hint text
    gameVars.current.hintText = scene.add.text(400, 100, `Hint: ${wordData.hint}`, {
      fontSize: '18px',
      color: '#555',
      fontFamily: 'Arial',
      align: 'center',
      wordWrap: { width: 700, useAdvancedWrap: true }
    }).setOrigin(0.5);

    // Create word slots
    const wordLength = gameVars.current.currentWord.length;
    const startX = 400 - ((wordLength * 60) / 2);
    
    // Create slots for each letter
    for (let i = 0; i < wordLength; i++) {
      const slot = scene.add.rectangle(
        startX + (i * 60),
        200,
        50,
        50,
        0xffffff,
        1
      )
        .setStrokeStyle(2, 0x333333)
        .setInteractive()
        .on('pointerdown', () => onSlotClick(i));
      
      gameVars.current.wordSlots.push(slot);
      slot.setData('hasTile', false);
      slot.setData('tileLetter', null);
    }

    // Create letter tiles
    const letters = shuffleArray([...gameVars.current.currentWord.split('')]);
    const tilesStartX = 400 - ((letters.length * 60) / 2);
    
    letters.forEach((letter, index) => {
      const tile = scene.add.text(
        tilesStartX + (index * 60),
        300,
        letter,
        {
          fontSize: '24px',
          color: '#333',
          fontFamily: 'Arial',
          backgroundColor: '#aaccff',
          padding: { x: 15, y: 10 },
        }
      )
        .setOrigin(0.5)
        .setInteractive()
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

  // Sample word list with difficulty levels
  const wordLists: WordLists = {
    easy: [
      { word: 'APPLE', hint: 'A common red or green fruit' },
      { word: 'TIGER', hint: 'A large wild cat with stripes' },
      { word: 'MUSIC', hint: 'Vocal or instrumental sounds' },
    ],
    medium: [
      { word: 'BANANA', hint: 'A long curved fruit with yellow skin' },
      { word: 'ELEPHANT', hint: 'A large mammal with a trunk' },
      { word: 'UMBRELLA', hint: 'Used to protect from rain' },
    ],
    hard: [
      { word: 'KALEIDOSCOPE', hint: 'Optical instrument with changing patterns' },
      { word: 'EXTRAVAGANZA', hint: 'Elaborate and spectacular display' },
      { word: 'QUINTESSENCE', hint: 'The most perfect or typical example' },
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
