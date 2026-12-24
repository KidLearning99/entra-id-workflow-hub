import React from 'react';
import { BookOpen, Workflow, SlidersHorizontal, Sun, Moon, AArrowUp, AArrowDown, Building2 } from 'lucide-react';

export const VIEWS = [
  { id: 'runbooks', label: 'Runbooks', icon: BookOpen },
  { id: 'scenarios', label: 'Real Scenarios', icon: Building2 },
  { id: 'explorer', label: 'Sign-in Explorer', icon: Workflow },
  { id: 'simulator', label: 'Policy Simulator', icon: SlidersHorizontal },
];

export const TEXT_SIZES = ['normal', 'large', 'larger'];

export default function AppToolbar({ view, setView, theme, setTheme, textSize, setTextSize, compact = false, showTheme = true }) {
  const sizeIdx = Math.max(0, TEXT_SIZES.indexOf(textSize));
  return (
    <div className="flex flex-wrap items-center gap-2">
      <nav aria-label="Choose a view" className="grid grid-cols-2 sm:flex sm:items-center w-full sm:w-auto rounded-lg border border-slate-700 bg-slate-900 p-0.5">
        {VIEWS.map((v) => {
          const Icon = v.icon;
          const active = view === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setView(v.id)}
              aria-pressed={active}
              className={`inline-flex items-center justify-center sm:justify-start gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                active ? 'bg-sky-500/15 text-sky-300 border border-sky-500/40' : 'text-slate-300 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className={compact ? 'hidden lg:inline' : ''}>{v.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5" role="group" aria-label="Text size">
        <button
          type="button"
          onClick={() => setTextSize(TEXT_SIZES[Math.max(0, sizeIdx - 1)])}
          disabled={sizeIdx === 0}
          aria-label="Smaller text"
          title="Smaller text"
          className="p-1.5 rounded-md text-slate-300 hover:text-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <AArrowDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setTextSize(TEXT_SIZES[Math.min(TEXT_SIZES.length - 1, sizeIdx + 1)])}
          disabled={sizeIdx === TEXT_SIZES.length - 1}
          aria-label="Bigger text"
          title="Bigger text"
          className="p-1.5 rounded-md text-slate-300 hover:text-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-default"
        >
          <AArrowUp className="w-4 h-4" />
        </button>
      </div>

      {showTheme && (
      <button
        type="button"
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-sm text-slate-300 hover:text-slate-100 cursor-pointer"
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        <span className={compact ? 'hidden xl:inline' : ''}>{theme === 'light' ? 'Dark' : 'Light'}</span>
      </button>
      )}
    </div>
  );
}
