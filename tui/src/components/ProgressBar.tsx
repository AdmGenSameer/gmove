import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';

interface ProgressBarProps {
  percent: number;
  width: number;
  color?: string;
}

export function ProgressBar({ percent, width, color = theme.sky }: ProgressBarProps) {
  const safeWidth = Math.max(10, width - 7);
  const clamped = Math.max(0, Math.min(1, Number.isFinite(percent) ? percent : 0));
  const filled = Math.round(clamped * safeWidth);
  const empty = Math.max(0, safeWidth - filled);
  const pctLabel = `${String(Math.round(clamped * 100)).padStart(3, ' ')}%`;

  return (
    <Box>
      <Text color={color}>{'━'.repeat(filled)}</Text>
      <Text color={theme.borderMuted}>{'─'.repeat(empty)}</Text>
      <Text color={theme.inkStrong} bold>
        {'  '}
        {pctLabel}
      </Text>
    </Box>
  );
}
