import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Box, useApp, useInput } from 'ink';
import { classifyLogTone, formatBytes, nowTime } from './utils/format.js';
import { useBridge } from './hooks/useBridge.js';
import { useTerminalSize } from './hooks/useTerminalSize.js';
import { HeaderRail } from './components/HeaderRail.js';
import { SelectionView } from './views/SelectionView.js';
import { LibrariesView } from './views/LibrariesView.js';
import { PlanView } from './views/PlanView.js';
import { TransferView } from './views/TransferView.js';
import { DeleteConfirmView } from './views/DeleteConfirmView.js';
import { FinishedView } from './views/FinishedView.js';
const EMPTY_TRANSFER = {
    activeOp: null,
    dbItems: [],
    currentFile: '',
    currentBytes: 0,
    currentTotal: 0,
    currentSpeed: 0,
    currentETA: -1,
    overallBytes: 0,
    overallTotal: 0,
    completedCount: 0,
    transferringCount: 0,
    pendingCount: 0,
    failedCount: 0,
    statusText: '',
    logs: [],
    verifiedItems: [],
};
export function App({ config }) {
    const { exit } = useApp();
    const { width, height } = useTerminalSize();
    const [mode, setMode] = useState('selection');
    const [version, setVersion] = useState('0.1');
    const [source, setSource] = useState('…');
    const [remote, setRemote] = useState('…');
    // Libraries state
    const [libraries, setLibraries] = useState([]);
    const [activeLibrary, setActiveLibrary] = useState('default');
    const [libCursor, setLibCursor] = useState(0);
    const [libStatus, setLibStatus] = useState(null);
    const [libForm, setLibForm] = useState({
        active: false,
        field: 'name',
        name: '',
        source: '',
        remote: 'gdrive',
        remotePath: '',
        error: null,
    });
    // Selection state
    const [items, setItems] = useState([]);
    const [disk, setDisk] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [scanError, setScanError] = useState(null);
    const [selectedSet, setSelectedSet] = useState(() => new Set());
    const [cursor, setCursor] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [sortBy, setSortBy] = useState('name');
    const [sortDesc, setSortDesc] = useState(false);
    const [statusMsg, setStatusMsg] = useState(null);
    // Active background / interrupted operation state
    const [activeOperation, setActiveOperation] = useState(null);
    const [watchingBgOp, setWatchingBgOp] = useState(false);
    // Plan remote duplicate check state
    const [isCheckingRemote, setIsCheckingRemote] = useState(false);
    const [remoteCheckError, setRemoteCheckError] = useState(null);
    const [remoteChecks, setRemoteChecks] = useState({});
    // Transfer state
    const [transfer, setTransfer] = useState(EMPTY_TRANSFER);
    const logSeqRef = useRef(1);
    // Deletion & Finish state
    const [deleteToken, setDeleteToken] = useState('');
    const [deleteError, setDeleteError] = useState(null);
    const [deleteResult, setDeleteResult] = useState(null);
    const [detachedInfo, setDetachedInfo] = useState(null);
    const appendLog = useCallback((text) => {
        const id = logSeqRef.current++;
        return {
            id,
            time: nowTime(),
            text,
            tone: classifyLogTone(text),
        };
    }, []);
    const sendRef = useRef(() => { });
    const handleBridgeEvent = useCallback((ev) => {
        switch (ev.type) {
            case 'ready':
                setVersion(ev.version);
                setSource(ev.source);
                setRemote(ev.remote);
                if (ev.active_library)
                    setActiveLibrary(ev.active_library);
                if (ev.libraries)
                    setLibraries(ev.libraries);
                setActiveOperation(ev.active_operation ?? null);
                setIsLoading(true);
                setScanError(null);
                sendRef.current({ type: 'scan' });
                break;
            case 'active_op_status': {
                const info = ev.active_operation ?? null;
                setActiveOperation(info);
                if (info) {
                    setTransfer((prev) => ({
                        ...prev,
                        activeOp: info.op,
                        currentFile: info.current_file || (info.alive ? 'Running in background…' : prev.currentFile),
                        overallTotal: info.op.total_bytes || prev.overallTotal,
                        completedCount: info.verified_count,
                        failedCount: info.failed_count,
                        pendingCount: info.pending_count,
                        transferringCount: info.alive ? 1 : 0,
                        statusText: info.alive
                            ? `Background PID ${info.op.pid ?? '?'} · press Esc to browse or x to stop`
                            : 'Interrupted — press Enter or r to resume',
                        logs: info.recent_logs && info.recent_logs.length > 0
                            ? info.recent_logs.map((line) => appendLog(line))
                            : prev.logs,
                    }));
                }
                break;
            }
            case 'libraries_list':
                if (ev.libraries)
                    setLibraries(ev.libraries);
                if (ev.active_library)
                    setActiveLibrary(ev.active_library);
                break;
            case 'library_saved':
                if (ev.error) {
                    setLibForm((prev) => ({ ...prev, error: ev.error ?? null }));
                }
                else {
                    if (ev.libraries)
                        setLibraries(ev.libraries);
                    if (ev.active_library)
                        setActiveLibrary(ev.active_library);
                    setLibForm({
                        active: false,
                        field: 'name',
                        name: '',
                        source: '',
                        remote: 'gdrive',
                        remotePath: '',
                        error: null,
                    });
                    setLibStatus(`Saved custom library "${ev.name}".`);
                }
                break;
            case 'library_deleted':
                if (ev.error) {
                    setLibStatus(null);
                    setLibForm((prev) => ({ ...prev, error: ev.error ?? null }));
                }
                else {
                    if (ev.libraries)
                        setLibraries(ev.libraries);
                    if (ev.active_library)
                        setActiveLibrary(ev.active_library);
                    setLibCursor((c) => Math.max(0, c - 1));
                    setLibStatus(`Removed library "${ev.name}".`);
                }
                break;
            case 'library_switched':
                if (ev.error) {
                    setLibStatus(`Switch failed: ${ev.error}`);
                }
                else {
                    if (ev.active_library)
                        setActiveLibrary(ev.active_library);
                    if (ev.source)
                        setSource(ev.source);
                    if (ev.remote)
                        setRemote(ev.remote);
                    if (ev.libraries)
                        setLibraries(ev.libraries);
                    setSelectedSet(new Set());
                    setIsLoading(true);
                    setScanError(null);
                    setStatusMsg(null);
                    setLibStatus(null);
                    setMode('selection');
                }
                break;
            case 'scan_result':
                setIsLoading(false);
                if (ev.error) {
                    setScanError(ev.error);
                }
                else {
                    setScanError(null);
                    setItems(ev.items ?? []);
                    setDisk(ev.disk ?? null);
                    setCursor(0);
                }
                break;
            case 'remote_check_result':
                setIsCheckingRemote(false);
                if (ev.error) {
                    setRemoteCheckError(ev.error);
                }
                else {
                    setRemoteCheckError(null);
                    const map = {};
                    for (const r of ev.results ?? []) {
                        map[r.relative_path] = r;
                    }
                    setRemoteChecks(map);
                }
                break;
            case 'operation_prepared':
                if (ev.error || !ev.op) {
                    setTransfer((prev) => ({
                        ...prev,
                        statusText: ev.error || 'Failed to prepare operation',
                        logs: [...prev.logs, appendLog(`[ERROR] Prepare failed: ${ev.error ?? 'unknown'}`)],
                    }));
                    return;
                }
                setTransfer({
                    ...EMPTY_TRANSFER,
                    activeOp: ev.op,
                    dbItems: ev.db_items ?? [],
                    pendingCount: (ev.db_items ?? []).length,
                    overallTotal: ev.op.total_bytes,
                    currentFile: 'Connecting to remote…',
                    logs: [
                        appendLog(`[PLAN] Operation #${ev.op.id} prepared (${ev.op.total_items} items, ${formatBytes(ev.op.total_bytes)})`),
                        appendLog('[rclone] Starting verified transfer pipeline…'),
                    ],
                });
                sendRef.current({ type: 'start', op_id: ev.op.id });
                break;
            case 'transfer_event':
                setTransfer((prev) => {
                    const nextLogs = ev.message
                        ? [...prev.logs.slice(-99), appendLog(ev.message)]
                        : prev.logs;
                    switch (ev.event_type) {
                        case 'ITEM_STARTED':
                            return {
                                ...prev,
                                currentFile: ev.item?.name ?? prev.currentFile,
                                currentTotal: ev.item?.size_bytes ?? prev.currentTotal,
                                currentBytes: 0,
                                transferringCount: 1,
                                pendingCount: Math.max(0, prev.pendingCount - 1),
                                statusText: '',
                                logs: nextLogs,
                            };
                        case 'ITEM_PROGRESS': {
                            const stats = ev.stats;
                            const activeFile = stats?.transferring?.[0];
                            // Prefer aggregate stats.bytes for the current rclone copy (handles multi-file bundles cleanly),
                            // falling back to the active transferring file's bytes.
                            const curBytes = typeof stats?.bytes === 'number' && stats.bytes > 0
                                ? stats.bytes
                                : activeFile?.bytes ?? prev.currentBytes;
                            const curTotal = typeof stats?.totalBytes === 'number' && stats.totalBytes > 0
                                ? stats.totalBytes
                                : prev.currentTotal;
                            const completed = ev.completed_bytes ?? prev.overallBytes;
                            const speed = typeof stats?.speed === 'number' && stats.speed > 0
                                ? stats.speed
                                : activeFile?.speed ?? prev.currentSpeed;
                            const eta = typeof stats?.eta === 'number'
                                ? stats.eta
                                : activeFile?.eta ?? prev.currentETA;
                            return {
                                ...prev,
                                currentBytes: curBytes,
                                currentTotal: curTotal,
                                currentSpeed: speed,
                                currentETA: eta,
                                overallBytes: completed + curBytes,
                                logs: nextLogs,
                            };
                        }
                        case 'ITEM_TRANSFERRED':
                            return {
                                ...prev,
                                statusText: ev.item ? `Verifying ${ev.item.name}…` : 'Verifying…',
                                logs: nextLogs,
                            };
                        case 'ITEM_VERIFIED':
                            return {
                                ...prev,
                                completedCount: prev.completedCount + 1,
                                transferringCount: 0,
                                statusText: '',
                                logs: nextLogs,
                            };
                        case 'ITEM_FAILED':
                            return {
                                ...prev,
                                failedCount: prev.failedCount + 1,
                                transferringCount: 0,
                                logs: nextLogs,
                            };
                        default:
                            return { ...prev, logs: nextLogs };
                    }
                });
                break;
            case 'batch_done': {
                const verified = ev.verified_items ?? [];
                setTransfer((prev) => ({
                    ...prev,
                    transferringCount: 0,
                    verifiedItems: verified,
                    statusText: ev.error ? `Error: ${ev.error}` : '',
                }));
                if (verified.length > 0) {
                    setDeleteToken('');
                    setDeleteError(null);
                    setMode('delete_confirm');
                }
                else {
                    setStatusMsg(ev.error ? `Batch stopped: ${ev.error}` : 'No verified items pending cleanup.');
                    setMode('finished');
                }
                break;
            }
            case 'detached':
                if (ev.error || !ev.pid) {
                    setTransfer((prev) => ({
                        ...prev,
                        statusText: `Detach failed: ${ev.error ?? 'unknown error'}`,
                        logs: [...prev.logs, appendLog(`[ERROR] Detach failed: ${ev.error ?? 'unknown'}`)],
                    }));
                }
                else {
                    setDetachedInfo({ opId: ev.op_id, pid: ev.pid });
                    setMode('finished');
                }
                break;
            case 'delete_result':
                if (ev.error) {
                    setDeleteError(ev.error);
                }
                else {
                    setDeleteError(null);
                    setDeleteResult({
                        deleted_count: ev.deleted_count ?? 0,
                        total_bytes_freed: ev.total_bytes_freed ?? 0,
                        failed: ev.failed ?? [],
                    });
                    setMode('finished');
                }
                break;
            case 'error':
                setStatusMsg(ev.message);
                break;
        }
    }, [appendLog]);
    const { send } = useBridge(config, handleBridgeEvent);
    sendRef.current = send;
    // Derived filtered + sorted list
    const visibleItems = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        const filtered = q
            ? items.filter((it) => it.name.toLowerCase().includes(q) ||
                it.relative_path.toLowerCase().includes(q))
            : items;
        const sorted = [...filtered].sort((a, b) => {
            let cmp = 0;
            if (sortBy === 'name')
                cmp = a.name.localeCompare(b.name);
            else if (sortBy === 'size')
                cmp = a.size_bytes - b.size_bytes;
            else
                cmp = a.mtime_epoch - b.mtime_epoch;
            return sortDesc ? -cmp : cmp;
        });
        return sorted;
    }, [items, searchQuery, sortBy, sortDesc]);
    useEffect(() => {
        if (cursor >= visibleItems.length) {
            setCursor(Math.max(0, visibleItems.length - 1));
        }
    }, [visibleItems.length, cursor]);
    const selectedItems = useMemo(() => items.filter((it) => selectedSet.has(it.relative_path)), [items, selectedSet]);
    useInput((input, key) => {
        // Global Ctrl+C
        if (key.ctrl && input === 'c') {
            send({ type: 'cancel' });
            exit();
            return;
        }
        if (mode === 'selection') {
            if (isSearching) {
                if (key.escape || key.return) {
                    setIsSearching(false);
                }
                return;
            }
            if (input === 'q') {
                exit();
                return;
            }
            if (key.upArrow || input === 'k') {
                setCursor((c) => Math.max(0, c - 1));
                return;
            }
            if (key.downArrow || input === 'j') {
                setCursor((c) => Math.min(Math.max(0, visibleItems.length - 1), c + 1));
                return;
            }
            if (input === ' ') {
                const cur = visibleItems[cursor];
                if (!cur)
                    return;
                setStatusMsg(null);
                setSelectedSet((prev) => {
                    const next = new Set(prev);
                    if (next.has(cur.relative_path))
                        next.delete(cur.relative_path);
                    else
                        next.add(cur.relative_path);
                    return next;
                });
                return;
            }
            if (input === 'a') {
                setSelectedSet((prev) => {
                    const next = new Set(prev);
                    for (const it of visibleItems)
                        next.add(it.relative_path);
                    return next;
                });
                setStatusMsg(null);
                return;
            }
            if (input === 'n') {
                setSelectedSet(new Set());
                return;
            }
            if (input === '/') {
                setIsSearching(true);
                return;
            }
            if (input === 's') {
                if (sortBy === 'name') {
                    setSortBy('size');
                    setSortDesc(true);
                }
                else if (sortBy === 'size') {
                    setSortBy('date');
                    setSortDesc(true);
                }
                else {
                    setSortBy('name');
                    setSortDesc(false);
                }
                return;
            }
            if (input === 'v' && activeOperation) {
                setWatchingBgOp(activeOperation.alive);
                setTransfer({
                    ...EMPTY_TRANSFER,
                    activeOp: activeOperation.op,
                    currentFile: activeOperation.current_file || (activeOperation.alive ? 'Connecting to background worker…' : 'Resuming operation…'),
                    overallTotal: activeOperation.op.total_bytes,
                    completedCount: activeOperation.verified_count,
                    failedCount: activeOperation.failed_count,
                    pendingCount: activeOperation.pending_count,
                    transferringCount: activeOperation.alive ? 1 : 0,
                    logs: (activeOperation.recent_logs ?? []).map((line) => appendLog(line)),
                });
                setMode('transferring');
                if (activeOperation.alive) {
                    send({ type: 'watch_op', op_id: activeOperation.op.id });
                }
                else {
                    send({ type: 'start', op_id: activeOperation.op.id });
                }
                return;
            }
            if (input === 'x' && activeOperation?.alive) {
                send({ type: 'stop_op', op_id: activeOperation.op.id });
                setStatusMsg(`Stopping background upload Op #${activeOperation.op.id}…`);
                return;
            }
            if (input === 'l') {
                setLibStatus(null);
                setLibForm((prev) => ({ ...prev, active: false, error: null }));
                send({ type: 'list_libraries' });
                setMode('libraries');
                return;
            }
            if (input === 'r') {
                setIsLoading(true);
                setScanError(null);
                setStatusMsg(null);
                send({ type: 'scan' });
                return;
            }
            if (key.return) {
                if (selectedItems.length === 0) {
                    setStatusMsg('Select at least one item with Space before continuing.');
                    return;
                }
                setStatusMsg(null);
                setRemoteChecks({});
                setRemoteCheckError(null);
                setIsCheckingRemote(true);
                setMode('plan');
                send({
                    type: 'check_remote',
                    relative_paths: selectedItems.map((it) => it.relative_path),
                });
            }
            return;
        }
        if (mode === 'libraries') {
            const fieldOrder = ['name', 'source', 'remote', 'remote_path'];
            if (libForm.active) {
                if (key.escape) {
                    setLibForm((prev) => ({ ...prev, active: false, error: null }));
                    return;
                }
                if (key.tab) {
                    const nextIdx = (fieldOrder.indexOf(libForm.field) + 1) % fieldOrder.length;
                    setLibForm((prev) => ({ ...prev, field: fieldOrder[nextIdx] }));
                    return;
                }
                if (key.return) {
                    const curIdx = fieldOrder.indexOf(libForm.field);
                    if (curIdx < fieldOrder.length - 1) {
                        setLibForm((prev) => ({ ...prev, field: fieldOrder[curIdx + 1], error: null }));
                    }
                    else {
                        send({
                            type: 'add_library',
                            name: libForm.name,
                            source: libForm.source,
                            remote: libForm.remote,
                            remote_path: libForm.remotePath,
                        });
                    }
                }
                return;
            }
            if (key.escape || input === 'q') {
                setMode('selection');
                return;
            }
            if (key.upArrow || input === 'k') {
                setLibCursor((c) => Math.max(0, c - 1));
                return;
            }
            if (key.downArrow || input === 'j') {
                setLibCursor((c) => Math.min(Math.max(0, libraries.length - 1), c + 1));
                return;
            }
            if (input === 'a' || input === '+') {
                setLibStatus(null);
                const defaultRemote = remote.includes(':') ? remote.split(':')[0] : 'gdrive';
                setLibForm({
                    active: true,
                    field: 'name',
                    name: '',
                    source: '',
                    remote: defaultRemote,
                    remotePath: '',
                    error: null,
                });
                return;
            }
            if (input === 'd' || input === 'x') {
                const target = libraries[libCursor];
                if (!target || target.is_default) {
                    setLibStatus('Cannot delete the default library.');
                    return;
                }
                send({ type: 'delete_library', name: target.name });
                return;
            }
            if (key.return) {
                const target = libraries[libCursor];
                if (target) {
                    send({ type: 'switch_library', name: target.name });
                }
            }
            return;
        }
        if (mode === 'plan') {
            if (input === 'y' || input === 'Y' || key.return) {
                setMode('transferring');
                setTransfer({
                    ...EMPTY_TRANSFER,
                    currentFile: 'Preparing operation in database…',
                    logs: [appendLog('[PLAN] Confirmed transfer plan. Initializing operation…')],
                });
                send({
                    type: 'prepare',
                    relative_paths: selectedItems.map((it) => it.relative_path),
                });
                return;
            }
            if (input === 'n' || input === 'N' || key.escape) {
                setMode('selection');
                return;
            }
            if (input === 'q') {
                exit();
            }
            return;
        }
        if (mode === 'transferring') {
            if (key.escape) {
                if (watchingBgOp) {
                    send({ type: 'cancel' }); // stops polling only, keeps daemon alive
                    setWatchingBgOp(false);
                    send({ type: 'check_active_op' });
                    setMode('selection');
                }
                else if (transfer.activeOp) {
                    send({ type: 'detach', op_id: transfer.activeOp.id });
                }
                return;
            }
            if (input === 'x' && watchingBgOp && transfer.activeOp) {
                send({ type: 'stop_op', op_id: transfer.activeOp.id });
                setWatchingBgOp(false);
                setMode('selection');
                return;
            }
            if (input === 'q') {
                if (watchingBgOp) {
                    exit();
                    return;
                }
                send({ type: 'cancel' });
                exit();
                return;
            }
            if (input === 'd' && transfer.activeOp && !watchingBgOp) {
                send({ type: 'detach', op_id: transfer.activeOp.id });
            }
            return;
        }
        if (mode === 'delete_confirm') {
            if (key.escape) {
                setStatusMsg('Deletion skipped. All local files preserved.');
                setMode('finished');
                return;
            }
            if (key.return) {
                if (deleteToken.trim() !== 'DELETE') {
                    setDeleteError("You must type exact uppercase 'DELETE' to confirm.");
                    return;
                }
                if (transfer.activeOp) {
                    send({
                        type: 'delete',
                        op_id: transfer.activeOp.id,
                        item_ids: transfer.verifiedItems.map((it) => it.id),
                        token: deleteToken.trim(),
                    });
                }
            }
            return;
        }
        if (mode === 'finished') {
            if (input === 'q' || key.return) {
                exit();
            }
        }
    });
    return (_jsxs(Box, { flexDirection: "column", width: width, children: [_jsx(HeaderRail, { mode: mode, remote: remote, version: version, demo: config.demo, width: width }), mode === 'selection' && (_jsx(SelectionView, { source: source, disk: disk, items: items, visibleItems: visibleItems, selectedSet: selectedSet, cursor: cursor, searchQuery: searchQuery, isSearching: isSearching, onSearchChange: setSearchQuery, sortBy: sortBy, sortDesc: sortDesc, isLoading: isLoading, scanError: scanError, statusMsg: statusMsg, activeLibrary: activeLibrary, activeOperation: activeOperation, width: width, height: height })), mode === 'libraries' && (_jsx(LibrariesView, { libraries: libraries, activeLibrary: activeLibrary, cursor: libCursor, form: libForm, onFormChange: (field, val) => {
                    setLibForm((prev) => ({
                        ...prev,
                        error: null,
                        name: field === 'name' ? val : prev.name,
                        source: field === 'source' ? val : prev.source,
                        remote: field === 'remote' ? val : prev.remote,
                        remotePath: field === 'remote_path' ? val : prev.remotePath,
                    }));
                }, statusMsg: libStatus, width: width })), mode === 'plan' && (_jsx(PlanView, { selectedItems: selectedItems, source: source, remote: remote, isCheckingRemote: isCheckingRemote, remoteCheckError: remoteCheckError, remoteChecks: remoteChecks, width: width })), mode === 'transferring' && (_jsx(TransferView, { state: transfer, width: width, height: height })), mode === 'delete_confirm' && (_jsx(DeleteConfirmView, { verifiedItems: transfer.verifiedItems, remote: remote, token: deleteToken, onTokenChange: setDeleteToken, deleteError: deleteError, width: width })), mode === 'finished' && (_jsx(FinishedView, { deleteResult: deleteResult, detachedInfo: detachedInfo, statusMsg: statusMsg }))] }));
}
