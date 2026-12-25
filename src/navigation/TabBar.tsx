import type { ReactNode } from "react";
import type { Household } from "../api/households-api";
import { useWideWindow } from "../components/useWideWindow";
import { HouseholdPeople } from "../households/HouseholdPeople";

export const Tab = {
  Home: "home",
  Money: "money",
  Chores: "chores",
  Meals: "meals",
} as const;

export type Tab = (typeof Tab)[keyof typeof Tab];

export const TAB_ICON_PATHS: Record<Tab, ReactNode> = {
  [Tab.Home]: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  [Tab.Money]: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  [Tab.Chores]: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12.2 2.4 2.4 4.6-4.9" />
    </>
  ),
  [Tab.Meals]: (
    <>
      <path d="M7 3v6a2 2 0 0 0 4 0V3M9 3v18" />
      <path d="M17 21V3c-2 1.5-3 4-3 7v3h3" />
    </>
  ),
};

const TAB_LABELS: Record<Tab, string> = {
  [Tab.Home]: "Home",
  [Tab.Money]: "Money",
  [Tab.Chores]: "Chores",
  [Tab.Meals]: "Meals",
};

interface TabBarProps {
  currentTab: Tab;
  onSelect: (tab: Tab) => void;
  household: Household;
  onOpenSettings: () => void;
}

// The four tabs, within thumb reach; nothing joins as a disabled placeholder.
// As a rail on a computer they sit between the logo and who lives here.
export function TabBar({ currentTab, onSelect, household, onOpenSettings }: TabBarProps) {
  const isWide = useWideWindow();
  return (
    <nav className="tab-bar" aria-label="Main">
      {isWide && (
        <svg className="tab-bar__brand" viewBox="0 0 24 24" aria-hidden="true">
          {TAB_ICON_PATHS[Tab.Home]}
        </svg>
      )}
      {Object.values(Tab).map((tab) => (
        <button
          key={tab}
          className="tab-bar__tab"
          type="button"
          aria-current={tab === currentTab ? "page" : undefined}
          onClick={() => onSelect(tab)}
        >
          <svg className="tab-bar__icon" viewBox="0 0 24 24" aria-hidden="true">
            {TAB_ICON_PATHS[tab]}
          </svg>
          {TAB_LABELS[tab]}
        </button>
      ))}
      {isWide && (
        <div className="tab-bar__foot">
          <HouseholdPeople household={household} onOpenSettings={onOpenSettings} />
        </div>
      )}
    </nav>
  );
}
