import styles from './Tabs.module.css';
import type { AppTab } from '../../types/tabs';

type TabsProps = {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
};

function Tabs({ activeTab, onChange }: TabsProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Cat sections">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'all'}
        className={`${styles.tab} ${activeTab === 'all' ? styles.active : ''}`}
        onClick={() => onChange('all')}
      >
        Все котики
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'favorites'}
        className={`${styles.tab} ${activeTab === 'favorites' ? styles.active : ''}`}
        onClick={() => onChange('favorites')}
      >
        Любимые котики
      </button>
    </div>
  );
}

export default Tabs;