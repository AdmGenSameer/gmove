import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight, truncate } from '../utils/format.js';
import { KeyHints } from '../components/KeyHints.js';
function renderStatusBadge(check) {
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
export function PlanView({ selectedItems, source, remote, isCheckingRemote, remoteCheckError, remoteChecks, width, }) {
    const totalBytes = selectedItems.reduce((acc, it) => acc + it.size_bytes, 0);
    const totalFiles = selectedItems.reduce((acc, it) => acc + Math.max(1, it.file_count), 0);
    const hardlinkCount = selectedItems.filter((it) => it.hardlinks > 1).length;
    const dupItems = selectedItems.filter((it) => remoteChecks[it.relative_path]?.status === 'DUPLICATE_OTHER_PATH');
    const conflictItems = selectedItems.filter((it) => remoteChecks[it.relative_path]?.status === 'SIZE_CONFLICT');
    const exactItems = selectedItems.filter((it) => remoteChecks[it.relative_path]?.status === 'EXACT_MATCH');
    const preview = selectedItems.slice(0, 7);
    const extra = Math.max(0, selectedItems.length - preview.length);
    const innerW = Math.max(32, width - 6);
    const badgeCol = 11;
    const nameCol = Math.max(16, innerW - badgeCol - 15);
    const dividerWidth = Math.max(20, innerW);
    return (_jsxs(Box, { flexDirection: "column", width: width, children: [_jsxs(Box, { flexDirection: "column", width: width, borderStyle: "round", borderColor: dupItems.length > 0
                    ? theme.coral
                    : conflictItems.length > 0
                        ? theme.amber
                        : theme.borderActive, paddingX: 2, paddingY: 1, children: [_jsxs(Box, { justifyContent: "space-between", marginBottom: 1, children: [_jsxs(Box, { gap: 2, children: [_jsx(Text, { color: theme.gold, bold: true, children: "TRANSFER PLAN" }), isCheckingRemote && (_jsxs(Text, { color: theme.muted, children: [_jsx(Spinner, { type: "dots" }), " checking remote\u2026"] }))] }), _jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.inkStrong, children: [' ', selectedItems.length, " items \u00B7 ", totalFiles, " files \u00B7", ' ', _jsx(Text, { color: theme.gold, bold: true, children: formatBytes(totalBytes) }), ' '] })] }), _jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [_jsxs(Text, { color: theme.muted, wrap: "truncate-end", children: [_jsx(Text, { color: theme.dim, children: "FROM  " }), _jsx(Text, { color: theme.ink, children: source })] }), _jsxs(Text, { color: theme.muted, wrap: "truncate-end", children: [_jsx(Text, { color: theme.dim, children: "  TO  " }), _jsx(Text, { color: theme.emerald, children: remote })] })] }), _jsx(Text, { color: theme.borderMuted, wrap: "truncate-end", children: '─'.repeat(dividerWidth) }), _jsxs(Box, { flexDirection: "column", marginY: 1, children: [preview.map((it) => {
                                const check = remoteChecks[it.relative_path];
                                const badge = renderStatusBadge(check);
                                return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { children: [_jsx(Text, { color: theme.goldSoft, children: "\u25C8 " }), _jsx(Text, { color: theme.ink, wrap: "truncate-end", children: padRight(it.name, nameCol) }), _jsxs(Text, { color: badge.color, bold: check?.status !== 'NEW', children: [' ', badge.label] }), _jsx(Text, { color: theme.gold, children: padLeft(formatBytes(it.size_bytes), 11) })] }), check?.status === 'DUPLICATE_OTHER_PATH' && check.matched_path && (_jsxs(Text, { color: theme.coral, wrap: "truncate-end", children: ['    ', "\u21B3 matches ", truncate(check.matched_path, Math.max(16, innerW - 14))] })), check?.status === 'SIZE_CONFLICT' && check.remote_size !== undefined && (_jsxs(Text, { color: theme.amber, wrap: "truncate-end", children: ['    ', "\u21B3 remote is ", formatBytes(check.remote_size), " (will overwrite)"] }))] }, it.relative_path));
                            }), extra > 0 && (_jsxs(Text, { color: theme.dim, children: ['  ', "\u2026 and ", extra, " more item", extra === 1 ? '' : 's'] }))] }), remoteCheckError && (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { color: theme.amber, wrap: "truncate-end", children: ["! Remote pre-check skipped: ", remoteCheckError] }) })), (dupItems.length > 0 || conflictItems.length > 0 || exactItems.length > 0) && (_jsxs(Box, { flexDirection: "column", marginBottom: 1, children: [dupItems.length > 0 && (_jsxs(Text, { color: theme.coral, bold: true, children: ["! ", dupItems.length, " item", dupItems.length === 1 ? '' : 's', " already exist on remote under another name (same size) \u2014 uploading will create a duplicate!"] })), conflictItems.length > 0 && (_jsxs(Text, { color: theme.amber, children: ["! ", conflictItems.length, " item", conflictItems.length === 1 ? '' : 's', " have the same path with a different size (upload will overwrite)."] })), exactItems.length > 0 && (_jsxs(Text, { color: theme.emerald, children: ["\u2713 ", exactItems.length, " item", exactItems.length === 1 ? '' : 's', " already match exact remote path & size (copy will skip upload and verify)."] }))] })), hardlinkCount > 0 && (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { color: theme.amber, children: ["! ", hardlinkCount, " item", hardlinkCount === 1 ? ' has' : 's have', " hardlinks \u2014 source disk space only frees once all links are removed."] }) })), _jsx(Text, { color: theme.borderMuted, wrap: "truncate-end", children: '─'.repeat(dividerWidth) }), _jsxs(Box, { flexDirection: "column", marginTop: 1, children: [_jsx(Text, { color: theme.dim, children: "PIPELINE GUARANTEE" }), _jsx(Text, { color: theme.emerald, bold: true, children: "COPY  \u2500\u25BA  VERIFY (MD5 + size)  \u2500\u25BA  EXPLICIT CLEANUP" }), _jsx(Text, { color: theme.muted, children: "Originals stay untouched until verification passes and you type DELETE." })] })] }), _jsx(KeyHints, { hints: [
                    { key: 'y / Enter', label: dupItems.length > 0 ? 'proceed anyway' : 'start transfer' },
                    { key: 'n / Esc', label: 'back' },
                    { key: 'q', label: 'quit' },
                ] })] }));
}
