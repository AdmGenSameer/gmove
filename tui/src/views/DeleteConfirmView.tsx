import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import type { TransferItem } from '../types.js';
import { KeyHints } from '../components/KeyHints.js';

interface DeleteConfirmViewProps {
  verifiedItems: TransferItem[];
  remote: string;
  token: string;
  onTokenChange: (val: string) => void;
  deleteError: string | null;
  width: number;
}

export function DeleteConfirmView({
  verifiedItems,
  remote,
  token,
  onTokenChange,
  deleteError,
  width,
}: DeleteConfirmViewProps) {
  const totalBytes = verifiedItems.reduce((acc, it) => acc + it.size_bytes, 0);
  const preview = verifiedItems.slice(0, 6);
  const extra = Math.max(0, verifiedItems.length - preview.length);
  const nameCol = Math.max(16, width - 22);

  return (
    <Box flexDirection="column">
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={theme.coral}
        paddingX={2}
        paddingY={1}
      >
        <Box marginBottom={0}>
          <Text backgroundColor={theme.surfaceWarn} color={theme.coral} bold>
            {' '}
            ⚠ LOCAL CLEANUP CONFIRMATION{' '}
          </Text>
        </Box>
        <Text color={theme.muted}>
          {verifiedItems.length} item{verifiedItems.length === 1 ? '' : 's'} verified on{' '}
          <Text color={theme.emerald}>{remote}</Text>
        </Text>

        <Box flexDirection="column" marginY={1}>
          {preview.map((it) => (
            <Box key={it.id}>
              <Text color={theme.emerald}>✓ </Text>
              <Text color={theme.ink}>{padRight(it.name, nameCol)}</Text>
              <Text color={theme.gold}>{padLeft(formatBytes(it.size_bytes), 11)}</Text>
            </Box>
          ))}
          {extra > 0 && (
            <Text color={theme.dim}>
              {'  '}… and {extra} more verified item{extra === 1 ? '' : 's'}
            </Text>
          )}
        </Box>

        <Box marginBottom={1} flexDirection="column">
          <Text color={theme.inkStrong} bold>
            Space to reclaim: <Text color={theme.emerald}>{formatBytes(totalBytes)}</Text>
          </Text>
          <Text color={theme.dim}>
            Remote copies remain untouched. Only verified local originals will be removed.
          </Text>
        </Box>

        {deleteError && (
          <Box marginBottom={1}>
            <Text color={theme.coral}>✗ {deleteError}</Text>
          </Box>
        )}

        <Box gap={1}>
          <Text color={theme.gold} bold>
            Type DELETE to confirm:
          </Text>
          <TextInput value={token} onChange={onTokenChange} placeholder="DELETE" />
        </Box>
      </Box>

      <KeyHints
        hints={[
          { key: 'Enter', label: 'confirm deletion' },
          { key: 'Esc', label: 'skip & keep originals' },
        ]}
      />
    </Box>
  );
}
