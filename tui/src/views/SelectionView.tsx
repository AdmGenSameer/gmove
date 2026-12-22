import React from 'react';
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import type { ActiveOperationInfo, DiskSpace, MediaItem, SortKey } from '../types.js';
import { StorageBar } from '../components/StorageBar.js';
import { KeyHints } from '../components/KeyHints.js';

interface SelectionViewProps {
  source: string;
  disk: DiskSpace | null;
  items: MediaItem[];
  visibleItems: MediaItem[];
  selectedSet: Set<string>;
  cursor: number;
  searchQuery: string;
  isSearching: boolean;
  onSearchChange: (val: string) => void;
  sortBy: SortKey;
  sortDesc: boolean;
  isLoading: boolean;
  scanError: string | null;
  statusMsg: string | null;
  activeLibrary: string;
  activeOperation: ActiveOperationInfo | null;
  width: number;
  height: number;
}

export function SelectionView({
  source,
  disk,
  items,
  visibleItems,
  selectedSet,
  cursor,
  searchQuery,
  isSearching,
  onSearchChange,
  sortBy,
  sortDesc,
  isLoading,
  scanError,
  statusMsg,
  activeLibrary,
  activeOperation,
  width,
  height,
}: SelectionViewProps) {
  const selectedItems = items.filter((it) => selectedSet.has(it.relative_path));
  const selectedBytes = selectedItems.reduce((acc, it) => acc + it.size_bytes, 0);

  const listWindow = Math.max(4, height - 15);
  let start = 0;
  if (visibleItems.length > listWindow && cursor >= listWindow) {
    start = cursor - listWindow + 1;
  }
  const end = Math.min(visibleItems.length, start + listWindow);
  const windowItems = visibleItems.slice(start, end);

  const innerW = Math.max(32, width - 4); // border (2) + paddingX (2)
  const typeCol = width >= 64 ? 9 : 0;
  const sizeCol = 10;
  const fixedCols = 4 + (typeCol > 0 ? typeCol + 2 : 0) + sizeCol + 1;
  const nameColWidth = Math.max(12, innerW - fixedCols);
  const sortArrow = sortDesc ? '↓' : '↑';
  const dividerWidth = innerW;

  return (
    <Box flexDirection="column">
      <StorageBar
        source={source}
        disk={disk}
        selectedBytes={selectedBytes}
        width={width}
      />

      {activeOperation && (
        <Box
          width={width}
          borderStyle="round"
          borderColor={activeOperation.alive ? theme.emerald : theme.amber}
          paddingX={1}
          marginBottom={1}
          justifyContent="space-between"
        >
          <Text color={activeOperation.alive ? theme.emerald : theme.amber} bold wrap="truncate-end">
            {activeOperation.alive ? '● BACKGROUND UPLOAD RUNNING' : '! INTERRUPTED UPLOAD FOUND'}
            {'  '}
            <Text color={theme.ink}>
              Op #{activeOperation.op.id} · {activeOperation.verified_count}/{activeOperation.total_items} verified
            </Text>
          </Text>
          <Box gap={2}>
            <Text backgroundColor={theme.surfacePill} color={theme.gold} bold>
              {' '}v{' '}
            </Text>
            <Text color={theme.muted}>
              {activeOperation.alive ? 'view live' : 'resume'}
            </Text>
            {activeOperation.alive && (
              <>
                <Text backgroundColor={theme.surfacePill} color={theme.coral} bold>
                  {' '}x{' '}
                </Text>
                <Text color={theme.muted}>stop</Text>
              </>
            )}
          </Box>
        </Box>
      )}

      <Box
        flexDirection="column"
        width={width}
        borderStyle="round"
        borderColor={isSearching ? theme.borderActive : theme.border}
        paddingX={1}
        paddingY={0}
      >
        {/* Table toolbar */}
        <Box justifyContent="space-between" marginTop={0}>
          <Box gap={2}>
            <Text color={theme.gold} bold>
              MEDIA LIBRARY
            </Text>
            <Text backgroundColor={theme.surfacePill} color={theme.emerald}>
              {' '}
              {activeLibrary}{' '}
            </Text>
            <Text color={theme.dim}>
              {visibleItems.length}/{items.length}
            </Text>
          </Box>
          <Text color={theme.dim}>
            SORT{' '}
            <Text backgroundColor={theme.surfacePill} color={theme.ink}>
              {' '}
              {sortBy.toUpperCase()} {sortArrow}{' '}
            </Text>
          </Text>
        </Box>

        {/* Search bar */}
        {(isSearching || searchQuery.length > 0) && (
          <Box marginTop={1} gap={1}>
            <Text color={theme.gold} bold>
              ⌕
            </Text>
            {isSearching ? (
              <TextInput
                value={searchQuery}
                onChange={onSearchChange}
                placeholder="Filter by title or folder…"
              />
            ) : (
              <Text color={theme.ink}>{searchQuery}</Text>
            )}
          </Box>
        )}

        {/* Column header */}
        <Box marginTop={1}>
          <Text color={theme.dim} wrap="truncate-end">
            {'    '}
            {padRight('TITLE', nameColWidth)}
            {typeCol > 0 ? `  ${padRight('ITEMS', typeCol)}` : ''}
            {' '}
            {padLeft('SIZE', sizeCol)}
          </Text>
        </Box>
        <Text color={theme.borderMuted} wrap="truncate-end">
          {'─'.repeat(dividerWidth)}
        </Text>

        {/* Feedback states */}
        {isLoading ? (
          <Box paddingY={2} gap={1}>
            <Text color={theme.gold}>
              <Spinner type="dots" />
            </Text>
            <Text color={theme.muted}>Scanning media library and reading storage telemetry…</Text>
          </Box>
        ) : scanError ? (
          <Box flexDirection="column" paddingY={2}>
            <Text color={theme.coral} bold>
              ✗ Couldn&apos;t scan media library
            </Text>
            <Text color={theme.muted}>{scanError}</Text>
            <Text color={theme.dim}>Press r to retry.</Text>
          </Box>
        ) : visibleItems.length === 0 ? (
          <Box flexDirection="column" paddingY={2}>
            <Text color={theme.muted}>
              {searchQuery
                ? `No items match "${searchQuery}".`
                : 'No media items found in source directory.'}
            </Text>
            <Text color={theme.dim}>
              {searchQuery
                ? 'Press / to edit or clear your filter.'
                : 'Press r to rescan or verify your source path.'}
            </Text>
          </Box>
        ) : (
          <Box flexDirection="column">
            {windowItems.map((item, idx) => {
              const absoluteIdx = start + idx;
              const isCursor = absoluteIdx === cursor;
              const isSelected = selectedSet.has(item.relative_path);
              const mark = isSelected ? '◈' : '◇';
              const typeLabel = item.is_directory ? `${item.file_count} files` : 'single';
              const warnHardlink = item.hardlinks > 1 ? ' !' : '';
              const rowBg = isCursor ? theme.surfaceActive : undefined;

              return (
                <Box key={item.relative_path}>
                  <Text
                    backgroundColor={rowBg}
                    color={isCursor ? theme.gold : theme.dim}
                    bold={isCursor}
                  >
                    {isCursor ? '› ' : '  '}
                  </Text>
                  <Text
                    backgroundColor={rowBg}
                    color={isSelected ? theme.emerald : isCursor ? theme.muted : theme.dim}
                  >
                    {mark}{' '}
                  </Text>
                  <Text
                    backgroundColor={rowBg}
                    color={isCursor ? theme.inkStrong : isSelected ? theme.ink : theme.muted}
                    bold={isCursor}
                    wrap="truncate-end"
                  >
                    {padRight(item.name + warnHardlink, nameColWidth)}
                  </Text>
                  {typeCol > 0 && (
                    <Text backgroundColor={rowBg} color={theme.dim}>
                      {'  '}
                      {padRight(typeLabel, typeCol)}
                    </Text>
                  )}
                  <Text
                    backgroundColor={rowBg}
                    color={isSelected ? theme.gold : isCursor ? theme.ink : theme.muted}
                    bold={isSelected}
                  >
                    {' '}
                    {padLeft(formatBytes(item.size_bytes), sizeCol)}
                  </Text>
                </Box>
              );
            })}
          </Box>
        )}

        <Text color={theme.borderMuted}>{'─'.repeat(dividerWidth)}</Text>

        {/* Selection summary row */}
        <Box justifyContent="space-between">
          <Box gap={2}>
            <Text color={selectedItems.length > 0 ? theme.emerald : theme.dim} bold>
              {selectedItems.length} selected
            </Text>
            <Text color={theme.dim}>·</Text>
            <Text color={selectedItems.length > 0 ? theme.gold : theme.dim} bold={selectedItems.length > 0}>
              {formatBytes(selectedBytes)}
            </Text>
          </Box>
          {visibleItems.length > listWindow && (
            <Text color={theme.dim}>
              {start + 1}–{end} / {visibleItems.length}
            </Text>
          )}
        </Box>
      </Box>

      {statusMsg && (
        <Box paddingX={1} marginTop={1}>
          <Text color={theme.amber}>! {statusMsg}</Text>
        </Box>
      )}

      <KeyHints
        hints={
          isSearching
            ? [{ key: 'Enter/Esc', label: 'done filtering' }]
            : [
                { key: '↑↓', label: 'move' },
                { key: 'Space', label: 'select' },
                { key: 'a', label: 'all' },
                { key: 'n', label: 'none' },
                { key: '/', label: 'search' },
                { key: 's', label: 'sort' },
                { key: 'l', label: 'libraries' },
                ...(activeOperation ? [{ key: 'v', label: activeOperation.alive ? 'view bg' : 'resume' }] : []),
                { key: 'r', label: 'rescan' },
                { key: 'Enter', label: 'plan' },
                { key: 'q', label: 'quit' },
              ]
        }
      />
    </Box>
  );
}
