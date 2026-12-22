import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import type { ViewMode } from '../types.js';

interface HeaderRailProps {
  mode: ViewMode;
  remote: string;
  version: string;
  demo: boolean;
  width: number;
}

const STAGES: { key: ViewMode; label: string; step: number }[] = [
  { key: 'selection', label: 'SELECT', step: 1 },
  { key: 'plan', label: 'PLAN', step: 2 },
  { key: 'transferring', label: 'TRANSFER', step: 3 },
  { key: 'delete_confirm', label: 'CLEANUP', step: 4 },
];

function stageIndex(mode: ViewMode): number {
  if (mode === 'finished') return 4;
  if (mode === 'libraries') return 0;
  return STAGES.findIndex((s) => s.key === mode);
}

export function HeaderRail({ mode, remote, version, demo, width }: HeaderRailProps) {
  const activeIdx = stageIndex(mode);
  const compact = width < 84;

  return (
    <Box flexDirection="column" width={width} marginBottom={1}>
      <Box
        width={width}
        justifyContent="space-between"
        borderStyle="round"
        borderColor={theme.border}
        paddingX={1}
      >
        <Box gap={1}>
          <Text backgroundColor={theme.surfaceBrand} color={theme.gold} bold>
            {' '}◆ GMOVE{' '}
          </Text>
          {!compact && <Text color={theme.dim}>v{version}</Text>}
          {demo && (
            <Text backgroundColor={theme.surfacePill} color={theme.amber} bold>
              {' '}DEMO{' '}
            </Text>
          )}
        </Box>

        <Box>
          {STAGES.map((stage, i) => {
            const done = i < activeIdx;
            const current = i === activeIdx;
            const color = done ? theme.emerald : current ? theme.gold : theme.dim;
            const icon = done ? '✓' : current ? '●' : '·';
            return (
              <React.Fragment key={stage.key}>
                {i > 0 && <Text color={theme.border}>  ─  </Text>}
                <Text color={color} bold={current}>
                  {icon} {compact ? stage.step : stage.label}
                </Text>
              </React.Fragment>
            );
          })}
        </Box>

        {!compact && (
          <Box gap={1}>
            <Text color={theme.emerald}>●</Text>
            <Text color={theme.muted}>{remote}</Text>
          </Box>
        )}
      </Box>
    </Box>
  );
}
