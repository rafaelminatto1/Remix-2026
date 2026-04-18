"use client";

import type React from "react";

export type DateRange = "today" | "last30" | "thisMonth" | "lastMonth" | "thisYear" | "custom";

interface DateRangeFilterProps {
  value: DateRange;
  onChange: (value: DateRange) => void;
  onCustomChange?: (start: string, end: string) => void;
  customStart?: string;
  customEnd?: string;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  value,
  onChange,
  onCustomChange,
  customStart,
  customEnd,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
        {[
          { id: "last30", label: "30 Dias" },
          { id: "thisMonth", label: "Este Mês" },
          { id: "lastMonth", label: "Mês Passado" },
          { id: "thisYear", label: "Este Ano" },
          { id: "custom", label: "Personalizado" },
        ].map((range) => (
          <button
            key={range.id}
            onClick={() => onChange(range.id as DateRange)}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
              value === range.id
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>

      {value === "custom" && onCustomChange && (
        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200">
          <input
            type="date"
            className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={customStart}
            onChange={(e) => onCustomChange(e.target.value, customEnd || "")}
          />
          <span className="text-slate-400 text-xs">até</span>
          <input
            type="date"
            className="px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20"
            value={customEnd}
            onChange={(e) => onCustomChange(customStart || "", e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;
