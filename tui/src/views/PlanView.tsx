import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import type { MediaItem } from '../types.js';
import { KeyHints } from '../components/KeyHints.js';

interface PlanViewProps {
  selectedItems: MediaItem[];
  source: string;
  remote: string;
  width: number;
}

export function PlanView({ selectedItems, source, remote, width }: PlanViewProps) {
  const totalBytes = selectedItems.reduce((acc, it) => acc + it.size_bytes, 0);
  const totalFiles = selectedItems.reduce((acc, it) => acc + Math.max(1, it.file_count), 0);
  const hardlinkCount = selectedItems.filter((it) => it.hardlinks > 1).length;
  const preview = selectedItems.slice(0, 7);
  const extra = Math.max(0, selectedItems.length - preview.length);
  const nameCol = Math.max(16, width - 20);
  const dividerWidth = Math.max(20, width - 8);

  return (
    <Box flexDirection="column">
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={theme.borderActive}
        paddingX={2}
        paddingY={1}
      >
        <Box justifyContent="space-between" marginBottom={1}>
          <Text color={theme.gold} bold>
            TRANSFER PLAN
          </Text>
          <Text backgroundColor={theme.surfacePill} color={theme.inkStrong}>
            {' '}
            {selectedItems.length} items · {totalFiles} files ·{' '}
            <Text color={theme.gold} bold>
              {formatBytes(totalBytes)}
            </Text>{' '}
          </Text>
        </Box>

        <Box flexDirection="column" marginBottom={1}>
          <Text color={theme.muted}>
            <Text color={theme.dim}>FROM  </Text>
            <Text color={theme.ink}>{source}</Text>
          </Text>
          <Text color={theme.muted}>
            <Text color={theme.dim}>  TO  </Text>
            <Text color={theme.emerald}>{remote}</Text>
          </Text>
        </Box>

        <Text color={theme.borderMuted}>{'─'.repeat(dividerWidth)}</Text>

        <Box flexDirection="column" marginY={1}>
          {preview.map((it) => (
            <Box key={it.relative_path}>
              <Text color={theme.goldSoft}>◈ </Text>
              <Text color={theme.ink}>{padRight(it.name, nameCol)}</Text>
              <Text color={theme.gold}>{padLeft(formatBytes(it.size_bytes), 11)}</Text>
            </Box>
          ))}
          {extra > 0 && (
            <Text color={theme.dim}>
              {'  '}… and {extra} more item{extra === 1 ? '' : 's'}
            </Text>
          )}
        </Box>

        {hardlinkCount > 0 && (
          <Box marginBottom={1}>
            <Text color={theme.amber}>
              ⚠ {hardlinkCount} item{hardlinkCount === 1 ? ' has' : 's have'} hardlinks — source disk space only frees once all links are removed.
            </Text>
          </Box>
        )}

        <Text color={theme.borderMuted}>{'─'.repeat(dividerWidth)}</Text>

        <Box flexDirection="column" marginTop={1}>
          <Text color={theme.dim}>PIPELINE GUARANTEE</Text>
          <Text color={theme.emerald} bold>
            COPY  ─►  VERIFY (MD5 + size)  ─►  EXPLICIT CLEANUP
          </Text>
          <Text color={theme.muted}>
            Originals stay untouched until verification passes and you type DELETE.
          </Text>
        </Box>
      </Box>

      <KeyHints
        hints={[
          { key: 'y / Enter', label: 'start transfer' },
          { key: 'n / Esc', label: 'back' },
          { key: 'q', label: 'quit' },
        ]}
      />
    </Box>
  );
}
