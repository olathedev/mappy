import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { geocode } from '../services/geocodeService';
import type { GeocodeResult } from '../services/geocodeService';
import './GeocodeSearch.css';

interface GeocodeSearchProps {
  onLocationSelect?: (result: GeocodeResult) => void;
  placeholder?: string;
  lang?: 'cs' | 'en' | 'de' | 'sk' | 'pl';
  limit?: number;
}

const GeocodeSearch = ({
  onLocationSelect,
  placeholder = 'Search for a location...',
  lang = 'cs',
  limit = 10,
}: GeocodeSearchProps) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<GeocodeResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search function
  const performSearch = async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const results = await geocode({
        query: searchQuery,
        lang,
        limit,
      });
      
      setSuggestions(results);
      setIsOpen(results.length > 0);
      setSelectedIndex(-1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setSuggestions([]);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setQuery(value);
    setError(null);

    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Debounce the search
    debounceTimerRef.current = setTimeout(() => {
      performSearch(value);
    }, 300);
  };

  const handleSelect = (result: GeocodeResult) => {
    setQuery(result.label || result.name);
    setSuggestions([]);
    setIsOpen(false);
    onLocationSelect?.(result);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        event.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        event.preventDefault();
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          handleSelect(suggestions[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const formatCoordinates = (position: { lat: number; lon: number }) => {
    return `${position.lat.toFixed(6)}, ${position.lon.toFixed(6)}`;
  };

  return (
    <div ref={searchRef} className="geocode-search">
      <div className="geocode-search-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          className="geocode-search-input"
          autoComplete="off"
        />
        {isLoading && (
          <div className="geocode-search-spinner" aria-label="Loading">
            <div className="spinner"></div>
          </div>
        )}
      </div>

      {error && (
        <div className="geocode-search-error" role="alert">
          {error}
        </div>
      )}

      {isOpen && suggestions.length > 0 && (
        <ul className="geocode-search-dropdown" role="listbox">
          {suggestions.map((result, index) => (
            <li
              key={`${result.name}-${index}`}
              onClick={() => handleSelect(result)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`geocode-search-item ${
                index === selectedIndex ? 'selected' : ''
              }`}
              role="option"
              aria-selected={index === selectedIndex}
            >
              <div className="geocode-search-item-name">
                {result.name}
              </div>
              <div className="geocode-search-item-label">
                {result.label}
              </div>
              <div className="geocode-search-item-coords">
                {formatCoordinates(result.position)}
              </div>
            </li>
          ))}
        </ul>
      )}

      {isOpen && suggestions.length === 0 && query.length >= 2 && !isLoading && (
        <div className="geocode-search-empty">
          No results found for "{query}"
        </div>
      )}
    </div>
  );
};

export default GeocodeSearch;

