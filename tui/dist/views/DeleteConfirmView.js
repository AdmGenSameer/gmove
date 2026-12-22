import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { formatBytes, padLeft, padRight } from '../utils/format.js';
import { KeyHints } from '../components/KeyHints.js';
export function DeleteConfirmView({ verifiedItems, remote, token, onTokenChange, deleteError, width, }) {
    const totalBytes = verifiedItems.reduce((acc, it) => acc + it.size_bytes, 0);
    const preview = verifiedItems.slice(0, 6);
    const extra = Math.max(0, verifiedItems.length - preview.length);
    const nameCol = Math.max(16, width - 22);
    return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Box, { flexDirection: "column", borderStyle: "round", borderColor: theme.coral, paddingX: 2, paddingY: 1, children: [_jsx(Box, { marginBottom: 0, children: _jsxs(Text, { backgroundColor: theme.surfaceWarn, color: theme.coral, bold: true, children: [' ', "\u26A0 LOCAL CLEANUP CONFIRMATION", ' '] }) }), _jsxs(Text, { color: theme.muted, children: [verifiedItems.length, " item", verifiedItems.length === 1 ? '' : 's', " verified on", ' ', _jsx(Text, { color: theme.emerald, children: remote })] }), _jsxs(Box, { flexDirection: "column", marginY: 1, children: [preview.map((it) => (_jsxs(Box, { children: [_jsx(Text, { color: theme.emerald, children: "\u2713 " }), _jsx(Text, { color: theme.ink, children: padRight(it.name, nameCol) }), _jsx(Text, { color: theme.gold, children: padLeft(formatBytes(it.size_bytes), 11) })] }, it.id))), extra > 0 && (_jsxs(Text, { color: theme.dim, children: ['  ', "\u2026 and ", extra, " more verified item", extra === 1 ? '' : 's'] }))] }), _jsxs(Box, { marginBottom: 1, flexDirection: "column", children: [_jsxs(Text, { color: theme.inkStrong, bold: true, children: ["Space to reclaim: ", _jsx(Text, { color: theme.emerald, children: formatBytes(totalBytes) })] }), _jsx(Text, { color: theme.dim, children: "Remote copies remain untouched. Only verified local originals will be removed." })] }), deleteError && (_jsx(Box, { marginBottom: 1, children: _jsxs(Text, { color: theme.coral, children: ["\u2717 ", deleteError] }) })), _jsxs(Box, { gap: 1, children: [_jsx(Text, { color: theme.gold, bold: true, children: "Type DELETE to confirm:" }), _jsx(TextInput, { value: token, onChange: onTokenChange, placeholder: "DELETE" })] })] }), _jsx(KeyHints, { hints: [
                    { key: 'Enter', label: 'confirm deletion' },
                    { key: 'Esc', label: 'skip & keep originals' },
                ] })] }));
}
