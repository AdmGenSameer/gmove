import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
import { formatBytes } from '../utils/format.js';
export function StorageBar({ source, disk, selectedBytes, width }) {
    const barWidth = Math.max(12, width - 24);
    if (!disk || disk.total_bytes <= 0) {
        return (_jsxs(Box, { justifyContent: "space-between", paddingX: 1, marginBottom: 1, children: [_jsxs(Text, { color: theme.muted, children: [_jsx(Text, { color: theme.dim, children: "SRC" }), "  ", source] }), _jsx(Text, { color: theme.dim, children: "Disk telemetry unavailable" })] }));
    }
    const total = disk.total_bytes;
    const clampedSelected = Math.min(selectedBytes, disk.used_bytes);
    const remainUsed = Math.max(0, disk.used_bytes - clampedSelected);
    const usedCells = Math.round((remainUsed / total) * barWidth);
    const selectedCells = clampedSelected > 0 ? Math.max(1, Math.round((clampedSelected / total) * barWidth)) : 0;
    const safeUsed = Math.min(usedCells, barWidth);
    const safeSel = Math.min(selectedCells, Math.max(0, barWidth - safeUsed));
    const freeCells = Math.max(0, barWidth - safeUsed - safeSel);
    const pctAfter = Math.round(((disk.used_bytes - clampedSelected) / total) * 100);
    return (_jsxs(Box, { flexDirection: "column", paddingX: 1, marginBottom: 1, children: [_jsxs(Box, { justifyContent: "space-between", children: [_jsxs(Text, { color: theme.muted, children: [_jsx(Text, { color: theme.dim, children: "SRC" }), "  ", _jsx(Text, { color: theme.ink, children: source })] }), _jsxs(Box, { gap: 2, children: [_jsxs(Text, { color: theme.muted, children: [_jsx(Text, { color: theme.dim, children: "USED " }), formatBytes(disk.used_bytes)] }), selectedBytes > 0 && (_jsxs(Text, { color: theme.gold, bold: true, children: ["\u2212", formatBytes(selectedBytes), " reclaim"] })), _jsxs(Text, { color: theme.emerald, children: [_jsx(Text, { color: theme.dim, children: "FREE " }), formatBytes(disk.free_bytes)] })] })] }), _jsxs(Box, { marginTop: 0, children: [_jsx(Text, { color: theme.dim, children: '━'.repeat(safeUsed) }), _jsx(Text, { color: theme.gold, children: '━'.repeat(safeSel) }), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(freeCells) }), _jsxs(Text, { color: theme.dim, children: ["   ", pctAfter, "% projected"] })] })] }));
}
