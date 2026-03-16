import { useState } from "react";
import { Search, X } from "lucide-react";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterBarProps {
  searchPlaceholder?: string;
  statusOptions?: FilterOption[];
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  searchValue: string;
  statusValue: string;
}

export function FilterBar({
  searchPlaceholder = "ค้นหา...",
  statusOptions = [],
  onSearchChange,
  onStatusChange,
  searchValue,
  statusValue,
}: FilterBarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 mb-6">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full rounded-lg border-slate-200 bg-white text-sm focus:border-[#004F9F] focus:ring-[#004F9F] pl-10 py-2.5"
        />
        {searchValue && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Status Filter */}
      {statusOptions.length > 0 && (
        <select
          value={statusValue}
          onChange={(e) => onStatusChange(e.target.value)}
          className="rounded-lg border-slate-200 bg-white text-sm focus:border-[#004F9F] focus:ring-[#004F9F] py-2.5 px-3 w-full sm:w-48"
        >
          <option value="">ทั้งหมด</option>
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      )}
    </div>
  );
}
