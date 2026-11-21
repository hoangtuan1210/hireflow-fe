'use client';

import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { ApplicationStage } from '@/types';
import { PIPELINE_STAGES_CONFIG, INITIAL_KANBAN_CANDIDATES } from '../mock-data';
import { KanbanCandidateItem } from '../types';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';

interface KanbanBoardProps {
  searchTerm?: string;
  selectedJobId?: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  searchTerm = '',
  selectedJobId = 'all',
}) => {
  const [candidates, setCandidates] = useState<KanbanCandidateItem[]>(INITIAL_KANBAN_CANDIDATES);
  const [activeCandidate, setActiveCandidate] = useState<KanbanCandidateItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Helper to find column stage key from an id (which could be stage key or candidate id)
  const findStage = useCallback((id: string): ApplicationStage | null => {
    // Check if id is directly a stage key
    const isStageKey = PIPELINE_STAGES_CONFIG.some((s) => s.key === id);
    if (isStageKey) return id as ApplicationStage;

    // Check if id is a candidate id
    const candidate = candidates.find((c) => c.id === id);
    return candidate ? candidate.stage : null;
  }, [candidates]);

  // Handle Drag Start
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const item = candidates.find((c) => c.id === active.id);
    if (item) {
      setActiveCandidate(item);
    }
  }, [candidates]);

  // Handle Drag Over (smooth transition across columns)
  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId === overId) return;

    const activeStage = findStage(activeId);
    const overStage = findStage(overId);

    if (!activeStage || !overStage || activeStage === overStage) {
      return;
    }

    setCandidates((prev) => {
      const activeIndex = prev.findIndex((c) => c.id === activeId);
      if (activeIndex === -1) return prev;

      const updated = [...prev];
      const activeItem = { ...updated[activeIndex], stage: overStage };
      updated.splice(activeIndex, 1);

      // If dropped over a specific candidate in that column, insert before or after
      const overIndex = updated.findIndex((c) => c.id === overId);
      if (overIndex !== -1) {
        updated.splice(overIndex, 0, activeItem);
      } else {
        // Appended to the column
        updated.push(activeItem);
      }

      return updated;
    });
  }, [findStage]);

  // Handle Drag End
  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCandidate(null);

    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeStage = findStage(activeId);
    const overStage = findStage(overId);

    if (!activeStage || !overStage) return;

    if (activeStage === overStage) {
      // Reorder within the same column
      setCandidates((prev) => {
        const activeIndex = prev.findIndex((c) => c.id === activeId);
        const overIndex = prev.findIndex((c) => c.id === overId);
        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          return arrayMove(prev, activeIndex, overIndex);
        }
        return prev;
      });
    } else {
      // Finalize move to new stage
      const movedCandidate = candidates.find((c) => c.id === activeId);
      const stageConfig = PIPELINE_STAGES_CONFIG.find((s) => s.key === overStage);

      setCandidates((prev) =>
        prev.map((c) => (c.id === activeId ? { ...c, stage: overStage } : c))
      );

      if (movedCandidate && stageConfig) {
        setNotification(
          `Đã chuyển "${movedCandidate.fullName}" sang giai đoạn "${stageConfig.label}"`
        );
      }
    }
  }, [candidates, findStage]);

  // Filter candidates based on search & job filter
  const filteredCandidates = useMemo(() => {
    return candidates.filter((item) => {
      const matchesSearch =
        item.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.appliedJobTitle.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesJob = selectedJobId === 'all' || item.appliedJobId === selectedJobId;

      return matchesSearch && matchesJob;
    });
  }, [candidates, searchTerm, selectedJobId]);

  return (
    <Box sx={{ width: '100%', overflowX: 'auto', pb: 2 }}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <Box sx={{ display: 'flex', gap: 2, minWidth: 1200 }}>
          {PIPELINE_STAGES_CONFIG.map((stage) => {
            const stageCandidates = filteredCandidates.filter((c) => c.stage === stage.key);
            return (
              <KanbanColumn
                key={stage.key}
                stage={stage}
                candidates={stageCandidates}
              />
            );
          })}
        </Box>

        {/* Drag Overlay Preview - Flat & Clean, No Tilt / No Drop Animation */}
        <DragOverlay dropAnimation={null}>
          {activeCandidate ? (
            <Box sx={{ width: 280 }}>
              <KanbanCard candidate={activeCandidate} isOverlay />
            </Box>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Notification Toast */}
      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setNotification(null)}
          severity="success"
          sx={{
            bgcolor: '#18181B',
            color: '#FFFFFF',
            borderRadius: 1.5,
            border: '1px solid #27272A',
            fontSize: '0.8125rem',
            '& .MuiAlert-icon': { color: '#16A34A' },
          }}
        >
          {notification}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default KanbanBoard;
