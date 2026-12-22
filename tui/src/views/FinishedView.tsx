import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { formatBytes } from '../utils/format.js';
import type { DeleteResult } from '../types.js';
import { KeyHints } from '../components/KeyHints.js';

interface FinishedViewProps {
  deleteResult: DeleteResult | null;
  detachedInfo: { opId: number; pid: number } | null;
  statusMsg: string | null;
}

export function FinishedView({
  deleteResult,
  detachedInfo,
  statusMsg,
}: FinishedViewProps) {
  return (
    <Box flexDirection="column">
      <Box
        flexDirection="column"
        borderStyle="round"
        borderColor={detachedInfo ? theme.gold : theme.emerald}
        paddingX={2}
        paddingY={1}
      >
        {detachedInfo ? (
          <>
            <Text color={theme.gold} bold>
              ◆ MIGRATION DETACHED TO BACKGROUND
            </Text>
            <Box marginTop={1} flexDirection="column">
              <Text color={theme.ink}>
                Operation #{detachedInfo.opId} is running safely in background (PID {detachedInfo.pid}).
              </Text>
              <Text color={theme.dim}>
                Safe to close this terminal. Run `gmove` anytime and press `v` to jump right back to live progress & logs!
              </Text>
            </Box>
          </>
        ) : deleteResult ? (
          <>
            <Text color={theme.emerald} bold>
              ✓ MIGRATION &amp; CLEANUP COMPLETE
            </Text>
            <Box marginTop={1} flexDirection="column">
              <Text color={theme.ink}>
                Deleted {deleteResult.deleted_count} verified local file
                {deleteResult.deleted_count === 1 ? '' : 's'}.
              </Text>
              <Text color={theme.gold} bold>
                Reclaimed {formatBytes(deleteResult.total_bytes_freed)} of local storage.
              </Text>
            </Box>
            {deleteResult.failed.length > 0 && (
              <Box marginTop={1} flexDirection="column">
                <Text color={theme.amber} bold>
                  ⚠ {deleteResult.failed.length} item(s) preserved due to safety checks:
                </Text>
                {deleteResult.failed.map((f, i) => (
                  <Text key={`${f.relative_path}-${i}`} color={theme.muted}>
                    • {f.relative_path}: {f.reason}
                  </Text>
                ))}
              </Box>
            )}
          </>
        ) : (
          <>
            <Text color={theme.emerald} bold>
              ✓ TRANSFER &amp; VERIFICATION COMPLETE
            </Text>
            <Box marginTop={1}>
              <Text color={theme.muted}>
                {statusMsg || 'No local files were deleted. All originals preserved.'}
              </Text>
            </Box>
          </>
        )}
      </Box>

      <KeyHints hints={[{ key: 'Enter / q', label: 'exit' }]} />
    </Box>
  );
}
