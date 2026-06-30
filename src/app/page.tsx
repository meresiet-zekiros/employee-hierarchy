'use client';

import { useEffect, useState, useMemo } from 'react';
import { Provider } from 'react-redux';
import { store } from '@/store/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchPositionTree,
  createPosition,
  updatePosition,
  deletePosition,
} from '@/store/positionSlice';
import { Position, PositionFormData } from '@/types';
import TreeHierarchy from '@/components/TreeHierarchy';
import PositionFormModal from '@/components/PositionFormModal';
import PositionDetailPanel from '@/components/PositionDetailPanel';
import StatsBar from '@/components/StatsBar';
import ThemeToggle from '@/components/ThemeToggle';
import { GitBranch, PlusCircle, AlertCircle, Search, ZoomIn, ZoomOut } from 'lucide-react';
import _ from 'lodash';
import Image from 'next/image';

function StructuralWorkspace() {
  const dispatch = useAppDispatch();
  
  // Destructure the granular loading states from Redux
  const { tree, loading, error, creating, updating, deleting } = useAppSelector(
    (state) => state.positions
  );

  const [modalOpened, setModalOpened] = useState(false);
  const [detailPanelOpen, setDetailPanelOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Position | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);
  const [targetParentId, setTargetParentId] = useState<string | null>(null);
  const [flatPositions, setFlatPositions] = useState<Position[]>([]);
  
  // UI State
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree');
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    dispatch(fetchPositionTree());
  }, [dispatch]);

  const flattenTree = (nodes: Position[]): Position[] => {
    let result: Position[] = [];
    nodes.forEach((node) => {
      result.push(node);
      if (node.children) {
        result = result.concat(flattenTree(node.children));
      }
    });
    return result;
  };

  useEffect(() => {
    if (tree) {
      setFlatPositions(flattenTree(tree));
    }
  }, [tree]);

  const hasRootCEO = tree.length > 0;

  const getDepartmentFromTitle = (title: string): string => {
    const upper = title.toUpperCase();
    if (upper.includes('CEO') || upper.includes('CHIEF') || upper.includes('PRESIDENT')) return 'Executive';
    if (upper.includes('ENG') || upper.includes('DEV') || upper.includes('TECH') || upper.includes('CTO')) return 'Engineering';
    if (upper.includes('FIN') || upper.includes('ACCOUNT') || upper.includes('CFO')) return 'Finance';
    if (upper.includes('HR') || upper.includes('PEOPLE')) return 'HR';
    return 'Operations';
  };

  // ✅ FIX 2: Robust recursive filtering that keeps parents if children match
  const filteredTree = useMemo(() => {
    if (!tree) return [];
    
    const filterNode = (node: Position): Position | null => {
      const matchesSearch =
        node.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        node.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesDept =
        !departmentFilter || getDepartmentFromTitle(node.name) === departmentFilter;
      
      const isCurrentMatch = matchesSearch && matchesDept;

      // Recursively filter children first
      const filteredChildren = node.children
        ?.map(filterNode)
        .filter((n): n is Position => n !== null);
      
      // Keep node if IT matches OR if any of its CHILDREN match
      if (isCurrentMatch || (filteredChildren && filteredChildren.length > 0)) {
        return { ...node, children: filteredChildren };
      }
      
      return null;
    };
    
    return tree.map(filterNode).filter((n): n is Position => n !== null);
  }, [tree, searchQuery, departmentFilter]);

  const handleOpenAddRoot = () => {
    setEditTarget(null);
    setSelectedPosition(null);
    setTargetParentId(null);
    setModalOpened(true);
  };

  const handleOpenAddChild = (parentId: string) => {
    setEditTarget(null);
    setSelectedPosition(null);
    setTargetParentId(parentId);
    setModalOpened(true);
  };

  // ✅ FIX 1: Edit now opens the MODAL, not the detail panel
  const handleOpenEdit = (node: Position) => {
    setEditTarget(node);
    setSelectedPosition(node);
    setTargetParentId(node.parentId);
    setDetailPanelOpen(false); // Close side panel
    setModalOpened(true);      // Open edit form modal
  };

  const handleDeleteNodeSafely = async (id: string) => {
    const targetNode = flatPositions.find((p) => p.id === id);
    if (!targetNode) return;

    if (
      targetNode.parentId === null &&
      hasRootCEO &&
      targetNode.children &&
      targetNode.children.length > 0
    ) {
      alert(
        'Operational Block: You cannot delete the structural CEO root anchor node while active departments report to it. Please clear lower branches first.'
      );
      return;
    }

    const subordinateCount = targetNode.children ? targetNode.children.length : 0;

    if (subordinateCount > 0) {
      const grandparentName = flatPositions.find((p) => p.id === targetNode.parentId)?.name || 'CEO';
      const promptText = `Real-World Escalation Safe Guard:\n\nYou are deleting "${targetNode.name}", who currently manages ${subordinateCount} positions.\n\nClick OK to reassign and promote these subordinates to report one step higher up the hierarchy to the Grandparent node (${grandparentName}).\n\nClick Cancel to abort.`;
      
      if (!confirm(promptText)) return;

      const grandparentId = targetNode.parentId;

      try {
        for (const childNode of targetNode.children || []) {
          await dispatch(
            updatePosition({
              id: childNode.id,
              data: {
                name: childNode.name,
                description: childNode.description,
                parentId: grandparentId,
              },
            })
          );
        }
      } catch (err) {
        alert('An extraction failure occurred during branch updates.');
        return;
      }
    } else {
      if (!confirm(`Are you sure you want to remove the "${targetNode.name}" position?`)) return;
    }

    await dispatch(deletePosition(id));
    dispatch(fetchPositionTree());
  };

  const handleFormSubmit = (formData: PositionFormData) => {
    if (editTarget) {
      dispatch(updatePosition({ id: editTarget.id, data: formData })).then(() => {
        dispatch(fetchPositionTree());
        setModalOpened(false);
        setDetailPanelOpen(false);
      });
    } else {
      dispatch(createPosition(formData)).then(() => {
        dispatch(fetchPositionTree());
        setModalOpened(false);
      });
    }
  };

  const handleBreadcrumbSelect = (id: string) => {
    const node = flatPositions.find((p) => p.id === id);
    if (node) {
      setSelectedPosition(node);
      setDetailPanelOpen(true);
    }
  };

  return (
    <main className="w-full min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Background gradient */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-64 bg-gradient-to-b from-blue-50/40 dark:from-blue-900/20 via-transparent to-transparent pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm mb-6 gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative w-28 h-10 overflow-hidden bg-transparent flex-shrink-0 flex items-center justify-center">
              <Image
                src="/images/logo.jpg"
                alt="Perago Corporate Logo"
                width={112}
                height={40}
                className="object-contain w-full h-full"
                priority
              />
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
                Employee Framework
              </h1>
              <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mt-0.5">
                Corporate Organizational Structures Tier Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {!hasRootCEO && (
              <button
                onClick={handleOpenAddRoot}
                className="flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all shadow-sm"
              >
                <PlusCircle size={16} />
                <span>Add Root Position</span>
              </button>
            )}
          </div>
        </header>

        {/* Error Alert */}
        {error && (
          <div className="w-full p-4 bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 rounded-xl flex items-center space-x-3 text-rose-700 dark:text-rose-300 text-sm font-medium shadow-sm mb-6">
            <AlertCircle size={20} className="text-rose-500 flex-shrink-0" />
            <span>Connection failure: {error}. Check your Port 3000 backend service status.</span>
          </div>
        )}

        {/* Stats Bar */}
        {!loading && tree.length > 0 && <StatsBar positions={tree} />}

        {/* Search & Filter Bar */}
        {!loading && tree.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                placeholder="Search positions, titles, descriptions..."
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <select
              className="px-4 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              <option value="Executive">Executive</option>
              <option value="Engineering">Engineering</option>
              <option value="Finance">Finance</option>
              <option value="Operations">Operations</option>
              <option value="HR">HR</option>
            </select>

            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
              <button
                onClick={() => setViewMode('tree')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  viewMode === 'tree'
                    ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Tree
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-slate-700 shadow text-slate-900 dark:text-slate-100'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                List
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <div className="w-full flex flex-col items-center justify-center py-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm space-y-4">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <div className="absolute inset-0 w-full h-full border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <span className="text-slate-400 dark:text-slate-500 text-xs font-semibold">
              Reindexing hierarchy trees...
            </span>
          </div>
        ) : _.isEmpty(tree) ? (
          <div className="w-full flex flex-col items-center justify-center py-24 bg-white dark:bg-slate-800 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-center px-4">
            <h3 className="font-bold text-slate-700 dark:text-slate-200 text-lg tracking-tight">
              Structure Tree Empty
            </h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs mt-1 max-w-xs font-medium">
              Please deploy your initial top-tier CEO root node layout position to begin.
            </p>
            <button
              onClick={handleOpenAddRoot}
              className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-4 py-2 rounded-xl transition"
            >
              Add CEO Root Node
            </button>
          </div>
        ) : viewMode === 'tree' ? (
          <div className="relative overflow-x-auto pb-4">
            {/* Zoom Controls */}
            <div className="absolute top-2 right-2 z-50 flex gap-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur rounded-lg p-1 shadow border border-slate-200 dark:border-slate-700">
              <button
                onClick={() => setZoom((z) => Math.min(z + 0.25, 2))}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition"
                aria-label="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
              <button
                onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition"
                aria-label="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition text-xs"
              >
                Reset
              </button>
            </div>

            {/* Scrollable Tree Container */}
            <div
              className="min-w-full flex justify-center py-8 transition-transform duration-300"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
            >
              {filteredTree.map((rootNode, index) => (
                <div
                  key={rootNode.id}
                  style={{ animation: 'fadeInUp 0.4s ease-out forwards', animationDelay: `${index * 50}ms` }}
                >
                  <TreeHierarchy
                    node={rootNode}
                    onAddChild={handleOpenAddChild}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteNodeSafely}
                    onSelect={handleBreadcrumbSelect}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ✅ FIX 3: List View now respects BOTH search query AND department filter */
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm overflow-hidden">
            <div className="divide-y divide-slate-200 dark:divide-slate-700">
              {flatPositions
                .filter((p) => {
                  const matchesSearch =
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.description?.toLowerCase().includes(searchQuery.toLowerCase());
                  
                  const matchesDept =
                    !departmentFilter || getDepartmentFromTitle(p.name) === departmentFilter;

                  return matchesSearch && matchesDept;
                })
                .map((position) => (
                  <div
                    key={position.id}
                    className="p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer"
                    onClick={() => handleOpenEdit(position)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100">{position.name}</h4>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {position.description || 'No description'}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">
                        {position.parentId ? 'Reports up' : 'Root'}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Modals & Panels */}
      <PositionFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        onSubmit={handleFormSubmit}
        allPositionsFlat={flatPositions}
        initialData={editTarget}
        defaultParentId={targetParentId}
      />

      {selectedPosition && (
        <PositionDetailPanel
          opened={detailPanelOpen}
          onClose={() => setDetailPanelOpen(false)}
          position={selectedPosition}
          allPositions={flatPositions}
          onEdit={() => {
            setDetailPanelOpen(false);
            handleOpenEdit(selectedPosition);
          }}
          onAddChild={() => {
            setDetailPanelOpen(false);
            handleOpenAddChild(selectedPosition.id);
          }}
          onDelete={() => {
            setDetailPanelOpen(false);
            handleDeleteNodeSafely(selectedPosition.id);
          }}
          isDeleting={deleting}
        />
      )}

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </main>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <StructuralWorkspace />
    </Provider>
  );
}