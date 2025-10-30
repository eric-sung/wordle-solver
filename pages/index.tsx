import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';

const WORD_LENGTH = 5;
const MAX_ATTEMPTS = 6;

// Sample word list - in a real app, you'd want a larger dictionary
const WORDS = [
  'apple', 'brain', 'crane', 'dance', 'eagle',
  'flame', 'grape', 'heart', 'igloo', 'jolly',
  'kneel', 'lemon', 'mango', 'noble', 'olive',
  'peach', 'queen', 'robin', 'sugar', 'tiger',
  'umbra', 'vivid', 'whale', 'xerox', 'yacht', 'zebra'
];

type LetterState = 'correct' | 'present' | 'absent' | 'empty';

interface LetterTileProps {
  letter: string;
  state: LetterState;
  position: number;
  row: number;
}

const LetterTile = ({ letter, state, position, row }: LetterTileProps) => {
  return (
    <div 
      className={`letter-tile ${state !== 'empty' ? 'filled' : ''} ${state !== 'empty' ? state : ''}`}
      data-state={state}
      data-position={position}
      data-row={row}
    >
      {letter}
    </div>
  );
};

interface KeyboardKeyProps {
  letter: string;
  onClick: (letter: string) => void;
  state?: 'correct' | 'present' | 'absent';
  wide?: boolean;
}

const KeyboardKey = ({ letter, onClick, state, wide = false }: KeyboardKeyProps) => {
  const handleClick = () => {
    onClick(letter);
  };

  return (
    <button
      className={`keyboard-key ${wide ? 'wide' : ''} ${state || ''}`}
      onClick={handleClick}
    >
      {letter}
    </button>
  );
};

