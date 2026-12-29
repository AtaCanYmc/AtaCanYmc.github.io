import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { RegistryPackage, Repository } from '../types/portfolio';

type Props = {
  repositories: Repository[];
  packages: RegistryPackage[];
};

type CommandItem = {
  id: string;
  title: string;
  detail: string;
  action: 'open' | 'copy';
  value: string;
};

export default function CommandPalette({ repositories, packages }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');

  const items = useMemo<CommandItem[]>(() => [
    ...repositories
      .filter((repository) => !repository.hidden)
      .map((repository) => {
        const owner = repository.fullName.split('/')[0];
        const orgPrefix = owner && owner.toLowerCase() !== 'atacanymc' ? `${owner} · ` : '';
        return {
          id: `repo-${repository.id}`,
          title: repository.name,
          detail: `${orgPrefix}${repository.description ?? 'Open GitHub repository'}`,
          action: 'open' as const,
          value: repository.url,
        };
      }),
    ...packages.flatMap((item) => item.installCommand ? [{
        id: `package-${item.registry}-${item.name}`,
        title: item.name,
        detail: `${item.registry} · ${item.installCommand}`,
        action: 'copy' as const,
        value: item.installCommand,
      }] : []),
  ], [packages, repositories]);

  const filteredItems = items.filter((item) =>
    `${item.title} ${item.detail}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  useEffect(() => {
    const open = () => {
      if (!dialogRef.current?.open) dialogRef.current?.showModal();
      setQuery('');
      setStatus('');
      window.requestAnimationFrame(() => {
        if (dialogRef.current?.open) inputRef.current?.focus();
      });
    };
    const openFromHeader = () => open();
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };

    document.addEventListener('open-portfolio-palette', openFromHeader);
    window.addEventListener('keydown', onShortcut);
    return () => {
      document.removeEventListener('open-portfolio-palette', openFromHeader);
      window.removeEventListener('keydown', onShortcut);
    };
  }, []);

  // Arrow keys walk the search field and the results as one list.
  const moveFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const stops = [
      inputRef.current,
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>('.command-result'),
    ];
    const current = stops.indexOf(document.activeElement as HTMLInputElement | HTMLButtonElement);
    const next = current + (event.key === 'ArrowDown' ? 1 : -1);
    stops[Math.max(0, Math.min(next, stops.length - 1))]?.focus();
  };

  const runItem = async (item: CommandItem) => {
    if (item.action === 'open') {
      window.open(item.value, '_blank', 'noopener,noreferrer');
      dialogRef.current?.close();
      return;
    }

    try {
      await navigator.clipboard.writeText(item.value);
      setStatus(`Copied ${item.value}`);
    } catch (error) {
      setStatus('Clipboard access is unavailable in this browser.');
      console.error('Could not copy the install command.', error);
    }
  };

  return (
    <>
      <button
        className="command-trigger"
        type="button"
        aria-haspopup="dialog"
        onClick={() => document.dispatchEvent(new CustomEvent('open-portfolio-palette'))}
      >
        <span className="trigger-long">Find a project</span>
        <span className="trigger-short">Find</span>
        <kbd>⌘K</kbd>
      </button>
      <dialog
        className="command-dialog"
        ref={dialogRef}
        aria-label="Project and package command palette"
        onClose={() => setStatus('')}
      >
        <div className="command-panel" onKeyDown={moveFocus}>
          <label className="visually-hidden" htmlFor="command-search">Search projects and packages</label>
          <input
            id="command-search"
            ref={inputRef}
            type="search"
            placeholder="Search projects or install commands"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                dialogRef.current?.close();
                return;
              }
              if (event.key === 'Enter' && filteredItems[0]) {
                event.preventDefault();
                void runItem(filteredItems[0]);
              }
            }}
          />
          <div className="command-results" aria-label="Search results">
            {filteredItems.length ? filteredItems.map((item) => (
              <button
                className="command-result"
                key={item.id}
                type="button"
                onClick={() => void runItem(item)}
              >
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
                <span className="command-action">{item.action === 'copy' ? 'Copy' : 'Open'}</span>
              </button>
            )) : items.length === 0 ? (
              <p className="command-empty">The command index is waiting for its first successful sync.</p>
            ) : (
              <p className="command-empty">No projects or packages match that search.</p>
            )}
          </div>
          <div className="command-footer">
            <p aria-live="polite">{status || '↑↓ to move · Enter to select · Esc to close'}</p>
            <button type="button" onClick={() => dialogRef.current?.close()}>Close</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
