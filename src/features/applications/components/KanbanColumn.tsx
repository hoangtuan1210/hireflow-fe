'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { PipelineStageConfig, KanbanCandidateItem } from '../types';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
  stage: PipelineStageConfig;
  candidates: KanbanCandidateItem[];
  updatingCandidateId: string | null;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  stage,
  candidates,
  updatingCandidateId,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.key,
    data: {
      type: 'Column',
      stage,
    },
  });

  const candidateIds = candidates.map((c) => c.id);

  return (
    <Box
      ref={setNodeRef}
      sx={{
        width: 280,
        minWidth: 280,
        bgcolor: isOver ? '#F4F4F5' : '#FAFAFA',
        borderRadius: 2,
        border: '1px solid',
        borderColor: isOver ? '#71717A' : '#E4E4E7',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'calc(100vh - 210px)',
      }}
    >
      {/* Column Header */}
      <Box
        sx={{
          p: 1.5,
          pb: 1.25,
          borderBottom: '1px solid #E4E4E7',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              bgcolor: stage.dotColor,
            }}
          />
          <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B', fontSize: '0.8125rem' }}>
            {stage.label}
          </Typography>
        </Box>

        <Typography
          variant="caption"
          sx={{
            px: 0.75,
            py: 0.15,
            borderRadius: 1,
            bgcolor: '#FFFFFF',
            border: '1px solid #E4E4E7',
            color: '#71717A',
            fontWeight: 600,
            fontSize: '0.6875rem',
          }}
        >
          {candidates.length}
        </Typography>
      </Box>

      {/* Candidates List Drop Container */}
      <Box
        sx={{
          p: 1.25,
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.25,
          minHeight: 120,
        }}
      >
        <SortableContext items={candidateIds} strategy={verticalListSortingStrategy}>
          {candidates.map((candidate) => (
            <KanbanCard
              key={candidate.id}
              candidate={candidate}
              isUpdating={updatingCandidateId === candidate.id}
            />
          ))}
        </SortableContext>

        {candidates.length === 0 && (
          <Box
            sx={{
              flex: 1,
              minHeight: 90,
              border: '1px dashed #D4D4D8',
              borderRadius: 1.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              p: 2,
              textAlign: 'center',
              bgcolor: isOver ? '#FFFFFF' : 'transparent',
            }}
          >
            <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.75rem' }}>
              Kéo thả hồ sơ vào đây
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default KanbanColumn;
