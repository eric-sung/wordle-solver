import React, { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

// Types
type Cell = {
  value: string;
  isEditable: boolean;
  isSelected: boolean;
  row: number;
  col: number;
  acrossWordIndex?: number;
  downWordIndex?: number;
};

type Word = {
  word: string;
  clue: string;
  startRow: number;
  startCol: number;
  direction: 'across' | 'down';
  number: number;
};

// Sample puzzle data
const SAMPLE_PUZZLE = {
  title: 'Fill-Ins Puzzle',
  author: 'Wordle Solver',
  gridSize: 5,
  words: [
    {
      word: 'APPLE',
      clue: 'A popular fruit',
      startRow: 0,
      startCol: 0,
      direction: 'across',
      number: 1
    },
    {
      word: 'GRAPE',
      clue: 'Small, sweet fruit',
      startRow: 0,
      startCol: 0,
      direction: 'down',
      number: 1
    },
    {
      word: 'LEMON',
      clue: 'Yellow citrus fruit',
      startRow: 1,
      startCol: 2,
      direction: 'across',
      number: 3
    },
    {
      word: 'PEACH',
      clue: 'Fuzzy fruit with a pit',
      startRow: 2,
      startCol: 0,
      direction: 'down',
      number: 2
    },
    {
      word: 'MANGO',
      clue: 'Tropical yellow fruit',
      startRow: 4,
      startCol: 1,
      direction: 'across',
      number: 4
    }
  ] as Word[]
};

// Helper function to create empty grid
const createEmptyGrid = (size: number): Cell[][] => {
  return Array(size).fill(null).map((_, row) => 
    Array(size).fill(null).map((_, col) => ({
      value: '',
      isEditable: false,
      isSelected: false,
      row,
      col
    }))
  );
};

// Helper function to create puzzle grid with words
const createPuzzleGrid = (words: Word[]): { grid: Cell[][]; acrossWords: Word[]; downWords: Word[] } => {
  const gridSize = 5; // Fixed 5x5 grid for 5-letter words
  const grid = createEmptyGrid(gridSize);
  const acrossWords: Word[] = [];
  const downWords: Word[] = [];

  words.forEach(word => {
    const { word: wordText, startRow, startCol, direction, number, clue } = word;
    const wordObj = { ...word };
    
    if (direction === 'across') {
      acrossWords.push(wordObj);
    } else {
      downWords.push(wordObj);
    }

    // Place word on grid
    for (let i = 0; i < wordText.length; i++) {
      const row = direction === 'across' ? startRow : startRow + i;
      const col = direction === 'across' ? startCol + i : startCol;
      
      if (row < gridSize && col < gridSize) {
        grid[row][col].value = wordText[i];
        grid[row][col].isEditable = false; // Initially all letters are fixed
        
        if (direction === 'across') {
          grid[row][col].acrossWordIndex = acrossWords.length - 1;
        } else {
          grid[row][col].downWordIndex = downWords.length - 1;
        }
      }
    }
  });

  // Randomly remove 1-4 letters from each word
  [acrossWords, downWords].flat().forEach(word => {
    const { startRow, startCol, direction } = word;
    const wordLength = word.word.length;
    const lettersToRemove = 1 + Math.floor(Math.random() * 4); // 1-4 letters to remove
    
    // Create array of letter indices and shuffle
    const indices = Array.from({ length: wordLength }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    
    // Remove the first 'lettersToRemove' letters
    for (let i = 0; i < Math.min(lettersToRemove, indices.length); i++) {
      const pos = indices[i];
      const row = direction === 'across' ? startRow : startRow + pos;
      const col = direction === 'across' ? startCol + pos : startCol;
      
      if (row < gridSize && col < gridSize) {
        grid[row][col].value = '';
        grid[row][col].isEditable = true;
      }
    }
  });

  return { grid, acrossWords, downWords };
};

const FillInsGame = () => {
  const [grid, setGrid] = useState<Cell[][]>([]);
  const [acrossWords, setAcrossWords] = useState<Word[]>([]);
  const [downWords, setDownWords] = useState<Word[]>([]);
  const [selectedCell, setSelectedCell] = useState<{row: number; col: number} | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [currentDirection, setCurrentDirection] = useState<'across' | 'down'>('across');
  const [selectedWord, setSelectedWord] = useState<number | null>(null);

  // Initialize the puzzle
  useEffect(() => {
    const { grid: newGrid, acrossWords: newAcrossWords, downWords: newDownWords } = 
      createPuzzleGrid(SAMPLE_PUZZLE.words);
    
    setGrid(newGrid);
    setAcrossWords(newAcrossWords);
    setDownWords(newDownWords);
  }, []);

  // Check if puzzle is complete
  const checkCompletion = useCallback(() => {
    if (grid.length === 0) return false;
    
    // Check if all editable cells are filled
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[0].length; col++) {
        const cell = grid[row][col];
        if (cell.isEditable && !cell.value) {
          return false;
        }
      }
    }
    
    // Check if all words are correct
    const allWords = [...acrossWords, ...downWords];
    for (const word of allWords) {
      const { startRow, startCol, direction, word: targetWord } = word;
      let currentWord = '';
      
      for (let i = 0; i < targetWord.length; i++) {
        const row = direction === 'across' ? startRow : startRow + i;
        const col = direction === 'across' ? startCol + i : startCol;
        
        if (row >= grid.length || col >= grid[0].length) continue;
        
        const cell = grid[row][col];
        currentWord += cell.value || '_';
      }
      
      if (currentWord !== targetWord) {
        return false;
      }
    }
    
    return true;
  }, [grid, acrossWords, downWords]);

  // Handle cell selection
  const handleCellClick = (row: number, col: number) => {
    if (!grid[row][col].isEditable) return;
    
    // Deselect all cells
    const newGrid = grid.map(row => 
      row.map(cell => ({
        ...cell,
        isSelected: false
      }))
    );
    
    // Select the clicked cell
    newGrid[row][col].isSelected = true;
    setGrid(newGrid);
    setSelectedCell({ row, col });
    
    // Try to find which word this cell belongs to
    const cell = grid[row][col];
    if (currentDirection === 'across' && cell.acrossWordIndex !== undefined) {
      setSelectedWord(cell.acrossWordIndex);
    } else if (currentDirection === 'down' && cell.downWordIndex !== undefined) {
      setSelectedWord(cell.downWordIndex + acrossWords.length);
    }
  };

  // Handle keyboard input
  useEffect(() => {
    if (!selectedCell) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      const { row, col } = selectedCell;
      const key = e.key.toUpperCase();
      
      // Handle letter input
      if (/^[A-Z]$/.test(key) && grid[row][col].isEditable) {
        const newGrid = [...grid];
        newGrid[row][col].value = key;
        setGrid(newGrid);
        
        // Move to next cell
        moveToNextCell(row, col);
      }
      // Handle backspace/delete
      else if ((e.key === 'Backspace' || e.key === 'Delete') && grid[row][col].isEditable) {
        const newGrid = [...grid];
        newGrid[row][col].value = '';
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
            setCurrentDirection('down');
            break;
          case 'ArrowDown':
            newRow = Math.min(grid.length - 1, row + 1);
            setCurrentDirection('down');
            break;
          case 'ArrowLeft':
            newCol = Math.max(0, col - 1);
            setCurrentDirection('across');
            break;
          case 'ArrowRight':
            newCol = Math.min(grid[0].length - 1, col + 1);
            setCurrentDirection('across');
            break;
        }
        
        if ((newRow !== row || newCol !== col) && grid[newRow][newCol].isEditable) {
          handleCellClick(newRow, newCol);
        }
      }
      // Handle tab to switch direction
      else if (e.key === 'Tab') {
        e.preventDefault();
        setCurrentDirection(prev => prev === 'across' ? 'down' : 'across');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, grid]);
  
  // Move to next cell after input
  const moveToNextCell = (row: number, col: number) => {
    let newRow = row;
    let newCol = col;
    
    if (currentDirection === 'across') {
      newCol = Math.min(grid[0].length - 1, col + 1);
    } else {
      newRow = Math.min(grid.length - 1, row + 1);
    }
    
    if ((newRow !== row || newCol !== col) && grid[newRow][newCol].isEditable) {
      handleCellClick(newRow, newCol);
    }
  };
  
  // Handle word selection from the word list
  const handleWordSelect = (wordIndex: number, direction: 'across' | 'down') => {
    setCurrentDirection(direction);
    const wordList = direction === 'across' ? acrossWords : downWords;
    const word = wordList[wordIndex];
    
    if (!word) return;
    
    // Find the first editable cell in the word
    for (let i = 0; i < word.word.length; i++) {
      const row = direction === 'across' ? word.startRow : word.startRow + i;
      const col = direction === 'across' ? word.startCol + i : word.startCol;
      
      if (row < grid.length && col < grid[0].length && grid[row][col].isEditable) {
        handleCellClick(row, col);
        setSelectedWord(direction === 'across' ? wordIndex : wordIndex + acrossWords.length);
        return;
      }
    }
  };
  
  // Check if a word is complete and correct
  const isWordComplete = (word: Word) => {
    const { startRow, startCol, direction, word: targetWord } = word;
    
    for (let i = 0; i < targetWord.length; i++) {
      const row = direction === 'across' ? startRow : startRow + i;
      const col = direction === 'across' ? startCol + i : startCol;
      
      if (row >= grid.length || col >= grid[0].length) continue;
      
      const cell = grid[row][col];
      if (cell.isEditable && !cell.value) {
        return false; // Empty cell
      }
      
      if (cell.value !== targetWord[i]) {
        return false; // Incorrect letter
      }
    }
    
    return true;
  };
  
  // Check if the puzzle is complete
  useEffect(() => {
    if (grid.length > 0 && checkCompletion()) {
      setShowCompletion(true);
    }
  }, [grid, checkCompletion]);
  
  // Reset the puzzle
  const handleReset = () => {
    const { grid: newGrid } = createPuzzleGrid(SAMPLE_PUZZLE.words);
    setGrid(newGrid);
    setSelectedCell(null);
    setSelectedWord(null);
  };
  
  // Reveal a letter
  const revealLetter = () => {
    if (!selectedCell) return;
    
    const { row, col } = selectedCell;
    const cell = grid[row][col];
    
    if (!cell.isEditable) return;
    
    // Find the correct letter from the word
    let correctLetter = '';
    
    // Check across word first
    if (cell.acrossWordIndex !== undefined) {
      const word = acrossWords[cell.acrossWordIndex];
      const wordPos = col - word.startCol;
      if (wordPos >= 0 && wordPos < word.word.length) {
        correctLetter = word.word[wordPos];
      }
    }
    
    // Check down word if not found in across
    if (!correctLetter && cell.downWordIndex !== undefined) {
      const word = downWords[cell.downWordIndex];
      const wordPos = row - word.startRow;
      if (wordPos >= 0 && wordPos < word.word.length) {
        correctLetter = word.word[wordPos];
      }
    }
    
    if (correctLetter) {
      const newGrid = [...grid];
      newGrid[row][col].value = correctLetter;
      newGrid[row][col].isEditable = false; // Make it non-editable after revealing
      setGrid(newGrid);
      
      // Move to next cell
      moveToNextCell(row, col);
    }
  };
  
  // Reveal the entire word
  const revealWord = () => {
    if (selectedWord === null || !selectedCell) return;
    
    const newGrid = [...grid];
    let word;
    let wordIndex = selectedWord;
    
    if (wordIndex < acrossWords.length) {
      // Across word
      word = acrossWords[wordIndex];
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow;
        const col = word.startCol + i;
        
        if (row < grid.length && col < grid[0].length && newGrid[row][col].isEditable) {
          newGrid[row][col].value = word.word[i];
          newGrid[row][col].isEditable = false;
        }
      }
    } else {
      // Down word
      wordIndex -= acrossWords.length;
      word = downWords[wordIndex];
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow + i;
        const col = word.startCol;
        
        if (row < grid.length && col < grid[0].length && newGrid[row][col].isEditable) {
          newGrid[row][col].value = word.word[i];
          newGrid[row][col].isEditable = false;
        }
      }
    }
    
    setGrid(newGrid);
  };
  
  // Reveal the entire puzzle
  const revealPuzzle = () => {
    const newGrid = [...grid];
    
    // Reveal all across words
    acrossWords.forEach(word => {
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow;
        const col = word.startCol + i;
        
        if (row < grid.length && col < grid[0].length) {
          newGrid[row][col].value = word.word[i];
          newGrid[row][col].isEditable = false;
        }
      }
    });
    
    // Reveal all down words
    downWords.forEach(word => {
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow + i;
        const col = word.startCol;
        
        if (row < grid.length && col < grid[0].length) {
          newGrid[row][col].value = word.word[i];
          newGrid[row][col].isEditable = false;
        }
      }
    });
    
    setGrid(newGrid);
  };
  
  // Check the current word
  const checkWord = () => {
    if (selectedWord === null) return;
    
    const newGrid = [...grid];
    let word;
    let wordIndex = selectedWord;
    let hasIncorrect = false;
    
    if (wordIndex < acrossWords.length) {
      // Across word
      word = acrossWords[wordIndex];
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow;
        const col = word.startCol + i;
        
        if (row < grid.length && col < grid[0].length && newGrid[row][col].isEditable) {
          if (newGrid[row][col].value === word.word[i]) {
            // Correct letter
            newGrid[row][col].isEditable = false; // Make it non-editable
          } else {
            // Incorrect letter
            hasIncorrect = true;
          }
        }
      }
    } else {
      // Down word
      wordIndex -= acrossWords.length;
      word = downWords[wordIndex];
      for (let i = 0; i < word.word.length; i++) {
        const row = word.startRow + i;
        const col = word.startCol;
        
        if (row < grid.length && col < grid[0].length && newGrid[row][col].isEditable) {
          if (newGrid[row][col].value === word.word[i]) {
            // Correct letter
            newGrid[row][col].isEditable = false; // Make it non-editable
          } else {
            // Incorrect letter
            hasIncorrect = true;
          }
        }
      }
    }
    
    setGrid(newGrid);
    
    if (!hasIncorrect) {
      // Move to next word
      const nextWord = (selectedWord + 1) % (acrossWords.length + downWords.length);
      setSelectedWord(nextWord);
      
      // Find first editable cell in the next word
      const direction = nextWord < acrossWords.length ? 'across' : 'down';
      const wordList = direction === 'across' ? acrossWords : downWords;
      const wordIndex = direction === 'across' ? nextWord : nextWord - acrossWords.length;
      const word = wordList[wordIndex];
      
      if (word) {
        for (let i = 0; i < word.word.length; i++) {
          const row = direction === 'across' ? word.startRow : word.startRow + i;
          const col = direction === 'across' ? word.startCol + i : word.startCol;
          
          if (row < grid.length && col < grid[0].length && grid[row][col].isEditable) {
            handleCellClick(row, col);
            break;
          }
        }
      }
    }
  };
  
  // Toggle direction
  const toggleDirection = () => {
    setCurrentDirection(prev => prev === 'across' ? 'down' : 'across');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Fill-Ins | Wordle Solver</title>
        <meta name="description" content="Play Fill-Ins puzzle game" />
      </Head>
      
      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left side - Grid */}
          <div className="flex-1">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-2xl font-bold">Fill-Ins Puzzle</h1>
              <div className="flex gap-2">
                <button 
                  onClick={() => setShowHelp(true)}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                >
                  Help
                </button>
                <button 
                  onClick={handleReset}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  Reset
                </button>
              </div>
            </div>
            
            {/* Game grid */}
            <div className="bg-white p-4 rounded-lg shadow-md">
              <div className="grid grid-cols-5 gap-1 mb-4">
                {grid.map((row, rowIndex) => (
                  <React.Fragment key={`row-${rowIndex}`}>
                    {row.map((cell, colIndex) => (
                      <div 
                        key={`cell-${rowIndex}-${colIndex}`}
                        className={`
                          w-full aspect-square flex items-center justify-center text-xl font-bold border
                          ${cell.isSelected ? 'bg-blue-100 border-blue-500' : 'border-gray-300'}
                          ${!cell.isEditable ? 'bg-gray-100' : 'bg-white'}
                          ${cell.isEditable ? 'cursor-pointer' : 'cursor-default'}
                        `}
                        onClick={() => handleCellClick(rowIndex, colIndex)}
                      >
                        {cell.value}
                      </div>
                    ))}
                  </React.Fragment>
                ))}
              </div>
              
              {/* Controls */}
              <div className="flex flex-wrap gap-2 mb-4">
                <button 
                  onClick={toggleDirection}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                >
                  {currentDirection === 'across' ? 'Across' : 'Down'}
                </button>
                <button 
                  onClick={checkWord}
                  className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                >
                  Check Word
                </button>
                <button 
                  onClick={revealLetter}
                  className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                >
                  Reveal Letter
                </button>
                <button 
                  onClick={revealWord}
                  className="px-3 py-1 bg-orange-100 text-orange-700 rounded hover:bg-orange-200"
                >
                  Reveal Word
                </button>
                <button 
                  onClick={revealPuzzle}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                  Reveal Puzzle
                </button>
              </div>
            </div>
          </div>
          
          {/* Right side - Word list */}
          <div className="lg:w-80">
            <div className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-bold mb-4">Words to Find</h2>
              
              <div className="mb-6">
                <h3 className="font-semibold text-blue-700 mb-2">Across</h3>
                <ul className="space-y-2">
                  {acrossWords.map((word, index) => (
                    <li 
                      key={`across-${index}`}
                      className={`
                        p-2 rounded cursor-pointer
                        ${selectedWord === index ? 'bg-blue-100' : 'hover:bg-gray-50'}
                        ${isWordComplete(word) ? 'line-through text-green-600' : ''}
                      `}
                      onClick={() => handleWordSelect(index, 'across')}
                    >
                      <span className="font-bold">{word.number}.</span> {word.clue} ({word.word.length})
                    </li>
                  ))}
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-blue-700 mb-2">Down</h3>
                <ul className="space-y-2">
                  {downWords.map((word, index) => (
                    <li 
                      key={`down-${index}`}
                      className={`
                        p-2 rounded cursor-pointer
                        ${selectedWord === index + acrossWords.length ? 'bg-blue-100' : 'hover:bg-gray-50'}
                        ${isWordComplete(word) ? 'line-through text-green-600' : ''}
                      `}
                      onClick={() => handleWordSelect(index, 'down')}
                    >
                      <span className="font-bold">{word.number}.</span> {word.clue} ({word.word.length})
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white p-4 rounded-lg shadow-md">
              <h3 className="font-semibold mb-2">How to Play</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm">
                <li>Click on a cell to select it</li>
                <li>Type letters to fill in the blanks</li>
                <li>Use arrow keys to move between cells</li>
                <li>Press Tab to switch direction</li>
                <li>Click on a word in the list to jump to it</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
      
      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">How to Play Fill-Ins</h2>
              <button 
                onClick={() => setShowHelp(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
                aria-label="Close help"
              >
                &times;
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">Game Objective</h3>
                <p>Fill in the missing letters in the grid to complete all the words. Words can go across or down and will intersect with each other.</p>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg">How to Play</h3>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Select a cell:</strong> Click on any empty square to select it</li>
                  <li><strong>Type letters:</strong> Type a letter to fill in the selected cell</li>
                  <li><strong>Navigate:</strong> Use arrow keys to move between cells</li>
                  <li><strong>Switch direction:</strong> Press Tab or click the Across/Down button to change direction</li>
                  <li><strong>Use word list:</strong> Click on a word in the list to jump to its position in the grid</li>
                </ul>
              </div>
              
              <div>
                <h3 className="font-semibold text-lg">Controls</h3>
                <ul className="list-disc pl-5 space-y-2">
                  <li><strong>Check Word:</strong> Verify if the current word is correct</li>
                  <li><strong>Reveal Letter:</strong> Show the correct letter in the current cell</li>
                  <li><strong>Reveal Word:</strong> Show the entire current word</li>
                  <li><strong>Reveal Puzzle:</strong> Show the complete solution</li>
                  <li><strong>Reset:</strong> Clear all your answers and start over</li>
                </ul>
              </div>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-700">Tips</h3>
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Start with words that have more letters filled in</li>
                  <li>Look for intersections between across and down words</li>
                  <li>Use the word list to keep track of which words you've completed</li>
                  <li>Completed words will be crossed out in the word list</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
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
      
      {/* Completion Modal */}
      {showCompletion && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full text-center">
            <h2 className="text-2xl font-bold text-green-600 mb-4">Puzzle Complete! 🎉</h2>
            <p className="mb-6">Congratulations! You've successfully completed the Fill-Ins puzzle.</p>
            <div className="flex justify-center gap-4">
              <button 
                onClick={() => {
                  setShowCompletion(false);
                  handleReset();
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Play Again
              </button>
              <button 
                onClick={() => setShowCompletion(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FillInsGame;
