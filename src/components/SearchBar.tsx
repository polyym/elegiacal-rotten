'use client';

import type { JSX, KeyboardEvent } from 'react';
import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from './ui/button';
import { searchPosts } from '@/data';
import type { PostFilterProps } from '@/types/content';

interface SearchBarProps extends PostFilterProps {
  /** Placeholder text for the search input. */
  readonly placeholder?: string;
}

/**
 * Search bar component with toggle visibility.
 */
export function SearchBar({
  setFilteredPosts,
  placeholder = 'Search...',
}: SearchBarProps): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');

  const handleSearch = (): void => {
    if (!query.trim()) {
      setFilteredPosts([]);
      return;
    }
    const results = searchPosts(query);
    setFilteredPosts([...results]);
    setQuery('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      handleSearch();
    }
  };

  const toggleSearch = (): void => {
    setIsOpen((prev) => !prev);
    if (isOpen) {
      setQuery('');
    }
  };

  if (!isOpen) {
    return (
      <Button
        variant="outline"
        className="rounded-none border-none border-transparent bg-transparent p-2 hover:bg-transparent sm:p-6"
        onClick={toggleSearch}
        aria-label="Open search"
      >
        <Search />
      </Button>
    );
  }

  return (
    <div className="relative flex items-center">
      <Search className="absolute top-0 -left-3 text-gray-500" />
      <input
        type="text"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        className="rounded-md border-b bg-transparent px-5 py-1 text-[#636565c2] focus:border-b focus:outline-none"
        aria-label="Search posts"
      />
      <button
        type="button"
        onClick={toggleSearch}
        className="absolute top-0 right-0 cursor-pointer text-gray-500"
        aria-label="Close search"
      >
        <X />
      </button>
    </div>
  );
}
