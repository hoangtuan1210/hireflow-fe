'use client';

import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number; // e.g. 12.5 means +12.5%
  changePeriod?: string;
  icon?: React.ReactNode;
  subValue?: string;
}

export const StatCard: React.FC<StatCardProps> = React.memo(({
  title,
  value,
  change,
  changePeriod = 'so với tháng trước',
  icon,
  subValue,
}) => {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <Card
      sx={{
        height: '100%',
        p: 0.5,
        transition: 'border-color 0.15s ease',
        '&:hover': {
          borderColor: '#D4D4D8',
        },
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant="body2" sx={{ color: '#71717A', fontWeight: 500, fontSize: '0.8125rem' }}>
            {title}
          </Typography>
          {icon && (
            <Box sx={{ color: '#A1A1AA', display: 'flex', alignItems: 'center' }}>
              {icon}
            </Box>
          )}
        </Box>

        <Typography variant="h4" sx={{ fontWeight: 600, color: '#09090B', letterSpacing: '-0.025em', mb: 1.25 }}>
          {value}
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {change !== undefined && (
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.25,
                fontSize: '0.75rem',
                fontWeight: 600,
                color: isPositive ? '#15803D' : isNegative ? '#B91C1C' : '#71717A',
              }}
            >
              {isPositive ? <ArrowUpRight size={13} /> : isNegative ? <ArrowDownRight size={13} /> : null}
              <span>{isPositive ? '+' : ''}{change}%</span>
            </Box>
          )}

          {(subValue || change !== undefined) && (
            <Typography variant="caption" sx={{ color: '#A1A1AA', fontSize: '0.75rem' }}>
              {subValue || changePeriod}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
});

StatCard.displayName = 'StatCard';
export default StatCard;
