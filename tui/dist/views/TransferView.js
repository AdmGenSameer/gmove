import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import Spinner from 'ink-spinner';
import { theme } from '../theme.js';
import { formatBytes, formatETA, formatSpeed, truncate } from '../utils/format.js';
import { ProgressBar } from '../components/ProgressBar.js';
import { KeyHints } from '../components/KeyHints.js';
function logColor(tone) {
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
export function TransferView({ state, width, height }) {
    const sideBySide = width >= 84;
    const paneWidth = sideBySide ? Math.floor((width - 1) / 2) : width;
    const innerW = Math.max(24, paneWidth - 4);
    const maxLogLines = Math.max(4, height - 12);
    const visibleLogs = state.logs.slice(-maxLogLines);
    const filePct = state.currentTotal > 0 ? state.currentBytes / state.currentTotal : 0;
    const overallPct = state.overallTotal > 0 ? state.overallBytes / state.overallTotal : 0;
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { flexDirection: sideBySide ? 'row' : 'column', gap: 1, children: [_jsxs(Box, { flexDirection: "column", width: paneWidth, borderStyle: "round", borderColor: theme.borderActive, paddingX: 1, paddingY: 1, children: [_jsxs(Box, { justifyContent: "space-between", marginBottom: 1, children: [_jsxs(Box, { gap: 1, children: [_jsx(Text, { color: theme.gold, children: _jsx(Spinner, { type: "dots" }) }), _jsx(Text, { color: theme.gold, bold: true, children: "TRANSFERRING" })] }), state.activeOp && (_jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.muted, children: [' ', "OP #", state.activeOp.id, ' '] }))] }), _jsx(Text, { color: theme.dim, children: "ACTIVE FILE" }), _jsx(Text, { color: theme.inkStrong, bold: true, children: truncate(state.currentFile || 'Preparing operation…', innerW) }), _jsxs(Box, { marginTop: 1, flexDirection: "column", children: [_jsx(ProgressBar, { percent: filePct, width: innerW, color: theme.sky }), _jsxs(Box, { justifyContent: "space-between", children: [_jsxs(Text, { color: theme.muted, children: [formatBytes(state.currentBytes), " / ", formatBytes(state.currentTotal)] }), _jsxs(Text, { color: theme.sky, children: [formatSpeed(state.currentSpeed), ' ', _jsx(Text, { color: theme.dim, children: "\u00B7" }), ' ', _jsxs(Text, { color: theme.muted, children: ["ETA ", formatETA(state.currentETA)] })] })] })] }), _jsxs(Box, { marginTop: 1, flexDirection: "column", children: [_jsx(Text, { color: theme.dim, children: "BATCH PROGRESS" }), _jsx(ProgressBar, { percent: overallPct, width: innerW, color: theme.gold }), _jsxs(Text, { color: theme.muted, children: [formatBytes(state.overallBytes), " / ", formatBytes(state.overallTotal)] })] }), _jsxs(Box, { marginTop: 1, gap: 3, children: [_jsxs(Text, { color: theme.emerald, children: ["\u2713 ", state.completedCount, " done"] }), _jsxs(Text, { color: theme.sky, children: ["\u2191 ", state.transferringCount, " active"] }), _jsxs(Text, { color: theme.dim, children: ["\u00B7 ", state.pendingCount, " queued"] }), state.failedCount > 0 && (_jsxs(Text, { color: theme.coral, children: ["\u2717 ", state.failedCount, " failed"] }))] }), state.statusText && (_jsx(Box, { marginTop: 1, children: _jsx(Text, { color: theme.amber, children: truncate(state.statusText, innerW) }) }))] }), _jsxs(Box, { flexDirection: "column", width: paneWidth, borderStyle: "round", borderColor: theme.border, paddingX: 1, paddingY: 1, children: [_jsx(Text, { color: theme.inkStrong, bold: true, children: "ACTIVITY LOG" }), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(Math.max(20, innerW)) }), visibleLogs.length === 0 ? (_jsx(Text, { color: theme.dim, children: "Waiting for transfer events\u2026" })) : (_jsx(Box, { flexDirection: "column", children: visibleLogs.map((entry) => (_jsxs(Text, { color: logColor(entry.tone), children: [_jsxs(Text, { color: theme.dim, children: [entry.time, "  "] }), truncate(entry.text, Math.max(16, innerW - 10))] }, entry.id))) }))] })] }), _jsx(KeyHints, { hints: [
                    { key: 'd', label: 'detach to background' },
                    { key: 'Esc', label: 'back to library' },
                    { key: 'q', label: 'cancel & quit' },
                ] })] }));
}
