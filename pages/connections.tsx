import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';
import Link from 'next/link';

type Card = {
  id: number;
  text: string;
  selected: boolean;
  group: number | null;
  color: string | null;
};

type Group = {
  id: number;
  name: string;
  color: string;
  cards: number[];
  solved: boolean;
};

const COLORS = [
  'bg-yellow-100 border-yellow-400',
  'bg-green-100 border-green-400',
  'bg-blue-100 border-blue-400',
  'bg-purple-100 border-purple-400',
];

const CATEGORIES = [
  {
    name: 'Types of Fruit',
    items: ['Apple', 'Banana', 'Orange', 'Grape'],
  },
  {
    name: 'Programming Languages',
    items: ['Python', 'JavaScript', 'Java', 'TypeScript'],
  },
  {
    name: 'US States Starting with "A"',
    items: ['Alabama', 'Alaska', 'Arizona', 'Arkansas'],
  },
  {
    name: 'Primary Colors',
    items: ['Red', 'Blue', 'Yellow', 'Green'],
  },
];

const ConnectionsGame = () => {
  const [cards, setCards] = useState<Card[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedCards, setSelectedCards] = useState<number[]>([]);
  const [mistakesRemaining, setMistakesRemaining] = useState(4);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);

  // Initialize the game
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Flatten and shuffle the categories
    const allItems = CATEGORIES.flatMap((category, groupIndex) =>
      category.items.map((item, itemIndex) => ({
        id: groupIndex * 4 + itemIndex,
        text: item,
        selected: false,
        group: groupIndex,
        color: COLORS[groupIndex],
      }))
    );

    // Shuffle the cards
    const shuffledCards = [...allItems].sort(() => Math.random() - 0.5);
    
    // Initialize groups
    const initialGroups = CATEGORIES.map((category, index) => ({
      id: index,
      name: category.name,
      color: COLORS[index],
      cards: [],
      solved: false,
    }));

    setCards(shuffledCards);
    setGroups(initialGroups);
    setSelectedCards([]);
    setMistakesRemaining(4);
    setGameOver(false);
    setGameWon(false);
    setHintUsed(false);
  };

  const handleCardClick = (cardId: number) => {
    if (gameOver || gameWon) return;

    const card = cards.find(c => c.id === cardId);
    if (!card || card.group === null) return;

    setCards(prevCards =>
      prevCards.map(card =>
        card.id === cardId ? { ...card, selected: !card.selected } : card
      )
    );

    setSelectedCards(prev =>
      prev.includes(cardId)
        ? prev.filter(id => id !== cardId)
        : prev.length < 4
        ? [...prev, cardId]
        : prev
    );
  };

  const checkGroup = useCallback(() => {
    if (selectedCards.length !== 4) return;

    const selectedGroups = new Set(
      selectedCards.map(id => cards.find(c => c.id === id)?.group).filter(Boolean)
    );

    if (selectedGroups.size === 1) {
      // Correct group
      const groupId = selectedGroups.values().next().value;
      if (groupId === undefined) return;
      
      const groupIndex = groups.findIndex(g => g.id === groupId);
      
      if (groupIndex !== -1 && !groups[groupIndex].solved) {
        // Update groups
        const newGroups = [...groups];
        newGroups[groupIndex] = {
          ...newGroups[groupIndex],
          cards: [...newGroups[groupIndex].cards, ...selectedCards],
          solved: true,
        };
        
        // Update cards
        const newCards = cards.map(card =>
          selectedCards.includes(card.id)
            ? { ...card, group: null, color: groupId !== null ? COLORS[groupId] : null }
            : card
        );

        setGroups(newGroups);
        setCards(newCards);
        setSelectedCards([]);

        // Check if game is won
        if (newGroups.every(group => group.solved)) {
          setGameWon(true);
        }
      }
    } else {
      // Incorrect group
      const newMistakes = mistakesRemaining - 1;
      setMistakesRemaining(newMistakes);
      
      if (newMistakes <= 0) {
        setGameOver(true);
      } else {
        // Deselect all selected cards
        setCards(prevCards =>
          prevCards.map(card =>
            selectedCards.includes(card.id) ? { ...card, selected: false } : card
          )
        );
        setSelectedCards([]);
      }
    }
  }, [selectedCards, cards, groups, mistakesRemaining]);

  useEffect(() => {
    if (selectedCards.length === 4) {
      const timer = setTimeout(() => {
        checkGroup();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [selectedCards, checkGroup]);

  const useHint = () => {
    if (hintUsed) return;
    
    // Find the first unsolved group
    const unsolvedGroup = groups.find(group => !group.solved);
    if (!unsolvedGroup) return;
    
    // Select one card from the unsolved group
    const groupCards = cards.filter(card => card.group === unsolvedGroup.id && !card.selected);
    if (groupCards.length === 0) return;
    
    const hintCard = groupCards[0];
    
    // Select the hint card
    setCards(prevCards =>
      prevCards.map(card =>
        card.id === hintCard.id ? { ...card, selected: true } : card
      )
    );
    
    setSelectedCards(prev => [...prev, hintCard.id]);
    setHintUsed(true);
  };

  const renderCard = (card: Card) => {
    const isSelected = selectedCards.includes(card.id);
    const isInSolvedGroup = card.group !== null && groups[card.group]?.solved;
    
    return (
      <button
        key={card.id}
        className={`
          p-4 m-1 rounded-lg border-2 text-center font-medium transition-all
          ${isInSolvedGroup ? card.color + ' opacity-60' : ''}
          ${isSelected ? 'ring-2 ring-offset-2 ring-blue-500' : 'hover:bg-gray-100'}
          ${isInSolvedGroup ? 'cursor-default' : 'cursor-pointer'}
          ${isSelected && !isInSolvedGroup ? 'bg-blue-50' : 'bg-white'}
        `}
        onClick={() => !isInSolvedGroup && handleCardClick(card.id)}
        disabled={isInSolvedGroup}
      >
        {card.text}
      </button>
    );
  };

  const renderGroup = (group: Group) => {
    if (!group.solved) return null;
    
    return (
      <div key={group.id} className={`p-3 mb-2 rounded-lg ${group.color} border-2`}>
        <h3 className="font-semibold">{group.name}</h3>
        <div className="flex flex-wrap mt-1">
          {group.cards.map(cardId => {
            const card = cards.find(c => c.id === cardId);
            return card ? (
              <span key={cardId} className="mr-2">
                {card.text}
              </span>
            ) : null;
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>NYT Connections - Wordle Solver</title>
        <meta name="description" content="Play the NYT Connections game" />
      </Head>

      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-center mb-6">NYT Connections</h1>
        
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
            <h2 className="text-xl font-semibold mb-2">How to Play Connections</h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>Find groups of four items that share a common theme.</li>
              <li>Select four items and they'll automatically be checked.</li>
              <li>Each group has a different color.</li>
              <li>You have 4 mistakes allowed.</li>
              <li>Find all groups to win!</li>
              <li>You can use one hint per game to reveal one item from an unsolved group.</li>
            </ul>
          </div>
        )}

        <div className="flex flex-col items-center">
          <div className="mb-4 text-center">
            <p className="font-medium">Mistakes remaining: {mistakesRemaining}</p>
            {(gameOver || gameWon) && (
              <button
                onClick={initializeGame}
                className="mt-2 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
              >
                New Game
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 mb-8 w-full max-w-2xl">
            {cards.map(renderCard)}
          </div>

          <div className="w-full max-w-2xl mb-8">
            <h2 className="text-xl font-semibold mb-4">Found Groups</h2>
            <div className="space-y-2">
              {groups.map(renderGroup)}
            </div>
          </div>

          <div className="flex space-x-4">
            <button
              onClick={useHint}
              disabled={hintUsed || gameOver || gameWon}
              className={`px-4 py-2 rounded-md ${
                hintUsed || gameOver || gameWon
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-yellow-500 hover:bg-yellow-600 text-white'
              }`}
            >
              {hintUsed ? 'Hint Used' : 'Get a Hint'}
            </button>
            <button
              onClick={initializeGame}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-md"
            >
              New Game
            </button>
          </div>

          {(gameOver || gameWon) && (
            <div className={`mt-6 p-4 rounded-lg text-center ${
              gameWon ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              <h2 className="text-2xl font-bold mb-2">
                {gameWon ? '🎉 Congratulations! 🎉' : 'Game Over'}
              </h2>
              <p className="mb-4">
                {gameWon 
                  ? 'You found all the connections!' 
                  : 'Better luck next time! Try again?'}
              </p>
              <button
                onClick={initializeGame}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
              >
                Play Again
              </button>
            </div>
          )}
          
          <div className="mt-8">
            <Link href="/" className="text-blue-600 hover:underline">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ConnectionsGame;
