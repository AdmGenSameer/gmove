import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
export function KeyHints({ hints }) {
    return (_jsx(Box, { paddingX: 1, marginTop: 1, flexWrap: "wrap", columnGap: 2, children: hints.map((h) => (_jsxs(Box, { gap: 1, children: [_jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.gold, bold: true, children: [' ', h.key, ' '] }), _jsx(Text, { color: theme.dim, children: h.label })] }, `${h.key}-${h.label}`))) }));
}
