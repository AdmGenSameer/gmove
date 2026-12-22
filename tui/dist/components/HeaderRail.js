import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import React from 'react';
import { Box, Text } from 'ink';
import { theme } from '../theme.js';
const STAGES = [
    { key: 'selection', label: 'SELECT', step: 1 },
    { key: 'plan', label: 'PLAN', step: 2 },
    { key: 'transferring', label: 'TRANSFER', step: 3 },
    { key: 'delete_confirm', label: 'CLEANUP', step: 4 },
];
function stageIndex(mode) {
    if (mode === 'finished')
        return 4;
    if (mode === 'libraries')
        return 0;
    return STAGES.findIndex((s) => s.key === mode);
}
export function HeaderRail({ mode, remote, version, demo, width }) {
    const activeIdx = stageIndex(mode);
    const compact = width < 84;
    return (_jsx(Box, { flexDirection: "column", width: width, marginBottom: 1, children: _jsxs(Box, { width: width, justifyContent: "space-between", borderStyle: "round", borderColor: theme.border, paddingX: 1, children: [_jsxs(Box, { gap: 1, children: [_jsxs(Text, { backgroundColor: theme.surfaceBrand, color: theme.gold, bold: true, children: [' ', "\u25C6 GMOVE", ' '] }), !compact && _jsxs(Text, { color: theme.dim, children: ["v", version] }), demo && (_jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.amber, bold: true, children: [' ', "DEMO", ' '] }))] }), _jsx(Box, { children: STAGES.map((stage, i) => {
                        const done = i < activeIdx;
                        const current = i === activeIdx;
                        const color = done ? theme.emerald : current ? theme.gold : theme.dim;
                        const icon = done ? '✓' : current ? '●' : '·';
                        return (_jsxs(React.Fragment, { children: [i > 0 && _jsx(Text, { color: theme.border, children: "  \u2500  " }), _jsxs(Text, { color: color, bold: current, children: [icon, " ", compact ? stage.step : stage.label] })] }, stage.key));
                    }) }), !compact && (_jsxs(Box, { gap: 1, children: [_jsx(Text, { color: theme.emerald, children: "\u25CF" }), _jsx(Text, { color: theme.muted, children: remote })] }))] }) }));
}
