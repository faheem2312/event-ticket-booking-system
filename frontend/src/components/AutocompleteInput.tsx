import { ChevronDown, X } from 'lucide-react';
import { KeyboardEvent, ReactNode, useEffect, useRef, useState } from 'react';

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (value: string) => void;
  suggestions: string[];
  placeholder: string;
  ariaLabel: string;
  icon?: ReactNode;
  emptyText?: string;
}

export function AutocompleteInput({
  value,
  onChange,
  onSelect,
  suggestions,
  placeholder,
  ariaLabel,
  icon,
  emptyText = 'No matching suggestions',
}: AutocompleteInputProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function pickSuggestion(item: string) {
    onSelect(item);
    setOpen(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (suggestions.length === 0 ? -1 : (prev + 1) % suggestions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length === 0 ? -1 : prev <= 0 ? suggestions.length - 1 : prev - 1,
      );
    } else if (e.key === 'Enter' && open && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      pickSuggestion(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  function renderHighlighted(text: string) {
    const query = value.trim();
    if (!query) return text;
    const idx = text.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return text;
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + query.length);
    const after = text.slice(idx + query.length);
    return (
      <>
        {before}
        <span className="font-extrabold text-[#C6F135]">{match}</span>
        {after}
      </>
    );
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 text-[#A3A3A3]">{icon}</span>
        )}
        <input
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-label={ariaLabel}
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          className={`h-[44px] w-full rounded-xl border border-[#303030] bg-[#141414] py-2.5 pr-14 text-sm text-white placeholder:text-[#737373] transition focus:border-[#C6F135] focus:bg-[#101010] focus:outline-none ${
            icon ? 'pl-10' : 'pl-3.5'
          }`}
        />

        <div className="absolute right-2 flex items-center gap-1">
          {value && (
            <button
              type="button"
              aria-label={`Clear ${ariaLabel}`}
              onClick={() => {
                onSelect('');
                setOpen(false);
                setActiveIndex(-1);
              }}
              className="rounded-md p-1 text-[#A3A3A3] hover:bg-[#262626] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            aria-label={`Toggle ${ariaLabel} options`}
            onClick={() => setOpen((o) => !o)}
            className="rounded-md p-1 text-[#A3A3A3] hover:bg-[#262626] hover:text-white"
          >
            <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180 text-[#C6F135]' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <ul
          role="listbox"
          aria-label={`${ariaLabel} suggestions`}
          className="dark-scrollbar absolute z-40 mt-1.5 max-h-60 w-full overflow-y-auto overflow-x-hidden rounded-2xl border border-[#323232] bg-[#181818] p-1.5 pr-1 shadow-2xl"
        >
          {suggestions.length === 0 ? (
            <li className="px-3 py-2 text-xs text-[#A3A3A3]">{emptyText}</li>
          ) : (
            suggestions.map((item, idx) => (
              <li key={item}>
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickSuggestion(item);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                    idx === activeIndex
                      ? 'bg-[#282828] text-white'
                      : 'text-[#E5E5E5] hover:bg-[#242424] hover:text-white'
                  }`}
                >
                  <span className="truncate">{renderHighlighted(item)}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
