"use client";
import { useState } from "react";
import { Search, Bell } from "lucide-react";

export default function AdminHeader() {
  const [search, setSearch] = useState("");

  return (
    <header className="h-16 bg-white border-b border-border flex items-center px-8 gap-6 sticky top-0 z-40">
      {/* Search */}
      <div className="flex-1 max-w-sm relative">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search orders, products, or customers..."
          className="w-full h-9 pl-9 pr-4 rounded-md bg-muted border border-border text-sm font-sans text-secondary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
        />
      </div>

      {/* Right side */}
      <div className="flex items-center gap-5 ml-auto">
        {/* Notification bell */}
        <button className="relative text-muted-foreground hover:text-secondary transition-colors duration-200">
          <Bell size={19} />
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-primary" />
        </button>

        {/* Divider */}
        <div className="h-6 w-px bg-border" />

        {/* User */}
        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <p className="text-sm font-sans font-semibold text-secondary">Admin User</p>
            <p className="text-[10px] font-sans text-muted-foreground tracking-widest uppercase">Director</p>
          </div>
          <div className="w-9 h-9 rounded-md bg-muted flex items-center justify-center flex-shrink-0 border border-border">
            <span className="text-sm font-heading font-bold text-secondary-light">A</span>
          </div>
        </div>
      </div>
    </header>
  );
}
