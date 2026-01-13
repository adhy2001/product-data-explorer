// frontend/src/components/ProductCard.tsx
import React from 'react';

export default function ProductCard({ product }: { product: any }) {
  return (
    <div className="border p-4 rounded-lg shadow-sm hover:shadow-md transition bg-white text-black">
      <div className="h-40 bg-gray-200 mb-4 rounded flex items-center justify-center text-gray-500">
        {/* Placeholder for image */}
        {product.image_url ? (
           <img src={product.image_url} alt={product.title} className="h-full object-contain" />
        ) : (
           <span>No Image</span>
        )}
      </div>
      <h3 className="font-bold text-lg mb-2 line-clamp-2">{product.title}</h3>
      <p className="text-green-600 font-bold text-xl">£{product.price}</p>
      <a 
        href={product.source_url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-blue-500 text-sm mt-2 block hover:underline"
      >
        View on World of Books
      </a>
    </div>
  );
}