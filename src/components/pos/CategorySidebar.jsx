import React from 'react';

export default function CategorySidebar({ categories, selected, onSelect }) {
  return (
    <div className="w-36 bg-white border-r border-gray-200 flex flex-col overflow-y-auto flex-shrink-0">
      <div className="p-2 space-y-0.5">
        <button
          onClick={() => onSelect('all')}
          className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
            selected === 'all'
              ? 'bg-amber-500 text-white'
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          အားလုံး
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`w-full text-left px-3 py-3 rounded-lg text-sm font-medium transition-colors leading-snug ${
              selected === cat.id
                ? 'bg-amber-500 text-white'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            {cat.name_mm || cat.name}
          </button>
        ))}
      </div>
    </div>
  );
}