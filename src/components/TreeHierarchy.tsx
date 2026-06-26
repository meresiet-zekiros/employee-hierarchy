'use client';

import { useState } from 'react';
import { Position } from '@/types';
import { Plus, Edit, Trash2, User } from 'lucide-react';

interface TreeHierarchyProps {
  node: Position;
  onAddChild: (parentId: string) => void;
  onEdit: (node: Position) => void;
  onDelete: (id: string) => void;
  onSelect?: (id: string) => void;
}

export default function TreeHierarchy({
  node,
  onAddChild,
  onEdit,
  onDelete,
  onSelect,
}: TreeHierarchyProps) {
  const [isExpanded] = useState(true);
  const hasChildren = !!(node?.children && node.children.length > 0);

  const getRoleStyles = (name: string) => {
    const upper = name.toUpperCase();

    if (upper.includes('CEO') || upper.includes('CHIEF') || upper.includes('PRESIDENT')) {
      return {
        border: '#f59e0b',
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        text: 'text-amber-700 dark:text-amber-300',
      };
    }
    if (upper.includes('DIRECTOR') || upper.includes('VP') || upper.includes('HEAD')) {
      return {
        border: '#10b981',
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
        text: 'text-emerald-700 dark:text-emerald-300',
      };
    }
    if (upper.includes('MANAGER') || upper.includes('LEAD')) {
      return {
        border: '#3b82f6',
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        text: 'text-blue-700 dark:text-blue-300',
      };
    }
    return {
      border: '#6366f1',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
      text: 'text-indigo-700 dark:text-indigo-300',
    };
  };

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  if (!node) return null;
  const styles = getRoleStyles(node.name);

  return (
    <div className="flex flex-col items-center relative">
      {/* ===== 1. Vertical line FROM parent TO this node (only if not root) ===== */}
      {node.parentId && (
        <div className="w-px h-8 bg-slate-300 dark:bg-slate-600" />
      )}

      {/* ===== CIRCULAR NODE CARD ===== */}
      <div
        className="relative group flex flex-col items-center justify-center
                   bg-white dark:bg-slate-800
                   border-2 border-slate-200 dark:border-slate-700
                   rounded-full
                   w-40 h-40
                   shadow-sm hover:shadow-lg
                   hover:border-blue-400 dark:hover:border-blue-500
                   transition-all duration-200
                   z-10
                   cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-blue-500"
        tabIndex={0}
        onKeyDown={(e) => handleKeyDown(e, () => onEdit(node))}
        onClick={() => onSelect?.(node.id)}
        role="button"
        aria-label={`View details for ${node.name}`}
      >
        {/* Avatar Circle */}
        <div
          className="w-16 h-16 rounded-full border-4 flex items-center justify-center mb-3 shadow-inner"
          style={{ borderColor: styles.border, backgroundColor: styles.bg }}
        >
          <User size={24} className={styles.text} aria-hidden="true" />
        </div>

        {/* Text Content */}
        <div className="text-center px-2 w-full">
          <span className={`font-semibold text-sm block truncate ${styles.text}`}>
            {node.name}
          </span>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-tight px-1">
            {node.description || 'No description'}
          </p>
        </div>

        {/* Hover Action Buttons */}
        <div
          className="absolute -bottom-4 left-1/2 -translate-x-1/2
                      flex items-center
                      bg-white dark:bg-slate-700
                      border border-slate-200 dark:border-slate-600
                      shadow-md rounded-full
                      px-2 py-1
                      opacity-0 group-hover:opacity-100
                      transition-opacity duration-200
                      gap-1 z-20"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddChild(node.id);
            }}
            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-full transition cursor-pointer"
            aria-label={`Add child to ${node.name}`}
          >
            <Plus size={14} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(node);
            }}
            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-full transition cursor-pointer"
            aria-label={`Edit ${node.name}`}
          >
            <Edit size={14} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(node.id);
            }}
            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-full transition cursor-pointer"
            aria-label={`Delete ${node.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* ===== CHILDREN CONNECTORS ===== */}
      {hasChildren && isExpanded && (
        <div className="relative flex flex-col items-center">
          {/* 2. Vertical line DOWN from parent node to the horizontal bar */}
          <div className="w-px h-8 bg-slate-300 dark:bg-slate-600" />

          {/* 3. Children row — evenly distributed with flex-1 */}
          <div className="flex justify-center items-start relative w-full">
            {/* 4. Single horizontal bar: from center of first child to center of last child.
                    With N flex-1 children, each child occupies 100%/N.
                    First child center  = 50% / N  from the left.
                    Last  child center  = 50% / N  from the right. */}
            {node.children && node.children.length > 1 && (
              <div
                className="absolute top-0 h-px bg-slate-300 dark:bg-slate-600"
                style={{
                  left: `calc(50% / ${node.children.length})`,
                  right: `calc(50% / ${node.children.length})`,
                }}
              />
            )}

            {node.children?.map((child) => (
              <div
                key={child.id}
                className="relative flex flex-col items-center flex-1 min-w-[200px]"
              >
                {/* 5. Vertical line DOWN from horizontal bar into the child circle */}
                <div className="w-px h-8 bg-slate-300 dark:bg-slate-600" />

                {/* Recursive child */}
                <TreeHierarchy
                  node={child}
                  onAddChild={onAddChild}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onSelect={onSelect}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}