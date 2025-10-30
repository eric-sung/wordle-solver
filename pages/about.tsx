import Head from 'next/head';
import Link from 'next/link';

export default function About() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4">
      <Head>
        <title>About - Word Finder</title>
        <meta name="description" content="Learn more about Word Finder" />
      </Head>

      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">About Word Finder</h1>
          <p className="text-gray-600">Your ultimate companion for word games and puzzles</p>
        </header>

        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Our Mission</h2>
          <p className="text-gray-700 mb-4">
            Word Finder was created to help word game enthusiasts and puzzle solvers find the perfect words for any situation. 
            Whether you're playing Wordle, Scrabble, or just need help with an anagram, we've got you covered.
          </p>
          
          <h2 className="text-2xl font-semibold text-gray-800 mt-6 mb-4">How It Works</h2>
          <p className="text-gray-700 mb-4">
            Our powerful search algorithm helps you find words based on specific patterns, letters, or word lengths. 
            Simply enter the letters you know, and we'll show you all possible matching words from our extensive dictionary.
          </p>

          <div className="mt-8">
            <Link href="/howtoplay" className="text-blue-600 hover:text-blue-800 font-medium">
              Learn how to use Word Finder →
            </Link>
          </div>
        </div>

        <div className="text-center mt-8">
          <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
