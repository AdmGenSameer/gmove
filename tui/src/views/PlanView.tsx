import React from 'react';
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight, truncate } from '../utils/format.js';
import type { MediaItem, RemoteCheckResult } from '../types.js';
import { KeyHints } from '../components/KeyHints.js';

interface PlanViewProps {
  selectedItems: MediaItem[];
  source: string;
  remote: string;
  isCheckingRemote: boolean;
  remoteCheckError: string | null;
  remoteChecks: Record<string, RemoteCheckResult>;
  width: number;
}

function renderStatusBadge(check?: RemoteCheckResult): {
  label: string;
  color: string;
} {
  if (!check || check.status === 'NEW') {
    return { label: 'NEW      ', color: theme.dim };
  }
  switch (check.status) {
    case 'EXACT_MATCH':
      return { label: 'EXISTS   ', color: theme.emerald };
    case 'SIZE_CONFLICT':
      return { label: 'CONFLICT ', color: theme.amber };
    case 'DUPLICATE_OTHER_PATH':
      return { label: 'DUPLICATE', color: theme.coral };
  }
}

export function PlanView({
  selectedItems,
  source,
  remote,
  isCheckingRemote,
  remoteCheckError,
  remoteChecks,
  width,
}: PlanViewProps) {
  const totalBytes = selectedItems.reduce((acc, it) => acc + it.size_bytes, 0);
  const totalFiles = selectedItems.reduce((acc, it) => acc + Math.max(1, it.file_count), 0);
  const hardlinkCount = selectedItems.filter((it) => it.hardlinks > 1).length;
  const dupItems = selectedItems.filter(
    (it) => remoteChecks[it.relative_path]?.status === 'DUPLICATE_OTHER_PATH',
  );
  const conflictItems = selectedItems.filter(
    (it) => remoteChecks[it.relative_path]?.status === 'SIZE_CONFLICT',
  );
  const exactItems = selectedItems.filter(
    (it) => remoteChecks[it.relative_path]?.status === 'EXACT_MATCH',
  );

  const preview = selectedItems.slice(0, 7);
  const extra = Math.max(0, selectedItems.length - preview.length);
  const innerW = Math.max(32, width - 6);
  const badgeCol = 11;
  const nameCol = Math.max(16, innerW - badgeCol - 15);
  const dividerWidth = Math.max(20, innerW);

  return (
    <Box flexDirection="column" width={width}>
      <Box
        flexDirection="column"
        width={width}
        borderStyle="round"
        borderColor={
          dupItems.length > 0
            ? theme.coral
            : conflictItems.length > 0
              ? theme.amber
              : theme.borderActive
        }
        paddingX={2}
        paddingY={1}
      >
        <Box justifyContent="space-between" marginBottom={1}>
          <Box gap={2}>
            <Text color={theme.gold} bold>
              TRANSFER PLAN
            </Text>
            {isCheckingRemote && (
              <Text color={theme.muted}>
                <Spinner type="dots" /> checking remote…
              </Text>
            )}
          </Box>
          <Text backgroundColor={theme.surfacePill} color={theme.inkStrong}>
            {' '}
            {selectedItems.length} items · {totalFiles} files ·{' '}
            <Text color={theme.gold} bold>
              {formatBytes(totalBytes)}
            </Text>{' '}
          </Text>
        </Box>

        <Box flexDirection="column" marginBottom={1}>
          <Text color={theme.muted} wrap="truncate-end">
            <Text color={theme.dim}>FROM  </Text>
            <Text color={theme.ink}>{source}</Text>
          </Text>
          <Text color={theme.muted} wrap="truncate-end">
            <Text color={theme.dim}>  TO  </Text>
            <Text color={theme.emerald}>{remote}</Text>
          </Text>
        </Box>

        <Text color={theme.borderMuted} wrap="truncate-end">
          {'─'.repeat(dividerWidth)}
        </Text>

        <Box flexDirection="column" marginY={1}>
          {preview.map((it) => {
            const check = remoteChecks[it.relative_path];
            const badge = renderStatusBadge(check);
            return (
              <Box key={it.relative_path} flexDirection="column">
                <Box>
                  <Text color={theme.goldSoft}>◈ </Text>
                  <Text color={theme.ink} wrap="truncate-end">
                    {padRight(it.name, nameCol)}
                  </Text>
                  <Text color={badge.color} bold={check?.status !== 'NEW'}>
                    {' '}
                    {badge.label}
                  </Text>
                  <Text color={theme.gold}>{padLeft(formatBytes(it.size_bytes), 11)}</Text>
                </Box>
                {check?.status === 'DUPLICATE_OTHER_PATH' && check.matched_path && (
                  <Text color={theme.coral} wrap="truncate-end">
                    {'    '}↳ matches {truncate(check.matched_path, Math.max(16, innerW - 14))}
                  </Text>
                )}
                {check?.status === 'SIZE_CONFLICT' && check.remote_size !== undefined && (
                  <Text color={theme.amber} wrap="truncate-end">
                    {'    '}↳ remote is {formatBytes(check.remote_size)} (will overwrite)
                  </Text>
                )}
              </Box>
            );
          })}
          {extra > 0 && (
            <Text color={theme.dim}>
              {'  '}… and {extra} more item{extra === 1 ? '' : 's'}
            </Text>
          )}
        </Box>

        {remoteCheckError && (
          <Box marginBottom={1}>
            <Text color={theme.amber} wrap="truncate-end">
              ! Remote pre-check skipped: {remoteCheckError}
            </Text>
          </Box>
        )}

        {(dupItems.length > 0 || conflictItems.length > 0 || exactItems.length > 0) && (
          <Box flexDirection="column" marginBottom={1}>
            {dupItems.length > 0 && (
              <Text color={theme.coral} bold>
                ! {dupItems.length} item{dupItems.length === 1 ? '' : 's'} already exist on remote under another name (same size) — uploading will create a duplicate!
              </Text>
            )}
            {conflictItems.length > 0 && (
              <Text color={theme.amber}>
                ! {conflictItems.length} item{conflictItems.length === 1 ? '' : 's'} have the same path with a different size (upload will overwrite).
              </Text>
            )}
            {exactItems.length > 0 && (
              <Text color={theme.emerald}>
                ✓ {exactItems.length} item{exactItems.length === 1 ? '' : 's'} already match exact remote path & size (copy will skip upload and verify).
              </Text>
            )}
          </Box>
        )}

        {hardlinkCount > 0 && (
          <Box marginBottom={1}>
            <Text color={theme.amber}>
              ! {hardlinkCount} item{hardlinkCount === 1 ? ' has' : 's have'} hardlinks — source disk space only frees once all links are removed.
            </Text>
          </Box>
        )}

        <Text color={theme.borderMuted} wrap="truncate-end">
          {'─'.repeat(dividerWidth)}
        </Text>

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
          { key: 'y / Enter', label: dupItems.length > 0 ? 'proceed anyway' : 'start transfer' },
          { key: 'n / Esc', label: 'back' },
          { key: 'q', label: 'quit' },
        ]}
      />
    </Box>
  );
}
