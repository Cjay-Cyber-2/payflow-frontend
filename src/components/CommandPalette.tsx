import React, { useEffect, useState } from 'react';

interface Plan {
  id: string;
  name: string;
}

interface Mandate {
  id: string;
  planName?: string;
  plan?: { name?: string };
  merchant?: string;
  merchantName?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  plans?: Plan[];
  mandates?: Mandate[];
  onSelect?: (type: 'plan' | 'mandate', id: string) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, plans = [], mandates = [], onSelect }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredPlans = plans.filter((p) =>
    (p.name || '').toLowerCase().includes(query.toLowerCase())
  );

  const filteredMandates = mandates.filter((m) => {
    const planName = m.planName || m.plan?.name || '';
    const merchant = m.merchant || m.merchantName || '';
    return (
      planName.toLowerCase().includes(query.toLowerCase()) ||
      merchant.toLowerCase().includes(query.toLowerCase())
    );
  });

  const results = [
    ...filteredPlans.map((p) => ({ type: 'plan' as const, id: p.id, title: p.name, subtitle: 'Plan' })),
    ...filteredMandates.map((m) => ({
      type: 'mandate' as const,
      id: m.id,
      title: m.planName || m.plan?.name || 'Mandate',
      subtitle: `Merchant: ${m.merchant || m.merchantName || 'Unknown'}`,
    })),
  ];

  const handleSelect = (index: number) => {
    const item = results[index];
    if (!item) return;
    onClose();
    if (onSelect) {
      onSelect(item.type, item.id);
    } else {
      window.location.href = `/${item.type === 'plan' ? 'plans' : 'mandates'}/${item.id}`;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <div className="flex items-center px-4 border-b border-gray-200 dark:border-gray-800">
          <svg className="w-5 h-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          <input
            type="text"
            className="w-full py-4 bg-transparent text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-sm"
            placeholder="Search plans and mandates... (Esc to close)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            autoFocus
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSelect(selectedIndex);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
          />
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No results found.</div>
          ) : (
            results.map((item, idx) => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelect(idx)}
                className={`flex items-center px-3 py-2.5 rounded-lg cursor-pointer ${
                  idx === selectedIndex
                    ? 'bg-primary-50 dark:bg-gray-800 text-primary-900 dark:text-white'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                <span className="mr-3 text-base">{item.type === 'plan' ? '📄' : '🛡️'}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{item.title}</div>
                  <div className="text-xs text-gray-400">{item.subtitle}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
