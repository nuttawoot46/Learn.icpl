import { useState } from "react";
import { Briefcase, GraduationCap } from "lucide-react";

interface OjtTabsProps {
  children: (activeTab: string) => React.ReactNode;
}

const TABS = [
  { id: "department", label: "Department", icon: "business" },
  { id: "indept", label: "Indept", icon: "school" },
];

export function OjtTabs({ children }: OjtTabsProps) {
  const [activeTab, setActiveTab] = useState("department");

  return (
    <div>
      {/* Tab Buttons */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg mb-6 w-fit">
        {TABS.map((tab) => {
          const TabIcon = tab.icon === "business" ? Briefcase : GraduationCap;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-md text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-white text-[#004F9F] shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <TabIcon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {children(activeTab)}
    </div>
  );
}
