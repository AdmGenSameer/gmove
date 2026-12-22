import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';

interface KeyHint {
  key: string;
  label: string;
}

interface KeyHintsProps {
  hints: KeyHint[];
}

export function KeyHints({ hints }: KeyHintsProps) {
  return (
    <Box paddingX={1} marginTop={1} flexWrap="wrap" columnGap={2}>
      {hints.map((h) => (
        <Box key={`${h.key}-${h.label}`} gap={1}>
          <Text backgroundColor={theme.surfacePill} color={theme.gold} bold>
            {' '}
            {h.key}{' '}
          </Text>
          <Text color={theme.dim}>{h.label}</Text>
        </Box>
      ))}
    </Box>
  );
}
