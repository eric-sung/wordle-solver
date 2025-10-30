import { useState, useEffect, useCallback } from 'react';
import Head from 'next/head';

// This function runs at build time to load the word list
export async function getStaticProps() {
  try {
    // Fetch the 10,000 most common English words from a reliable source
    const response = await fetch('https://raw.githubusercontent.com/first20hours/google-10000-english/master/google-10000-english-usa.txt');
    const text = await response.text();
    const words = text.split('\n').filter(word => word.trim().length > 0);
    
    console.log(`Loaded ${words.length} words from Google's 10,000 most common English words`);
    
    return {
      props: {
        words
      },
      // Re-generate the page at most once per day
      revalidate: 86400
    };
  } catch (error) {
    console.error('Error loading word list:', error);
    // Fallback to a small default word list if the fetch fails
    return {
      props: {
        words: ['a', 'I', 'am', 'an', 'as', 'at', 'be', 'by', 'do', 'go', 'he', 'hi', 'if', 'in', 'is', 'it', 'me', 'my', 'no', 'of', 'on', 'or', 'so', 'to', 'up', 'us', 'we']
      }
    };
  }
}

type SearchMode = 'contains' | 'starts' | 'ends' | 'exact';
type WordLength = 'any' | '3' | '4' | '5' | '6' | '7' | '8+';

interface WordResult {
  word: string;
  length: number;
}