export default function Home() {
  const [targetWord, setTargetWord] = useState('');
  const [currentGuess, setCurrentGuess] = useState('');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [evaluations, setEvaluations] = useState<LetterState[][]>(
    Array(MAX_ATTEMPTS).fill(0).map(() => Array(WORD_LENGTH).fill('empty'))
  );
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Initialize game
  useEffect(() => {
    const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)].toUpperCase();
    setTargetWord(randomWord);
  }, []);

  // Handle keyboard input
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;

    const key = e.key.toUpperCase();

    if (key === 'ENTER') {
      submitGuess();
    } else if (key === 'BACKSPACE') {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else if (/^[A-Z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
      setCurrentGuess(prev => prev + key);
    }
  }, [currentGuess, gameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const submitGuess = () => {
    if (currentGuess.length !== WORD_LENGTH) {
      setMessage('Word must be 5 letters');
      return;
    }

    if (!WORDS.some(word => word.toUpperCase() === currentGuess)) {
      setMessage('Not in word list');
      return;
    }

    const newGuesses = [...guesses, currentGuess];
    setGuesses(newGuesses);

    // Evaluate the guess
    const evaluation: LetterState[] = [];
    const targetLetters = targetWord.split('');
    const guessLetters = currentGuess.split('');
    
    // First pass: mark correct letters
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (guessLetters[i] === targetLetters[i]) {
        evaluation[i] = 'correct';
        targetLetters[i] = ''; // Mark as used
      }
    }
    
    // Second pass: mark present/absent
    for (let i = 0; i < WORD_LENGTH; i++) {
      if (evaluation[i] === 'correct') continue;
      
      const index = targetLetters.indexOf(guessLetters[i]);
      if (index !== -1) {
        evaluation[i] = 'present';
        targetLetters[index] = ''; // Mark as used
      } else {
        evaluation[i] = 'absent';
      }
    }

    // Update evaluations
    const newEvaluations = [...evaluations];
    newEvaluations[newGuesses.length - 1] = evaluation;
    setEvaluations(newEvaluations);

    // Generate suggestions
    generateSuggestions(newGuesses, newEvaluations);

    // Check for win/lose
    if (currentGuess === targetWord) {
      setMessage('Congratulations! You won!');
      setGameOver(true);
    } else if (newGuesses.length >= MAX_ATTEMPTS) {
      setMessage(`Game over! The word was ${targetWord}`);
      setGameOver(true);
    }

    setCurrentGuess('');
  };

  const generateSuggestions = (currentGuesses: string[], currentEvaluations: LetterState[][]) => {
    if (currentGuesses.length === 0) return;

    const possibleWords = WORDS.filter(word => {
      const upperWord = word.toUpperCase();
      
      // Check against all previous guesses
      for (let i = 0; i < currentGuesses.length; i++) {
        const guess = currentGuesses[i];
        const evaluation = currentEvaluations[i];
        
        for (let j = 0; j < WORD_LENGTH; j++) {
          const letter = guess[j];
          const state = evaluation[j];
          
          if (state === 'correct' && upperWord[j] !== letter) {
            return false; // Must have correct letter in correct position
          }
          
          if (state === 'present' && !upperWord.includes(letter)) {
            return false; // Must contain present letters
          }
          
          if (state === 'present' && upperWord[j] === letter) {
            return false; // Present letters can't be in the same position
          }
          
          if (state === 'absent' && upperWord.includes(letter)) {
            // Check if the letter appears in other positions that aren't marked as correct
            const correctPositions = evaluation
              .map((s, idx) => s === 'correct' && guess[idx] === letter ? idx : -1)
              .filter(idx => idx !== -1);
              
            const presentCount = evaluation.filter(
              (s, idx) => s === 'present' && guess[idx] === letter
            ).length;
            
            const totalOccurrences = correctPositions.length + presentCount;
            const actualOccurrences = upperWord.split('').filter(c => c === letter).length;
            
            if (actualOccurrences > totalOccurrences) {
              return false; // Letter can't appear more times than it should
            }
          }
        }
      }
      
      return true;
    });
    
    setSuggestions(possibleWords.slice(0, 10).map(w => w.toUpperCase()));
  };

  const handleKeyClick = (key: string) => {
    if (gameOver) return;
    
    if (key === 'ENTER') {
      submitGuess();
    } else if (key === '⌫') {
      setCurrentGuess(prev => prev.slice(0, -1));
    } else if (currentGuess.length < WORD_LENGTH) {
      setCurrentGuess(prev => prev + key);
    }
  };

  const getKeyState = (letter: string): 'correct' | 'present' | 'absent' | undefined => {
    let state: 'correct' | 'present' | 'absent' | undefined;
    
    for (let i = 0; i < evaluations.length; i++) {
      for (let j = 0; j < evaluations[i].length; j++) {
        if (evaluations[i][j] !== 'empty' && guesses[i]?.[j] === letter) {
          if (evaluations[i][j] === 'correct') {
            state = 'correct';
          } else if (evaluations[i][j] === 'present' && state !== 'correct') {
            state = 'present';
          } else if (evaluations[i][j] === 'absent' && !state) {
            state = 'absent';
          }
        }
      }
    }
    
    return state;
  };

  const renderBoard = () => {
    const board = [];
    
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const row = [];
      const guess = i < guesses.length ? guesses[i] : (i === guesses.length ? currentGuess : '');
      
      for (let j = 0; j < WORD_LENGTH; j++) {
        const letter = guess[j] || '';
        const state = i < guesses.length ? evaluations[i][j] : 'empty';
        
        row.push(
          <LetterTile
            key={`${i}-${j}`}
            letter={letter}
            state={state}
            position={j}
            row={i}
          />
        );
      }
      
      board.push(
        <div key={i} className="flex gap-2 mb-2">
          {row}
        </div>
      );
    }
    
    return board;
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center py-8 px-4">
      <Head>
        <title>Wordle Solver</title>
        <meta name="description" content="A Wordle game solver" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2">Wordle Solver</h1>
        <p className="text-gray-600">Guess the 5-letter word</p>
      </header>

      <main className="w-full max-w-md">
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <div className="flex flex-col items-center mb-6">
            {renderBoard()}
          </div>

          {message && (
            <div className="text-center mb-4 p-2 rounded-md bg-blue-100 text-blue-800">
              {message}
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Suggestions:</h3>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((word, i) => (
                  <span key={i} className="px-3 py-1 bg-gray-200 rounded-md">
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col items-center">
            <div className="flex flex-col gap-2 mb-4 w-full">
              <div className="flex justify-center gap-1">
                {'QWERTYUIOP'.split('').map(letter => (
                  <KeyboardKey
                    key={letter}
                    letter={letter}
                    onClick={handleKeyClick}
                    state={getKeyState(letter)}
                  />
                ))}
              </div>
              <div className="flex justify-center gap-1">
                {'ASDFGHJKL'.split('').map(letter => (
                  <KeyboardKey
                    key={letter}
                    letter={letter}
                    onClick={handleKeyClick}
                    state={getKeyState(letter)}
                  />
                ))}
              </div>
              <div className="flex justify-center gap-1">
                <KeyboardKey
                  letter="ENTER"
                  onClick={handleKeyClick}
                  wide
                />
                {'ZXCVBNM'.split('').map(letter => (
                  <KeyboardKey
                    key={letter}
                    letter={letter}
                    onClick={handleKeyClick}
                    state={getKeyState(letter)}
                  />
                ))}
                <KeyboardKey
                  letter="⌫"
                  onClick={handleKeyClick}
                  wide
                />
              </div>
            </div>

            {gameOver && (
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Play Again
              </button>
            )}
          </div>
        </div>
      </main>

      <footer className="mt-auto text-center text-gray-500 text-sm">
        <p>Type a word and press Enter to submit</p>
        <p>Click on the keyboard or use your physical keyboard</p>
      </footer>
    </div>
  );
}
