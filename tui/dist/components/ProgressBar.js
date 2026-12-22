import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
export function ProgressBar({ percent, width, color = theme.sky }) {
    const safeWidth = Math.max(10, width - 7);
    const clamped = Math.max(0, Math.min(1, Number.isFinite(percent) ? percent : 0));
    const filled = Math.round(clamped * safeWidth);
    const empty = Math.max(0, safeWidth - filled);
    const pctLabel = `${String(Math.round(clamped * 100)).padStart(3, ' ')}%`;
    return (_jsxs(Box, { children: [_jsx(Text, { color: color, children: '━'.repeat(filled) }), _jsx(Text, { color: theme.borderMuted, children: '─'.repeat(empty) }), _jsxs(Text, { color: theme.inkStrong, bold: true, children: ['  ', pctLabel] })] }));
}
