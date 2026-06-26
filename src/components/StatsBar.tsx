'use client';
import { Position } from '@/types';
import { Users, GitBranch, Building2 } from 'lucide-react';

interface StatsBarProps {
  positions: Position[];
}

export default function StatsBar({ positions }: StatsBarProps) {
  const flatten = (nodes: Position[]): Position[] =>
    nodes.flatMap((n) => [n, ...(n.children ? flatten(n.children) : [])]);

  const all = flatten(positions);
  const total = all.length;
  const executives = all.filter(
    (p) =>
      p.name.toUpperCase().includes('CEO') ||
      p.name.toUpperCase().includes('CHIEF')
  ).length;
  const avgReports =
    total > 1
      ? (
          all.reduce((sum, p) => sum + (p.children?.length || 0), 0) /
          (total - executives)
        ).toFixed(1)
      : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
          <Users className="text-blue-600 dark:text-blue-400" size={20} />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {total}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Total Positions
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
          <Building2 className="text-amber-600 dark:text-amber-400" size={20} />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {executives}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Executive Roles
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 flex items-center gap-3 shadow-sm">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
          <GitBranch className="text-emerald-600 dark:text-emerald-400" size={20} />
        </div>
        <div>
          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {avgReports}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
            Avg. Direct Reports
          </div>
        </div>
      </div>
    </div>
  );
}