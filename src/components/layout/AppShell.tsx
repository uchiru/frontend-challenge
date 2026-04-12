import type { PropsWithChildren } from 'react';
import Tabs from '../navigation/Tabs';
import styles from './AppShell.module.css';
import type { AppTab } from '../../types/tabs';

type AppShellProps = PropsWithChildren<{
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}>;

function AppShell({ activeTab, onTabChange, children }: AppShellProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Tabs activeTab={activeTab} onChange={onTabChange} />
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>{children}</div>
      </main>
    </div>
  );
}

export default AppShell;