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
  DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { ApplicationStage } from '@/types';
import { applicationService } from '@/services/applicationService';
import { PIPELINE_STAGES_CONFIG } from '../mock-data';
import { KanbanCandidateItem } from '../types';
import KanbanColumn from './KanbanColumn';
import KanbanCard from './KanbanCard';

interface KanbanBoardProps {
  initialCandidates: KanbanCandidateItem[];
  searchTerm?: string;
  selectedJobId?: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  initialCandidates,
  searchTerm = '',
  selectedJobId = 'all',
}) => {
  const [candidates, setCandidates] = useState<KanbanCandidateItem[]>(initialCandidates);
  const [activeCandidate, setActiveCandidate] = useState<KanbanCandidateItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [notificationSeverity, setNotificationSeverity] = useState<'success' | 'error'>('success');
  const [updatingCandidateId, setUpdatingCandidateId] = useState<string | null>(null);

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

  const toPipelineStage = useCallback((stage: ApplicationStage): ApplicationStage =>
    stage === 'SHORTLISTED' ? 'SCREENING' : stage,
  []);

  const findStage = useCallback((id: string): ApplicationStage | null => {
    const isStageKey = PIPELINE_STAGES_CONFIG.some((s) => s.key === id);
    if (isStageKey) return id as ApplicationStage;

    const candidate = candidates.find((c) => c.id === id);
    return candidate ? toPipelineStage(candidate.stage) : null;
  }, [candidates, toPipelineStage]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (updatingCandidateId) return;
    const { active } = event;
    const item = candidates.find((c) => c.id === active.id);
    if (item) {
      setActiveCandidate(item);
    }
  }, [candidates, updatingCandidateId]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCandidate(null);

    if (!over || updatingCandidateId) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeStage = findStage(activeId);
    const overStage = findStage(overId);

    if (!activeStage || !overStage) return;

    if (activeStage === overStage) {
      setCandidates((prev) => {
        const activeIndex = prev.findIndex((c) => c.id === activeId);
        const overIndex = prev.findIndex((c) => c.id === overId);
        if (activeIndex !== -1 && overIndex !== -1 && activeIndex !== overIndex) {
          return arrayMove(prev, activeIndex, overIndex);
        }
        return prev;
      });
    } else {
      const movedCandidate = candidates.find((c) => c.id === activeId);
      const stageConfig = PIPELINE_STAGES_CONFIG.find((s) => s.key === overStage);
      if (!movedCandidate || !stageConfig) return;

      try {
        setUpdatingCandidateId(activeId);
        const updatedApplication = await applicationService.updateStatus(activeId, overStage);
        setCandidates((prev) => prev.map((candidate) =>
          candidate.id === activeId
            ? { ...candidate, stage: updatedApplication.status }
            : candidate
        ));
        setNotificationSeverity('success');
        setNotification(
          `Đã chuyển "${movedCandidate.fullName}" sang giai đoạn "${stageConfig.label}"`
        );
      } catch (error) {
        console.error('Lỗi khi cập nhật giai đoạn hồ sơ:', error);
        setNotificationSeverity('error');
        setNotification('Không thể cập nhật giai đoạn hồ sơ. Vui lòng thử lại.');
      } finally {
        setUpdatingCandidateId(null);
      }
    }
  }, [candidates, findStage, updatingCandidateId]);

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
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveCandidate(null)}
      >
        <Box sx={{ display: 'flex', gap: 2, minWidth: PIPELINE_STAGES_CONFIG.length * 280 }}>
          {PIPELINE_STAGES_CONFIG.map((stage) => {
            const stageCandidates = filteredCandidates.filter(
              (candidate) => toPipelineStage(candidate.stage) === stage.key
            );
            return (
              <KanbanColumn
                key={stage.key}
                stage={stage}
                candidates={stageCandidates}
                updatingCandidateId={updatingCandidateId}
              />
            );
          })}
        </Box>

        <DragOverlay dropAnimation={null}>
          {activeCandidate ? (
            <Box sx={{ width: 280 }}>
              <KanbanCard candidate={activeCandidate} isOverlay />
            </Box>
          ) : null}
        </DragOverlay>
      </DndContext>

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setNotification(null)}
          severity={notificationSeverity}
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
