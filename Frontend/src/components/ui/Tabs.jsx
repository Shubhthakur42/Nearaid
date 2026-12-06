import { useRef } from 'react';
import { cn } from '../../utils/cn';
import styles from './Tabs.module.css';

export function Tabs({ tabs, activeId, onChange, ariaLabel = 'View options', className }) {
  const tabRefs = useRef([]);

  function handleKeyDown(event, index) {
    let nextIndex = null;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = tabs[nextIndex];
      onChange(targetTab.id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <div role="tablist" aria-label={ariaLabel} className={cn(styles.tablist, className)}>
      {tabs.map((tab, index) => {
        const selected = tab.id === activeId;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            id={tab.tabId || `tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={tab.panelId}
            tabIndex={selected ? 0 : -1}
            className={styles.tab}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          >
            {Icon ? <Icon size={16} aria-hidden="true" /> : null}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
