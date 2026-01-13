// frontend/src/app/page.tsx
'use client';

import useSWR from 'swr';
import { fetcher, triggerScrape } from '@/lib/api'; // Imports the helper we made in Step 1
import ProductCard from '@/components/ProductCard'; // Imports the card we made in Step 2
import { useState } from 'react';

export default function Home() {
  // 1. Fetch products from backend automatically
  const { data: products, error, mutate } = useSWR('/products', fetcher);
  const [loading, setLoading] = useState(false);

  // 2. Handle the "Scrape" button click
  const handleScrape = async () => {
    setLoading(true);
    alert('Scraping started! This will take about 10-20 seconds.');
    
    try {
      // Trigger scraping for "Crime & Mystery Books"
      await triggerScrape('https://www.worldofbooks.com/en-gb/collections/fiction-books', 'CATEGORY');
      
      // Wait 5 seconds and refresh the data
      setTimeout(() => {
        mutate();
        setLoading(false);
      }, 5000);
    } catch (e) {
      alert('Error starting scrape. Make sure Backend is running!');
      setLoading(false);
    }
  };

  if (error) return <div className="p-10 text-red-500">Failed to load. Is Backend running?</div>;
  if (!products) return <div className="p-10">Loading...</div>;

  return (
    <main className="min-h-screen p-8 bg-gray-50 text-black">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">World of Books Explorer</h1>
          <button 
            onClick={handleScrape}
            disabled={loading}
            className={`px-4 py-2 rounded text-white font-semibold ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {loading ? 'Scraping...' : 'Scrape New Books'}
          </button>
        </div>

        {/* The Grid of Products */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.length === 0 ? (
            <div className="col-span-full text-center text-gray-500 py-20">
              <p>No books found.</p>
              <p>Click the button above to scrape data!</p>
            </div>
          ) : (
            products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))
          )}
        </div>
      </div>
    </main>
  );
}