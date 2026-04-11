export type TabId = 'all' | 'favorites'

interface TabsProps {
  activeTab: TabId
  onTabChange: (tabId: TabId) => void
}

const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'all', label: 'Все котики' },
  { id: 'favorites', label: 'Любимые котики' },
]

export function Tabs({ activeTab, onTabChange }: TabsProps) {
  return (
    <nav className="tabs" role="tablist" aria-label="Разделы с котиками">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          className={`tabs__button${activeTab === tab.id ? ' tabs__button--active' : ''}`}
          type="button"
          role="tab"
          id={`tab-${tab.id}`}
          aria-selected={activeTab === tab.id}
          aria-controls={`panel-${tab.id}`}
          onClick={() => onTabChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  )
}
