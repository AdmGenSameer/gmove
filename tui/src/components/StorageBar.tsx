import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { formatBytes } from '../utils/format.js';
import type { DiskSpace } from '../types.js';

interface StorageBarProps {
  source: string;
  disk: DiskSpace | null;
  selectedBytes: number;
  width: number;
}

export function StorageBar({ source, disk, selectedBytes, width }: StorageBarProps) {
  const barWidth = Math.max(12, width - 24);

  if (!disk || disk.total_bytes <= 0) {
    return (
      <Box justifyContent="space-between" paddingX={1} marginBottom={1}>
        <Text color={theme.muted}>
          <Text color={theme.dim}>SRC</Text>  {source}
        </Text>
        <Text color={theme.dim}>Disk telemetry unavailable</Text>
      </Box>
    );
  }

  const total = disk.total_bytes;
  const clampedSelected = Math.min(selectedBytes, disk.used_bytes);
  const remainUsed = Math.max(0, disk.used_bytes - clampedSelected);

  const usedCells = Math.round((remainUsed / total) * barWidth);
  const selectedCells =
    clampedSelected > 0 ? Math.max(1, Math.round((clampedSelected / total) * barWidth)) : 0;
  const safeUsed = Math.min(usedCells, barWidth);
  const safeSel = Math.min(selectedCells, Math.max(0, barWidth - safeUsed));
  const freeCells = Math.max(0, barWidth - safeUsed - safeSel);
  const pctAfter = Math.round(((disk.used_bytes - clampedSelected) / total) * 100);

  return (
    <Box flexDirection="column" paddingX={1} marginBottom={1}>
      <Box justifyContent="space-between">
        <Text color={theme.muted}>
          <Text color={theme.dim}>SRC</Text>  <Text color={theme.ink}>{source}</Text>
        </Text>
        <Box gap={2}>
          <Text color={theme.muted}>
            <Text color={theme.dim}>USED </Text>
            {formatBytes(disk.used_bytes)}
          </Text>
          {selectedBytes > 0 && (
            <Text color={theme.gold} bold>
              −{formatBytes(selectedBytes)} reclaim
            </Text>
          )}
          <Text color={theme.emerald}>
            <Text color={theme.dim}>FREE </Text>
            {formatBytes(disk.free_bytes)}
          </Text>
        </Box>
      </Box>
      <Box marginTop={0}>
        <Text color={theme.dim}>{'━'.repeat(safeUsed)}</Text>
        <Text color={theme.gold}>{'━'.repeat(safeSel)}</Text>
        <Text color={theme.borderMuted}>{'─'.repeat(freeCells)}</Text>
        <Text color={theme.dim}>   {pctAfter}% projected</Text>
      </Box>
    </Box>
  );
}
