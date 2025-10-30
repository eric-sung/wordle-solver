import Head from 'next/head';
import Link from 'next/link';

export default function HowToPlay() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4">
      <Head>
        <title>How to Play - Word Finder</title>
        <meta name="description" content="Learn how to use Word Finder to improve your word game skills" />
      </Head>

      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">How to Use Word Finder</h1>
          <p className="text-gray-600">Master the art of finding the perfect words</p>
        </header>

        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Basic Search</h2>
          <ol className="list-decimal list-inside space-y-4 text-gray-700">
            <li>
              <span className="font-medium">Enter Known Letters:</span> Type the letters you know in the search box.
              <p className="text-sm text-gray-500 mt-1">Example: For "_A_T", you'll get words like "CAT", "HAT", "MATE".</p>
            </li>
            <li>
              <span className="font-medium">Use Wildcards:</span> Use "_" for unknown letters.
              <p className="text-sm text-gray-500 mt-1">Example: "A_E" will match "ACE", "ARE", "ATE", etc.</p>
            </li>
            <li>
              <span className="font-medium">Filter by Length:</span> Select a word length to narrow down results.
            </li>
          </ol>

          <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Advanced Tips</h2>
          <ul className="list-disc list-inside space-y-2 text-gray-700">
            <li>Combine known letters with wildcards for better results</li>
            <li>Use the "Starts with" or "Ends with" options for more specific searches</li>
            <li>Try different word lengths to find less common words</li>
          </ul>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-800 mb-2">Pro Tip</h3>
            <p className="text-blue-700">
              When playing word games, try to identify common prefixes and suffixes to narrow down your search.
            </p>
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <Link href="/about" className="text-blue-600 hover:text-blue-800 font-medium">
            ← About Word Finder
          </Link>
          <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
            Try it now →
          </Link>
        </div>
      </div>
    </div>
  );
}
