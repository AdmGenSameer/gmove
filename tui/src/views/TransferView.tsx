import React from 'react';
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import { theme } from '../theme.js';
import { formatBytes, formatETA, formatSpeed, truncate } from '../utils/format.js';
import type { TransferState } from '../types.js';
import { ProgressBar } from '../components/ProgressBar.js';
import { KeyHints } from '../components/KeyHints.js';

interface TransferViewProps {
  state: TransferState;
  width: number;
  height: number;
}

function logColor(tone: string): string {
  switch (tone) {
    case 'emerald':
      return theme.emerald;
    case 'teal':
      return theme.gold;
    case 'amber':
      return theme.amber;
    case 'coral':
      return theme.coral;
    case 'muted':
      return theme.dim;
    default:
      return theme.ink;
  }
}

export function TransferView({ state, width, height }: TransferViewProps) {
  const sideBySide = width >= 84;
  const paneWidth = sideBySide ? Math.floor((width - 1) / 2) : width;
  const innerW = Math.max(24, paneWidth - 4);
  const maxLogLines = Math.max(4, height - 12);
  const visibleLogs = state.logs.slice(-maxLogLines);

  const filePct = state.currentTotal > 0 ? state.currentBytes / state.currentTotal : 0;
  const overallPct = state.overallTotal > 0 ? state.overallBytes / state.overallTotal : 0;

  return (
    <Box flexDirection="column">
      <Box flexDirection={sideBySide ? 'row' : 'column'} gap={1}>
        {/* Left panel: progress & telemetry */}
        <Box
          flexDirection="column"
          width={paneWidth}
          borderStyle="round"
          borderColor={theme.borderActive}
          paddingX={1}
          paddingY={1}
        >
          <Box justifyContent="space-between" marginBottom={1}>
            <Box gap={1}>
              <Text color={theme.gold}>
                <Spinner type="dots" />
              </Text>
              <Text color={theme.gold} bold>
                TRANSFERRING
              </Text>
            </Box>
            {state.activeOp && (
              <Text backgroundColor={theme.surfacePill} color={theme.muted}>
                {' '}
                OP #{state.activeOp.id}{' '}
              </Text>
            )}
          </Box>

          <Text color={theme.dim}>ACTIVE FILE</Text>
          <Text color={theme.inkStrong} bold>
            {truncate(state.currentFile || 'Preparing operation…', innerW)}
          </Text>

          <Box marginTop={1} flexDirection="column">
            <ProgressBar percent={filePct} width={innerW} color={theme.sky} />
            <Box justifyContent="space-between">
              <Text color={theme.muted}>
                {formatBytes(state.currentBytes)} / {formatBytes(state.currentTotal)}
              </Text>
              <Text color={theme.sky}>
                {formatSpeed(state.currentSpeed)}{' '}
                <Text color={theme.dim}>·</Text>{' '}
                <Text color={theme.muted}>ETA {formatETA(state.currentETA)}</Text>
              </Text>
            </Box>
          </Box>

          <Box marginTop={1} flexDirection="column">
            <Text color={theme.dim}>BATCH PROGRESS</Text>
            <ProgressBar percent={overallPct} width={innerW} color={theme.gold} />
            <Text color={theme.muted}>
              {formatBytes(state.overallBytes)} / {formatBytes(state.overallTotal)}
            </Text>
          </Box>

          <Box marginTop={1} gap={3}>
            <Text color={theme.emerald}>✓ {state.completedCount} done</Text>
            <Text color={theme.sky}>↑ {state.transferringCount} active</Text>
            <Text color={theme.dim}>· {state.pendingCount} queued</Text>
            {state.failedCount > 0 && (
              <Text color={theme.coral}>✗ {state.failedCount} failed</Text>
            )}
          </Box>

          {state.statusText && (
            <Box marginTop={1}>
              <Text color={theme.amber}>{truncate(state.statusText, innerW)}</Text>
            </Box>
          )}
        </Box>

        {/* Right panel: live activity log */}
        <Box
          flexDirection="column"
          width={paneWidth}
          borderStyle="round"
          borderColor={theme.border}
          paddingX={1}
          paddingY={1}
        >
          <Text color={theme.inkStrong} bold>
            ACTIVITY LOG
          </Text>
          <Text color={theme.borderMuted}>{'─'.repeat(Math.max(20, innerW))}</Text>

          {visibleLogs.length === 0 ? (
            <Text color={theme.dim}>Waiting for transfer events…</Text>
          ) : (
            <Box flexDirection="column">
              {visibleLogs.map((entry) => (
                <Text key={entry.id} color={logColor(entry.tone)}>
                  <Text color={theme.dim}>{entry.time}  </Text>
                  {truncate(entry.text, Math.max(16, innerW - 10))}
                </Text>
              ))}
            </Box>
          )}
        </Box>
      </Box>

      <KeyHints
        hints={[
          { key: 'd', label: 'detach to background' },
          { key: 'Esc', label: 'back to library' },
          { key: 'q', label: 'cancel & quit' },
        ]}
      />
    </Box>
  );
}
