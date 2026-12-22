import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import { KeyHints } from '../components/KeyHints.js';
export function PlanView({ selectedItems, source, remote, width }) {
    const totalBytes = selectedItems.reduce((acc, it) => acc + it.size_bytes, 0);
    const totalFiles = selectedItems.reduce((acc, it) => acc + Math.max(1, it.file_count), 0);
    const hardlinkCount = selectedItems.filter((it) => it.hardlinks > 1).length;
    const preview = selectedItems.slice(0, 7);
    const extra = Math.max(0, selectedItems.length - preview.length);
    const nameCol = Math.max(16, width - 20);
    const dividerWidth = Math.max(20, width - 8);
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { flexDirection: "column", borderStyle: "round", borderColor: theme.borderActive, paddingX: 2, paddingY: 1, children: [_jsxs(Box, { justifyContent: "space-between", marginBottom: 1, children: [_jsx(Text, { color: theme.gold, bold: true, children: "TRANSFER PLAN" }), _jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.inkStrong, children: [' ', selectedItems.length, " items \u00B7 ", totalFiles, " files \u00B7", ' ', _jsx(Text, { color: theme.gold, bold: true, children: formatBytes(totalBytes) }), ' '] })] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Text, { color: theme.muted, children: [_jsx(Text, { color: theme.dim, children: "FROM  " }), _jsx(Text, { color: theme.ink, children: source })] }), _jsxs(Text, { color: theme.muted, children: [_jsx(Text, { color: theme.dim, children: "  TO  " }), _jsx(Text, { color: theme.emerald, children: remote })] })] }), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(dividerWidth) }), _jsxs(Box, { flexDirection: "column", marginY: 1, children: [preview.map((it) => (_jsxs(Box, { children: [_jsx(Text, { color: theme.goldSoft, children: "\u25C8 " }), _jsx(Text, { color: theme.ink, children: padRight(it.name, nameCol) }), _jsx(Text, { color: theme.gold, children: padLeft(formatBytes(it.size_bytes), 11) })] }, it.relative_path))), extra > 0 && (_jsxs(Text, { color: theme.dim, children: ['  ', "\u2026 and ", extra, " more item", extra === 1 ? '' : 's'] }))] }), hardlinkCount > 0 && (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { color: theme.amber, children: ["\u26A0 ", hardlinkCount, " item", hardlinkCount === 1 ? ' has' : 's have', " hardlinks \u2014 source disk space only frees once all links are removed."] }) })), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(dividerWidth) }), _jsxs(Box, { flexDirection: "column", marginTop: 1, children: [_jsx(Text, { color: theme.dim, children: "PIPELINE GUARANTEE" }), _jsx(Text, { color: theme.emerald, bold: true, children: "COPY  \u2500\u25BA  VERIFY (MD5 + size)  \u2500\u25BA  EXPLICIT CLEANUP" }), _jsx(Text, { color: theme.muted, children: "Originals stay untouched until verification passes and you type DELETE." })] })] }), _jsx(KeyHints, { hints: [
                    { key: 'y / Enter', label: 'start transfer' },
                    { key: 'n / Esc', label: 'back' },
                    { key: 'q', label: 'quit' },
                ] })] }));
}