export default function WordFinder({ words }: { words: string[] }) {
  const [searchLetters, setSearchLetters] = useState('');
  const [searchMode, setSearchMode] = useState<SearchMode>('contains');
  const [wordLength, setWordLength] = useState<WordLength>('any');
  const [dictionary, setDictionary] = useState<string[]>([]);
  const [results, setResults] = useState<WordResult[]>([]);
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
  
  // Initialize dictionary and expand all groups by default
  useEffect(() => {
    if (words && words.length > 0) {
      setDictionary(words);
    }
  }, [words]);

  // Update expanded groups when results change
  useEffect(() => {
    if (results.length > 0) {
      const groups = results.reduce<Record<number, boolean>>((acc, result) => {
        acc[result.length] = true;
        return acc;
      }, {});
      setExpandedGroups(prev => (Object.keys(groups).length > 0 ? groups : prev));
    }
  }, [results]);

  // Toggle group expansion
  const toggleGroup = (length: number) => {
    setExpandedGroups(prev => ({
      ...prev,
      [length]: !prev[length]
    }));
  };
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Filter words based on search criteria
  const filterWords = useCallback(() => {
    if (!searchLetters.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);

    // Use setTimeout to prevent UI blocking during heavy computation
    const timer = setTimeout(() => {
      try {
        const letters = searchLetters.toLowerCase().split('');
        const filtered = dictionary.filter(word => {
          // Filter by word length first (more efficient)
          if (wordLength !== 'any') {
            if (wordLength === '8+') {
              if (word.length < 8) return false;
            } else {
              const length = parseInt(wordLength);
              if (word.length !== length) return false;
            }
          }

          // Filter by search mode
          const lowerWord = word.toLowerCase();
          
          switch (searchMode) {
            case 'contains':
              // Match words containing any of the input letters
              return letters.some(letter => lowerWord.includes(letter));
            case 'starts':
              return lowerWord.startsWith(letters[0]) && 
                     letters.slice(1).every(letter => lowerWord.includes(letter));
            case 'ends':
              return lowerWord.endsWith(letters[letters.length - 1]) &&
                     letters.slice(0, -1).every(letter => lowerWord.includes(letter));
            case 'exact':
              return lowerWord === letters.join('');
            default:
              return true;
          }
        })
        .map(word => ({
          word,
          length: word.length
        }))
        .sort((a, b) => a.length - b.length || a.word.localeCompare(b.word));

        setResults(filtered);
      } catch (error) {
        console.error('Error filtering words:', error);
      } finally {
        setIsLoading(false);
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [searchLetters, searchMode, wordLength, dictionary]);

  // Update results when search criteria change
  useEffect(() => {
    filterWords();
  }, [filterWords]);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z]/g, '');
    setSearchLetters(value);
  };

  // Toggle advanced search options
  const toggleAdvanced = () => {
    setShowAdvanced(!showAdvanced);
  };

  // Handle search mode change
  const handleSearchModeChange = (mode: SearchMode) => {
    setSearchMode(mode);
  };

  // Handle word length change
  const handleWordLengthChange = (length: WordLength) => {
    setWordLength(length);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4">
      <Head>
        <title>Word Finder - Find Words with Specific Letters</title>
        <meta name="description" content="Find English words containing specific letters" />
        
        {/* Favicon */}
        <link rel="icon" href="/icon/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icon/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icon/favicon-16x16.png" />
        
        {/* Apple Touch Icons */}
        <link rel="apple-touch-icon" href="/icon/apple-touch-icon.png" />
        
        {/* Android Chrome Icons */}
        <link rel="manifest" href="/icon/site.webmanifest" />
        <meta name="theme-color" content="#2563EB" />
        
        {/* Microsoft Tiles */}
        <meta name="msapplication-TileColor" content="#2563EB" />
        <meta name="msapplication-config" content="/icon/browserconfig.xml" />
      </Head>

      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <div className="flex flex-col items-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-md">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="white"/>
                <path d="M12 6V18" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
                <path d="M6 12H18" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
                <path d="M8 8L16 16" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
                <path d="M16 8L8 16" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-1">Word Finder</h1>
            <p className="text-gray-600">Find words containing specific letters</p>
          </div>
        </header>

        <main className="bg-white rounded-lg shadow-md p-6 mb-8">
          {/* Search Input */}
          <div className="mb-6">
            <label htmlFor="search-letters" className="block text-sm font-medium text-gray-700 mb-2">
              Enter letters to find
            </label>
            <div className="relative">
              <input
                type="text"
                id="search-letters"
                value={searchLetters}
                onChange={handleInputChange}
                placeholder="e.g., 'appl' for words containing 'a', 'p', 'p', 'l'"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                autoComplete="off"
                autoFocus
              />
              {searchLetters && (
                <button
                  onClick={() => setSearchLetters('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Advanced Options Toggle */}
          <div className="mb-6">
            <button
              onClick={toggleAdvanced}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
            >
              {showAdvanced ? 'Hide' : 'Show'} advanced options
              <svg
                className={`ml-1 w-4 h-4 transition-transform ${showAdvanced ? 'transform rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Advanced Options */}
            {showAdvanced && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Search Mode</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {(['contains', 'starts', 'ends', 'exact'] as SearchMode[]).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => handleSearchModeChange(mode)}
                        className={`px-3 py-2 text-sm rounded-md transition-colors ${
                          searchMode === mode
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {mode.charAt(0).toUpperCase() + mode.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Word Length</label>
                  <div className="flex flex-wrap gap-2">
                    {(['any', '3', '4', '5', '6', '7', '8+'] as WordLength[]).map((length) => (
                      <button
                        key={length}
                        onClick={() => handleWordLengthChange(length)}
                        className={`px-3 py-2 text-sm rounded-md transition-colors ${
                          wordLength === length
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {length === 'any' ? 'Any' : length}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Results */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-gray-900">
                {isLoading ? 'Searching...' : `${results.length} words found`}
              </h2>
              {results.length > 0 && (
                <span className="text-sm text-gray-500">
                  Showing {Math.min(results.length, 50)} of {results.length}
                </span>
              )}
            </div>

            {!searchLetters ? (
              <div className="text-center py-12 text-gray-500">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium">Enter letters to find words</h3>
                <p className="mt-1 text-sm">
                  Try searching for words containing specific letters or patterns
                </p>
              </div>
            ) : isLoading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
              </div>
            ) : results.length === 0 ? (
              <div className="text-center py-12">
                <svg
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900">No words found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Try different letters or adjust your search criteria
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(
                  results.reduce<Record<number, WordResult[]>>((groups, result) => {
                    const length = result.length;
                    if (!groups[length]) {
                      groups[length] = [];
                    }
                    groups[length].push(result);
                    return groups;
                  }, {})
                )
                  .sort(([a], [b]) => parseInt(a) - parseInt(b))
                  .map(([length, words]) => (
                    <div key={length} className="space-y-2">
                      <div 
                        className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded"
                        onClick={() => toggleGroup(Number(length))}
                      >
                        <h3 className="text-lg font-semibold text-gray-900">
                          {length} Letters <span className="text-sm font-normal text-gray-500">({words.length} words)</span>
                        </h3>
                        <svg 
                          className={`w-5 h-5 text-gray-500 transition-transform ${expandedGroups[Number(length)] ? 'transform rotate-180' : ''}`}
                          fill="none" 
                          viewBox="0 0 24 24" 
                          stroke="currentColor"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                      {expandedGroups[Number(length)] !== false && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                        {[...words].sort((a, b) => {
                          // Count matching letters for each word
                          const countA = Array.from(a.word.toLowerCase())
                            .filter(letter => searchLetters.toLowerCase().includes(letter))
                            .length;
                          const countB = Array.from(b.word.toLowerCase())
                            .filter(letter => searchLetters.toLowerCase().includes(letter))
                            .length;
                          // Sort by number of matches (descending), then alphabetically
                          return countB - countA || a.word.localeCompare(b.word);
                        }).map((result, index) => (
                          <div
                            key={`${result.word}-${index}`}
                            className="bg-white p-2 rounded-md border border-gray-200 hover:border-blue-300 transition-colors"
                          >
                            <div className="flex justify-between items-baseline">
                              <span className="font-medium text-gray-900">{result.word}</span>
                            </div>
                            <div className="mt-1 flex flex-wrap gap-0.5">
                              {Array.from(result.word).map((letter, i) => (
                                <span
                                  key={i}
                                  className={`inline-flex items-center justify-center w-5 h-5 text-xs font-medium rounded ${
                                    searchLetters.toLowerCase().includes(letter.toLowerCase())
                                      ? 'bg-blue-100 text-blue-800'
                                      : 'bg-gray-100 text-gray-800'
                                  }`}
                                >
                                  {letter}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </main>

        <footer className="text-center text-sm text-gray-500 mt-12">
          <div className="flex flex-col items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mb-3">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" fill="white"/>
                <path d="M12 6V18M6 12H18M8 8L16 16M16 8L8 16" stroke="#2563EB" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </div>
            <p>Type letters to find words. Use advanced options to refine your search.</p>
            <p className="mt-1">
              Word Finder © {new Date().getFullYear()} - Built with Next.js and TypeScript
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}