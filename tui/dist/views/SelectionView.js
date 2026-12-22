import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import { StorageBar } from '../components/StorageBar.js';
import { KeyHints } from '../components/KeyHints.js';
export function SelectionView({ source, disk, items, visibleItems, selectedSet, cursor, searchQuery, isSearching, onSearchChange, sortBy, sortDesc, isLoading, scanError, statusMsg, activeLibrary, activeOperation, width, height, }) {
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
    return (_jsxs(Box, { flexDirection: "column", children: [_jsx(StorageBar, { source: source, disk: disk, selectedBytes: selectedBytes, width: width }), activeOperation && (_jsxs(Box, { width: width, borderStyle: "round", borderColor: activeOperation.alive ? theme.emerald : theme.amber, paddingX: 1, marginBottom: 1, justifyContent: "space-between", children: [_jsxs(Text, { color: activeOperation.alive ? theme.emerald : theme.amber, bold: true, wrap: "truncate-end", children: [activeOperation.alive ? '● BACKGROUND UPLOAD RUNNING' : '! INTERRUPTED UPLOAD FOUND', '  ', _jsxs(Text, { color: theme.ink, children: ["Op #", activeOperation.op.id, " \u00B7 ", activeOperation.verified_count, "/", activeOperation.total_items, " verified"] })] }), _jsxs(Box, { gap: 2, children: [_jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.gold, bold: true, children: [' ', "v", ' '] }), _jsx(Text, { color: theme.muted, children: activeOperation.alive ? 'view live' : 'resume' }), activeOperation.alive && (_jsxs(_Fragment, { children: [_jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.coral, bold: true, children: [' ', "x", ' '] }), _jsx(Text, { color: theme.muted, children: "stop" })] }))] })] })), _jsxs(Box, { flexDirection: "column", width: width, borderStyle: "round", borderColor: isSearching ? theme.borderActive : theme.border, paddingX: 1, paddingY: 0, children: [_jsxs(Box, { justifyContent: "space-between", marginTop: 0, children: [_jsxs(Box, { gap: 2, children: [_jsx(Text, { color: theme.gold, bold: true, children: "MEDIA LIBRARY" }), _jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.emerald, children: [' ', activeLibrary, ' '] }), _jsxs(Text, { color: theme.dim, children: [visibleItems.length, "/", items.length] })] }), _jsxs(Text, { color: theme.dim, children: ["SORT", ' ', _jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.ink, children: [' ', sortBy.toUpperCase(), " ", sortArrow, ' '] })] })] }), (isSearching || searchQuery.length > 0) && (_jsxs(Box, { marginTop: 1, gap: 1, children: [_jsx(Text, { color: theme.gold, bold: true, children: "\u2315" }), isSearching ? (_jsx(TextInput, { value: searchQuery, onChange: onSearchChange, placeholder: "Filter by title or folder\u2026" })) : (_jsx(Text, { color: theme.ink, children: searchQuery }))] })), _jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: theme.dim, wrap: "truncate-end", children: ['    ', padRight('TITLE', nameColWidth), typeCol > 0 ? `  ${padRight('ITEMS', typeCol)}` : '', ' ', padLeft('SIZE', sizeCol)] }) }), _jsx(Text, { color: theme.borderMuted, wrap: "truncate-end", children: '─'.repeat(dividerWidth) }), isLoading ? (_jsxs(Box, { paddingY: 2, gap: 1, children: [_jsx(Text, { color: theme.gold, children: _jsx(Spinner, { type: "dots" }) }), _jsx(Text, { color: theme.muted, children: "Scanning media library and reading storage telemetry\u2026" })] })) : scanError ? (_jsxs(Box, { flexDirection: "column", paddingY: 2, children: [_jsx(Text, { color: theme.coral, bold: true, children: "\u2717 Couldn't scan media library" }), _jsx(Text, { color: theme.muted, children: scanError }), _jsx(Text, { color: theme.dim, children: "Press r to retry." })] })) : visibleItems.length === 0 ? (_jsxs(Box, { flexDirection: "column", paddingY: 2, children: [_jsx(Text, { color: theme.muted, children: searchQuery
                                    ? `No items match "${searchQuery}".`
                                    : 'No media items found in source directory.' }), _jsx(Text, { color: theme.dim, children: searchQuery
                                    ? 'Press / to edit or clear your filter.'
                                    : 'Press r to rescan or verify your source path.' })] })) : (_jsx(Box, { flexDirection: "column", children: windowItems.map((item, idx) => {
                            const absoluteIdx = start + idx;
                            const isCursor = absoluteIdx === cursor;
                            const isSelected = selectedSet.has(item.relative_path);
                            const mark = isSelected ? '◈' : '◇';
                            const typeLabel = item.is_directory ? `${item.file_count} files` : 'single';
                            const warnHardlink = item.hardlinks > 1 ? ' !' : '';
                            const rowBg = isCursor ? theme.surfaceActive : undefined;
                            return (_jsxs(Box, { children: [_jsx(Text, { backgroundColor: rowBg, color: isCursor ? theme.gold : theme.dim, bold: isCursor, children: isCursor ? '› ' : '  ' }), _jsxs(Text, { backgroundColor: rowBg, color: isSelected ? theme.emerald : isCursor ? theme.muted : theme.dim, children: [mark, ' '] }), _jsx(Text, { backgroundColor: rowBg, color: isCursor ? theme.inkStrong : isSelected ? theme.ink : theme.muted, bold: isCursor, wrap: "truncate-end", children: padRight(item.name + warnHardlink, nameColWidth) }), typeCol > 0 && (_jsxs(Text, { backgroundColor: rowBg, color: theme.dim, children: ['  ', padRight(typeLabel, typeCol)] })), _jsxs(Text, { backgroundColor: rowBg, color: isSelected ? theme.gold : isCursor ? theme.ink : theme.muted, bold: isSelected, children: [' ', padLeft(formatBytes(item.size_bytes), sizeCol)] })] }, item.relative_path));
                        }) })), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(dividerWidth) }), _jsxs(Box, { justifyContent: "space-between", children: [_jsxs(Box, { gap: 2, children: [_jsxs(Text, { color: selectedItems.length > 0 ? theme.emerald : theme.dim, bold: true, children: [selectedItems.length, " selected"] }), _jsx(Text, { color: theme.dim, children: "\u00B7" }), _jsx(Text, { color: selectedItems.length > 0 ? theme.gold : theme.dim, bold: selectedItems.length > 0, children: formatBytes(selectedBytes) })] }), visibleItems.length > listWindow && (_jsxs(Text, { color: theme.dim, children: [start + 1, "\u2013", end, " / ", visibleItems.length] }))] })] }), statusMsg && (_jsx(Box, { paddingX: 1, marginTop: 1, children: _jsxs(Text, { color: theme.amber, children: ["! ", statusMsg] }) })), _jsx(KeyHints, { hints: isSearching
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
                    ] })] }));
}
