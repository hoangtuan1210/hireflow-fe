'use client';

import React from 'react';
import { Box, Paper, Typography, Avatar } from '@mui/material';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, Star, GripVertical } from 'lucide-react';
import { KanbanCandidateItem } from '../types';

interface KanbanCardProps {
  candidate: KanbanCandidateItem;
  isOverlay?: boolean;
  isUpdating?: boolean;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({
  candidate,
  isOverlay = false,
  isUpdating = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useSortable({
    id: candidate.id,
    data: {
      type: 'Candidate',
      candidate,
    },
    disabled: isOverlay || isUpdating,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0.35 : 1,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      sx={{
        p: 1.5,
        borderRadius: 1.5,
        bgcolor: '#FFFFFF',
        border: '1px solid',
        borderColor: isOverlay ? '#18181B' : '#E4E4E7',
        boxShadow: 'none',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        position: 'relative',
        '&:hover': {
          borderColor: isOverlay ? '#18181B' : '#D4D4D8',
        },
      }}
      {...attributes}
      {...listeners}
    >
      {/* Header: Candidate Info & Drag handle icon */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar
            src={candidate.avatarUrl}
            alt={candidate.fullName}
            sx={{ width: 28, height: 28, fontSize: '0.75rem' }}
          />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: '#09090B', fontSize: '0.8125rem', lineHeight: 1.2 }}>
              {candidate.fullName}
            </Typography>
            <Typography variant="caption" sx={{ color: '#71717A', fontSize: '0.6875rem' }}>
              {candidate.email}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ color: '#A1A1AA', display: 'flex', alignItems: 'center', mt: 0.25 }}>
          <GripVertical size={14} />
        </Box>
      </Box>

      {/* Applied Position */}
      <Typography variant="body2" sx={{ color: '#27272A', fontSize: '0.75rem', fontWeight: 500, mb: 1 }}>
        {candidate.appliedJobTitle}
      </Typography>

      {/* Tags */}
      {candidate.tags && candidate.tags.length > 0 && (
        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 1.25 }}>
          {candidate.tags.map((tag, idx) => (
            <Box
              key={idx}
              sx={{
                px: 0.6,
                py: 0.15,
                borderRadius: 1,
                bgcolor: '#F4F4F5',
                color: '#52525B',
                fontSize: '0.6875rem',
                fontWeight: 500,
                lineHeight: 1.2,
              }}
            >
              {tag}
            </Box>
          ))}
        </Box>
      )}

      {/* Footer Info: Rating, Notes, Applied Time */}
      <Box
        sx={{
          pt: 1,
          borderTop: '1px solid #F4F4F5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Rating */}
          {candidate.rating !== undefined && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, color: '#D97706' }}>
              <Star size={12} fill="#D97706" color="#D97706" />
              <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.6875rem', color: '#18181B' }}>
                {candidate.rating.toFixed(1)}
              </Typography>
            </Box>
          )}

          {/* Notes count */}
          {candidate.notesCount !== undefined && candidate.notesCount > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.25, color: '#A1A1AA' }}>
              <MessageSquare size={11} />
              <Typography variant="caption" sx={{ fontSize: '0.6875rem', color: '#71717A' }}>
                {candidate.notesCount}
              </Typography>
            </Box>
          )}
        </Box>

        <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.6875rem' }}>
          {candidate.appliedAt}
        </Typography>
      </Box>
    </Paper>
  );
};

export default KanbanCard;
