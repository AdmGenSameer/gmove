import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { theme } from '../theme.js';
import { padRight, truncate } from '../utils/format.js';
import { KeyHints } from '../components/KeyHints.js';
const FIELDS = [
    { key: 'name', label: 'NAME', placeholder: 'e.g. documentaries, 4k-remux, courses' },
    { key: 'source', label: 'SOURCE PATH', placeholder: '/mnt/media/documentaries' },
    { key: 'remote', label: 'REMOTE', placeholder: 'gdrive' },
    { key: 'remote_path', label: 'REMOTE PATH', placeholder: 'Media/Documentaries' },
];
export function LibrariesView({ libraries, activeLibrary, cursor, form, onFormChange, statusMsg, width, }) {
    const innerW = Math.max(32, width - 4);
    const nameCol = Math.max(12, Math.min(20, Math.floor(innerW * 0.22)));
    const pathCol = Math.max(16, innerW - nameCol - 8);
    return (_jsxs(Box, { flexDirection: "column", width: width, children: [_jsxs(Box, { flexDirection: "column", width: width, borderStyle: "round", borderColor: form.active ? theme.borderActive : theme.border, paddingX: 1, paddingY: 1, children: [_jsxs(Box, { justifyContent: "space-between", marginBottom: 1, children: [_jsxs(Box, { gap: 2, children: [_jsx(Text, { color: theme.gold, bold: true, children: form.active ? 'ADD CUSTOM LIBRARY' : 'MEDIA LIBRARIES' }), !form.active && (_jsxs(Text, { color: theme.dim, children: [libraries.length, " configured"] }))] }), _jsxs(Text, { backgroundColor: theme.surfacePill, color: theme.emerald, children: [' ', "active: ", activeLibrary, ' '] })] }), _jsx(Text, { color: theme.borderMuted, wrap: "truncate-end", children: '─'.repeat(innerW) }), form.active ? (_jsxs(Box, { flexDirection: "column", marginTop: 1, gap: 1, children: [_jsxs(Text, { color: theme.muted, children: ["Saved to ", _jsx(Text, { color: theme.ink, children: "config.toml" }), " as a reusable profile (also works with ", _jsx(Text, { color: theme.gold, children: "gmove --profile <name>" }), ")."] }), FIELDS.map((f) => {
                                const isFocused = form.field === f.key;
                                const val = f.key === 'name'
                                    ? form.name
                                    : f.key === 'source'
                                        ? form.source
                                        : f.key === 'remote'
                                            ? form.remote
                                            : form.remotePath;
                                return (_jsxs(Box, { flexDirection: "column", children: [_jsxs(Text, { color: isFocused ? theme.gold : theme.dim, bold: isFocused, children: [isFocused ? '› ' : '  ', f.label] }), _jsx(Box, { paddingLeft: 2, children: isFocused ? (_jsx(TextInput, { value: val, onChange: (v) => onFormChange(f.key, v), placeholder: f.placeholder })) : (_jsx(Text, { color: val ? theme.ink : theme.dim, children: val || f.placeholder })) })] }, f.key));
                            }), form.error && (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: theme.coral, children: ["\u2717 ", form.error] }) }))] })) : (_jsx(Box, { flexDirection: "column", marginTop: 1, children: libraries.length === 0 ? (_jsx(Text, { color: theme.muted, children: "No libraries configured. Press a to add one." })) : (libraries.map((lib, idx) => {
                            const isCursor = idx === cursor;
                            const isActive = lib.name === activeLibrary;
                            const rowBg = isCursor ? theme.surfaceActive : undefined;
                            const dest = lib.remote_path ? `${lib.remote}:${lib.remote_path}` : `${lib.remote}:`;
                            const meta = `${lib.source}  →  ${dest}`;
                            return (_jsxs(Box, { children: [_jsx(Text, { backgroundColor: rowBg, color: isCursor ? theme.gold : theme.dim, bold: isCursor, children: isCursor ? '› ' : '  ' }), _jsx(Text, { backgroundColor: rowBg, color: isActive ? theme.emerald : theme.dim, children: isActive ? '● ' : '· ' }), _jsx(Text, { backgroundColor: rowBg, color: isCursor ? theme.inkStrong : isActive ? theme.emerald : theme.ink, bold: isCursor || isActive, children: padRight(lib.name, nameCol) }), _jsxs(Text, { backgroundColor: rowBg, color: theme.muted, wrap: "truncate-end", children: ['  ', truncate(meta, pathCol)] })] }, lib.name));
                        })) })), !form.active && statusMsg && (_jsx(Box, { marginTop: 1, children: _jsxs(Text, { color: theme.emerald, children: ["\u2713 ", statusMsg] }) }))] }), _jsx(KeyHints, { hints: form.active
                    ? [
                        { key: 'Enter', label: form.field === 'remote_path' ? 'save library' : 'next field' },
                        { key: 'Tab', label: 'next field' },
                        { key: 'Esc', label: 'cancel' },
                    ]
                    : [
                        { key: '↑↓', label: 'move' },
                        { key: 'Enter', label: 'switch' },
                        { key: 'a / +', label: 'add custom library' },
                        { key: 'd', label: 'delete' },
                        { key: 'Esc', label: 'back' },
                    ] })] }));
}
