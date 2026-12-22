import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { padRight, truncate } from '../utils/format.js';
import type { Library } from '../types.js';
import { KeyHints } from '../components/KeyHints.js';

export type LibraryFormField = 'name' | 'source' | 'remote' | 'remote_path';

export interface LibraryFormState {
  active: boolean;
  field: LibraryFormField;
  name: string;
  source: string;
  remote: string;
  remotePath: string;
  error: string | null;
}

interface LibrariesViewProps {
  libraries: Library[];
  activeLibrary: string;
  cursor: number;
  form: LibraryFormState;
  onFormChange: (field: LibraryFormField, val: string) => void;
  statusMsg: string | null;
  width: number;
}

const FIELDS: { key: LibraryFormField; label: string; placeholder: string }[] = [
  { key: 'name', label: 'NAME', placeholder: 'e.g. documentaries, 4k-remux, courses' },
  { key: 'source', label: 'SOURCE PATH', placeholder: '/mnt/media/documentaries' },
  { key: 'remote', label: 'REMOTE', placeholder: 'gdrive' },
  { key: 'remote_path', label: 'REMOTE PATH', placeholder: 'Media/Documentaries' },
];

export function LibrariesView({
  libraries,
  activeLibrary,
  cursor,
  form,
  onFormChange,
  statusMsg,
  width,
}: LibrariesViewProps) {
  const innerW = Math.max(32, width - 4);
  const nameCol = Math.max(12, Math.min(20, Math.floor(innerW * 0.22)));
  const pathCol = Math.max(16, innerW - nameCol - 8);

  return (
    <Box flexDirection="column" width={width}>
      <Box
        flexDirection="column"
        width={width}
        borderStyle="round"
        borderColor={form.active ? theme.borderActive : theme.border}
        paddingX={1}
        paddingY={1}
      >
        <Box justifyContent="space-between" marginBottom={1}>
          <Box gap={2}>
            <Text color={theme.gold} bold>
              {form.active ? 'ADD CUSTOM LIBRARY' : 'MEDIA LIBRARIES'}
            </Text>
            {!form.active && (
              <Text color={theme.dim}>
                {libraries.length} configured
              </Text>
            )}
          </Box>
          <Text backgroundColor={theme.surfacePill} color={theme.emerald}>
            {' '}
            active: {activeLibrary}{' '}
          </Text>
        </Box>

        <Text color={theme.borderMuted} wrap="truncate-end">
          {'─'.repeat(innerW)}
        </Text>

        {form.active ? (
          <Box flexDirection="column" marginTop={1} gap={1}>
            <Text color={theme.muted}>
              Saved to <Text color={theme.ink}>config.toml</Text> as a reusable profile (also works with <Text color={theme.gold}>gmove --profile &lt;name&gt;</Text>).
            </Text>

            {FIELDS.map((f) => {
              const isFocused = form.field === f.key;
              const val =
                f.key === 'name'
                  ? form.name
                  : f.key === 'source'
                    ? form.source
                    : f.key === 'remote'
                      ? form.remote
                      : form.remotePath;

              return (
                <Box key={f.key} flexDirection="column">
                  <Text color={isFocused ? theme.gold : theme.dim} bold={isFocused}>
                    {isFocused ? '› ' : '  '}
                    {f.label}
                  </Text>
                  <Box paddingLeft={2}>
                    {isFocused ? (
                      <TextInput
                        value={val}
                        onChange={(v) => onFormChange(f.key, v)}
                        placeholder={f.placeholder}
                      />
                    ) : (
                      <Text color={val ? theme.ink : theme.dim}>
                        {val || f.placeholder}
                      </Text>
                    )}
                  </Box>
                </Box>
              );
            })}

            {form.error && (
              <Box marginTop={1}>
                <Text color={theme.coral}>✗ {form.error}</Text>
              </Box>
            )}
          </Box>
        ) : (
          <Box flexDirection="column" marginTop={1}>
            {libraries.length === 0 ? (
              <Text color={theme.muted}>No libraries configured. Press a to add one.</Text>
            ) : (
              libraries.map((lib, idx) => {
                const isCursor = idx === cursor;
                const isActive = lib.name === activeLibrary;
                const rowBg = isCursor ? theme.surfaceActive : undefined;
                const dest = lib.remote_path ? `${lib.remote}:${lib.remote_path}` : `${lib.remote}:`;
                const meta = `${lib.source}  →  ${dest}`;

                return (
                  <Box key={lib.name}>
                    <Text backgroundColor={rowBg} color={isCursor ? theme.gold : theme.dim} bold={isCursor}>
                      {isCursor ? '› ' : '  '}
                    </Text>
                    <Text backgroundColor={rowBg} color={isActive ? theme.emerald : theme.dim}>
                      {isActive ? '● ' : '· '}
                    </Text>
                    <Text
                      backgroundColor={rowBg}
                      color={isCursor ? theme.inkStrong : isActive ? theme.emerald : theme.ink}
                      bold={isCursor || isActive}
                    >
                      {padRight(lib.name, nameCol)}
                    </Text>
                    <Text backgroundColor={rowBg} color={theme.muted} wrap="truncate-end">
                      {'  '}
                      {truncate(meta, pathCol)}
                    </Text>
                  </Box>
                );
              })
            )}
          </Box>
        )}

        {!form.active && statusMsg && (
          <Box marginTop={1}>
            <Text color={theme.emerald}>✓ {statusMsg}</Text>
          </Box>
        )}
      </Box>

      <KeyHints
        hints={
          form.active
            ? [
                { key: 'Enter', label: form.field === 'remote_path' ? 'save library' : 'next field' },
                { key: 'Tab', label: 'next field' },
                { key: 'Esc', label: 'cancel' },
              ]
            : [
                { key: '↑↓', label: 'move' },
                { key: 'Enter', label: 'switch' },
                { key: 'a / +', label: 'add custom library' },
                { key: 'd', label: 'delete' },
                { key: 'Esc', label: 'back' },
              ]
        }
      />
    </Box>
  );
}
