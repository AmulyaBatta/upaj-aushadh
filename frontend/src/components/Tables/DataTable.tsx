"use client";

import React, { useState, useMemo } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  ArrowUpDown, 
  Search,
  SlidersHorizontal,
  ChevronDown
} from "lucide-react";

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  cell?: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchKey?: keyof T; // Specific key to search on
  enablePagination?: boolean;
  defaultPageSize?: number;
  actions?: (row: T) => React.ReactNode;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  searchPlaceholder = "Search records...",
  searchKey,
  enablePagination = true,
  defaultPageSize = 5,
  actions
}: DataTableProps<T>) {
  
  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState("");
  
  // Sorting States
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Pagination States
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  // 1. Process Searching (Client-side)
  const searchedData = useMemo(() => {
    if (!searchTerm) return data;
    
    return data.filter((row) => {
      if (searchKey) {
        const val = row[searchKey as string];
        return String(val ?? "").toLowerCase().includes(searchTerm.toLowerCase());
      }
      // Fallback: search all columns
      return Object.values(row).some((val) => 
        String(val ?? "").toLowerCase().includes(searchTerm.toLowerCase())
      );
    });
  }, [data, searchTerm, searchKey]);

  // 2. Process Sorting (Client-side)
  const sortedData = useMemo(() => {
    if (!sortKey) return searchedData;

    return [...searchedData].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];

      if (aVal === bVal) return 0;
      
      const comparison = String(aVal ?? "").localeCompare(String(bVal ?? ""), undefined, {
        numeric: true,
        sensitivity: "base"
      });

      return sortDirection === "asc" ? comparison : -comparison;
    });
  }, [searchedData, sortKey, sortDirection]);

  // 3. Process Pagination (Client-side)
  const paginatedData = useMemo(() => {
    if (!enablePagination) return sortedData;

    const startIndex = (currentPage - 1) * pageSize;
    return sortedData.slice(startIndex, startIndex + pageSize);
  }, [sortedData, currentPage, pageSize, enablePagination]);

  const totalPages = Math.ceil(sortedData.length / pageSize);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 text-xs">
      
      {/* Search Filter Header */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-500" />
          <input 
            type="text" 
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full rounded-xl border border-slate-800 bg-slate-950 pl-10 pr-4 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
          />
        </div>

        {/* Page Size Config */}
        {enablePagination && (
          <div className="flex items-center justify-end gap-2 text-slate-400 font-semibold">
            <span>Show:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs text-slate-300 focus:outline-none cursor-pointer"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>{size} records</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Table grid container */}
      <div className="overflow-x-auto rounded-2xl border border-slate-805 bg-slate-950">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase tracking-wider bg-slate-950">
              {columns.map((col) => (
                <th key={col.key} className="py-3 px-4">
                  {col.sortable !== false ? (
                    <button 
                      onClick={() => handleSort(col.key)}
                      className="flex items-center gap-1 hover:text-slate-200 transition-colors uppercase"
                    >
                      {col.header} <ArrowUpDown className="h-3.5 w-3.5 text-slate-500" />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
              {actions && <th className="py-3 px-4 text-center">Actions</th>}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-800/40 text-xs">
            {paginatedData.length === 0 ? (
              <tr>
                <td 
                  colSpan={columns.length + (actions ? 1 : 0)} 
                  className="py-8 text-center text-slate-550 font-semibold"
                >
                  No records match selected query parameters.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-slate-900/25 transition-all">
                  {columns.map((col) => (
                    <td key={col.key} className="py-3.5 px-4 font-medium text-slate-300">
                      {col.cell ? col.cell(row) : row[col.key]}
                    </td>
                  ))}
                  {actions && (
                    <td className="py-3.5 px-4 text-center font-bold">
                      {actions(row)}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls Footer */}
      {enablePagination && sortedData.length > pageSize && (
        <div className="flex items-center justify-between border-t border-slate-900 pt-4 px-1">
          <div className="text-slate-500 font-semibold">
            Showing Page <b>{currentPage}</b> of <b>{totalPages}</b> ({sortedData.length} records)
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-400 hover:text-slate-250 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className="rounded-xl border border-slate-800 bg-slate-950 p-2 text-slate-400 hover:text-slate-250 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
export default DataTable;
