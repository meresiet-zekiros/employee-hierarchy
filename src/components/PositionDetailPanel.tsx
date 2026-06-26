'use client';
import { Drawer, Button, Text, Badge } from '@mantine/core';
import { Position } from '@/types';
import { User, Calendar, GitBranch, Trash2 } from 'lucide-react';

interface PositionDetailPanelProps {
  opened: boolean;
  onClose: () => void;
  position: Position;
  allPositions: Position[];
  onEdit: () => void;
  onAddChild: () => void;
  onDelete: () => void;
  isDeleting: boolean;
}

export default function PositionDetailPanel({
  opened,
  onClose,
  position,
  allPositions,
  onEdit,
  onAddChild,
  onDelete,
  isDeleting,
}: PositionDetailPanelProps) {
  const getRoleStyles = (name: string) => {
    const upper = name.toUpperCase();
    if (upper.includes('CEO') || upper.includes('CHIEF')) {
      return { border: '#f59e0b', badge: 'bg-amber-100 text-amber-800' };
    }
    if (upper.includes('DIRECTOR') || upper.includes('VP')) {
      return { border: '#10b981', badge: 'bg-emerald-100 text-emerald-800' };
    }
    return { border: '#3b82f6', badge: 'bg-blue-100 text-blue-800' };
  };

  const styles = getRoleStyles(position.name);
  const parentName = position.parentId
    ? allPositions.find((p) => p.id === position.parentId)?.name || 'Unknown'
    : null;

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      title={
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: styles.border }}
          >
            <User size={18} className={styles.badge.split(' ')[1]} />
          </div>
          <div>
            <Text fw={600}>{position.name}</Text>
            <Text size="xs" c="dimmed">
              Position Details
            </Text>
          </div>
        </div>
      }
      position="right"
      size="md"
      withCloseButton
    >
      <div className="space-y-6">
        <Badge variant="light" className={styles.badge} size="lg">
          {position.name}
        </Badge>

        <div>
          <Text size="sm" fw={500} mb={2}>
            Role Summary
          </Text>
          <Text size="sm" c="dimmed">
            {position.description || 'No description provided.'}
          </Text>
        </div>

        <div className="grid grid-cols-1 gap-3 text-sm">
          {position.createdAt && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <Calendar size={14} />
              <span>
                Created:{' '}
                {new Date(position.createdAt).toLocaleDateString()}
              </span>
            </div>
          )}
          {parentName && (
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <GitBranch size={14} />
              <span>Reports to: {parentName}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4 border-t border-slate-200 dark:border-slate-700">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={onEdit}
          >
            Edit
          </Button>
          <Button
            size="sm"
            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
            onClick={onAddChild}
          >
            Add Report
          </Button>
          <Button
            size="sm"
            color="red"
            variant="subtle"
            loading={isDeleting}
            onClick={onDelete}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </Drawer>
  );
}