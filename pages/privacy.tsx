import Head from 'next/head';
import Link from 'next/link';

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-8 px-4">
      <Head>
        <title>Privacy Policy - Word Finder</title>
        <meta name="description" content="Word Finder Privacy Policy" />
      </Head>

      <div className="w-full max-w-3xl">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Privacy Policy</h1>
          <p className="text-gray-600">Last updated: October 30, 2025</p>
        </header>

        <div className="bg-white p-6 rounded-xl shadow-md">
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">1. Information We Collect</h2>
            <p className="text-gray-700 mb-4">
              Word Finder is designed with your privacy in mind. We only collect the following information:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 pl-4 mb-4">
              <li>Search queries to provide word suggestions</li>
              <li>Anonymous usage statistics to improve our service</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">2. How We Use Your Information</h2>
            <p className="text-gray-700 mb-4">
              The information we collect is used to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 pl-4 mb-4">
              <li>Provide and maintain our service</li>
              <li>Improve and personalize your experience</li>
              <li>Analyze usage patterns</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">3. Data Security</h2>
            <p className="text-gray-700">
              We implement appropriate security measures to protect your information. However, no method of transmission over the Internet is 100% secure.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">4. Third-Party Services</h2>
            <p className="text-gray-700">
              We may employ third-party companies to facilitate our service, but they are obligated not to disclose or use your information for any other purpose.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">5. Changes to This Policy</h2>
            <p className="text-gray-700">
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Contact Us</h2>
            <p className="text-gray-700">
              If you have any questions about this Privacy Policy, please contact us at:
            </p>
            <p className="text-blue-600 mt-2">contact@wordfinder.example.com</p>
          </section>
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
