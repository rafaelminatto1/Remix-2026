"use client";

import { useState } from "react";
import { ShieldIcon, UsersIcon } from "../../components/Icons";
import SecurityAudit from "../../components/SecurityAudit";
import StaffManager from "../../components/StaffManager";

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState<"audit" | "staff">("staff");

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 gap-8 px-2">
        <button
          onClick={() => setActiveTab("staff")}
          className={`pb-4 text-sm font-bold transition-all flex items-center gap-2 border-b-2 ${activeTab === "staff" ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
        >
          <UsersIcon className="w-4 h-4" />
          Gestão da Equipe
        </button>
        <button
          onClick={() => setActiveTab("audit")}
          className={`pb-4 text-sm font-bold transition-all flex items-center gap-2 border-b-2 ${activeTab === "audit" ? "border-primary text-primary" : "border-transparent text-slate-400 hover:text-slate-600"}`}
        >
          <ShieldIcon className="w-4 h-4" />
          Logs & Auditoria
        </button>
      </div>

      <div className="animate-in fade-in duration-500">
        {activeTab === "staff" ? <StaffManager /> : <SecurityAudit />}
      </div>
    </div>
  );
}
