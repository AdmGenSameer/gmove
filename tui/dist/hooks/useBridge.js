import { useCallback, useEffect, useRef } from 'react';
import { spawn } from 'node:child_process';
import readline from 'node:readline';
const GB = 1024 ** 3;
const INITIAL_DEMO_LIBRARIES = [
    {
        name: 'default',
        source: '/mnt/media/movies',
        remote: 'gdrive',
        remote_path: 'Media/Movies',
        is_default: true,
    },
    {
        name: 'shows',
        source: '/mnt/media/shows',
        remote: 'gdrive',
        remote_path: 'Media/Shows',
        is_default: false,
    },
    {
        name: 'anime',
        source: '/mnt/media/anime',
        remote: 'gdrive',
        remote_path: 'Media/Anime',
        is_default: false,
    },
];
const DEMO_ITEMS_BY_LIB = {
    default: [
        {
            name: 'Dune.Part.Two.2024.2160p.Remux.mkv',
            is_directory: false,
            relative_path: 'Dune.Part.Two.2024.2160p.Remux.mkv',
            source_abs_path: '/mnt/media/movies/Dune.Part.Two.2024.2160p.Remux.mkv',
            size_bytes: Math.round(64.2 * GB),
            file_count: 1,
            mtime_epoch: 1734000000,
            hardlinks: 1,
        },
        {
            name: 'Oppenheimer (2023) [4K HDR]',
            is_directory: true,
            relative_path: 'Oppenheimer (2023) [4K HDR]',
            source_abs_path: '/mnt/media/movies/Oppenheimer (2023) [4K HDR]',
            size_bytes: Math.round(52.8 * GB),
            file_count: 4,
            mtime_epoch: 1733500000,
            hardlinks: 2,
        },
        {
            name: 'Blade.Runner.2049.2017.UHD.mkv',
            is_directory: false,
            relative_path: 'Blade.Runner.2049.2017.UHD.mkv',
            source_abs_path: '/mnt/media/movies/Blade.Runner.2049.2017.UHD.mkv',
            size_bytes: Math.round(48.1 * GB),
            file_count: 1,
            mtime_epoch: 1733100000,
            hardlinks: 1,
        },
        {
            name: 'Arrival.2016.1080p.BluRay.mkv',
            is_directory: false,
            relative_path: 'Arrival.2016.1080p.BluRay.mkv',
            source_abs_path: '/mnt/media/movies/Arrival.2016.1080p.BluRay.mkv',
            size_bytes: Math.round(14.6 * GB),
            file_count: 1,
            mtime_epoch: 1732800000,
            hardlinks: 1,
        },
        {
            name: 'Interstellar.2014.IMAX.1080p.mkv',
            is_directory: false,
            relative_path: 'Interstellar.2014.IMAX.1080p.mkv',
            source_abs_path: '/mnt/media/movies/Interstellar.2014.IMAX.1080p.mkv',
            size_bytes: Math.round(19.3 * GB),
            file_count: 1,
            mtime_epoch: 1732000000,
            hardlinks: 1,
        },
    ],
    shows: [
        {
            name: 'Andor.S01.Complete.2160p',
            is_directory: true,
            relative_path: 'Andor.S01.Complete.2160p',
            source_abs_path: '/mnt/media/shows/Andor.S01.Complete.2160p',
            size_bytes: Math.round(78.4 * GB),
            file_count: 12,
            mtime_epoch: 1732500000,
            hardlinks: 1,
        },
        {
            name: 'Severance.S02.2160p.ATVP',
            is_directory: true,
            relative_path: 'Severance.S02.2160p.ATVP',
            source_abs_path: '/mnt/media/shows/Severance.S02.2160p.ATVP',
            size_bytes: Math.round(41.2 * GB),
            file_count: 10,
            mtime_epoch: 1733800000,
            hardlinks: 1,
        },
    ],
    anime: [
        {
            name: 'Frieren.S01.1080p.BluRay',
            is_directory: true,
            relative_path: 'Frieren.S01.1080p.BluRay',
            source_abs_path: '/mnt/media/anime/Frieren.S01.1080p.BluRay',
            size_bytes: Math.round(36.7 * GB),
            file_count: 28,
            mtime_epoch: 1732900000,
            hardlinks: 1,
        },
    ],
};
const DEMO_DISK = {
    total_bytes: Math.round(1000 * GB),
    used_bytes: Math.round(742 * GB),
    free_bytes: Math.round(258 * GB),
};
export function useBridge(cfg, onEvent) {
    const procRef = useRef(null);
    const onEventRef = useRef(onEvent);
    const demoTimerRef = useRef(null);
    const demoSelectedRef = useRef([]);
    const demoLibsRef = useRef([...INITIAL_DEMO_LIBRARIES]);
    const demoActiveLibRef = useRef('default');
    onEventRef.current = onEvent;
    const stopDemoTimer = useCallback(() => {
        if (demoTimerRef.current) {
            clearInterval(demoTimerRef.current);
            demoTimerRef.current = null;
        }
    }, []);
    const currentDemoItems = () => {
        return DEMO_ITEMS_BY_LIB[demoActiveLibRef.current] ?? [];
    };
    useEffect(() => {
        if (cfg.demo) {
            const t = setTimeout(() => {
                onEventRef.current({
                    type: 'ready',
                    version: 'demo',
                    source: '/mnt/media/movies',
                    remote: 'gdrive:Media/Movies',
                    active_library: 'default',
                    libraries: [...demoLibsRef.current],
                    active_operation: null,
                });
            }, 20);
            return () => {
                clearTimeout(t);
                stopDemoTimer();
            };
        }
        const args = [...cfg.passthroughArgs, 'tui-bridge'];
        const proc = spawn(cfg.binPath, args, {
            stdio: ['pipe', 'pipe', 'pipe'],
        });
        procRef.current = proc;
        const rl = readline.createInterface({ input: proc.stdout });
        rl.on('line', (line) => {
            if (!line.trim())
                return;
            try {
                const parsed = JSON.parse(line);
                onEventRef.current(parsed);
            }
            catch {
                onEventRef.current({
                    type: 'error',
                    message: `Malformed bridge output: ${line.slice(0, 80)}`,
                });
            }
        });
        proc.stderr.on('data', (chunk) => {
            const msg = chunk.toString('utf8').trim();
            if (msg) {
                onEventRef.current({ type: 'error', message: msg });
            }
        });
        proc.on('error', (err) => {
            onEventRef.current({
                type: 'scan_result',
                error: `Failed to start "${cfg.binPath}": ${err.message}`,
            });
        });
        return () => {
            rl.close();
            try {
                proc.stdin.write(JSON.stringify({ type: 'quit' }) + '\n');
            }
            catch {
                // ignore
            }
            proc.kill('SIGTERM');
            procRef.current = null;
        };
    }, [cfg.demo, cfg.binPath, cfg.passthroughArgs, stopDemoTimer]);
    const send = useCallback((payload) => {
        if (cfg.demo) {
            const cmd = payload.type;
            if (cmd === 'scan') {
                setTimeout(() => {
                    onEventRef.current({
                        type: 'scan_result',
                        items: currentDemoItems(),
                        disk: DEMO_DISK,
                    });
                }, 260);
                return;
            }
            if (cmd === 'list_libraries') {
                onEventRef.current({
                    type: 'libraries_list',
                    libraries: [...demoLibsRef.current],
                    active_library: demoActiveLibRef.current,
                });
                return;
            }
            if (cmd === 'add_library') {
                const name = String(payload.name || '').trim().toLowerCase();
                const source = String(payload.source || '').trim();
                const remote = String(payload.remote || '').trim().replace(/:$/, '');
                const remotePath = String(payload.remote_path || '').trim().replace(/^\/+/, '');
                if (!name) {
                    onEventRef.current({ type: 'library_saved', error: 'Library name is required.' });
                    return;
                }
                if (name === 'default') {
                    onEventRef.current({
                        type: 'library_saved',
                        error: "Cannot overwrite reserved 'default' library.",
                    });
                    return;
                }
                if (!source || !(source.startsWith('/') || source.startsWith('~/'))) {
                    onEventRef.current({
                        type: 'library_saved',
                        error: 'Source must be an absolute path (e.g. /mnt/media/docs).',
                    });
                    return;
                }
                if (!remote) {
                    onEventRef.current({
                        type: 'library_saved',
                        error: 'Remote name is required (e.g. gdrive).',
                    });
                    return;
                }
                const next = {
                    name,
                    source,
                    remote,
                    remote_path: remotePath,
                    is_default: false,
                };
                const idx = demoLibsRef.current.findIndex((l) => l.name === name);
                if (idx >= 0)
                    demoLibsRef.current[idx] = next;
                else
                    demoLibsRef.current.push(next);
                if (!DEMO_ITEMS_BY_LIB[name]) {
                    DEMO_ITEMS_BY_LIB[name] = [
                        {
                            name: `${name}.Sample.Collection.2026`,
                            is_directory: true,
                            relative_path: `${name}.Sample.Collection.2026`,
                            source_abs_path: `${source}/${name}.Sample.Collection.2026`,
                            size_bytes: Math.round(12.4 * GB),
                            file_count: 3,
                            mtime_epoch: 1734100000,
                            hardlinks: 1,
                        },
                    ];
                }
                onEventRef.current({
                    type: 'library_saved',
                    name,
                    libraries: [...demoLibsRef.current],
                    active_library: demoActiveLibRef.current,
                });
                return;
            }
            if (cmd === 'delete_library') {
                const name = String(payload.name || '').trim().toLowerCase();
                if (!name || name === 'default') {
                    onEventRef.current({
                        type: 'library_deleted',
                        error: 'Cannot delete the default library.',
                    });
                    return;
                }
                demoLibsRef.current = demoLibsRef.current.filter((l) => l.name !== name);
                if (demoActiveLibRef.current === name) {
                    demoActiveLibRef.current = 'default';
                }
                onEventRef.current({
                    type: 'library_deleted',
                    name,
                    libraries: [...demoLibsRef.current],
                    active_library: demoActiveLibRef.current,
                });
                return;
            }
            if (cmd === 'switch_library') {
                const name = String(payload.name || '').trim().toLowerCase();
                const lib = demoLibsRef.current.find((l) => l.name === name);
                if (!lib) {
                    onEventRef.current({
                        type: 'library_switched',
                        error: `Library '${name}' not found.`,
                    });
                    return;
                }
                demoActiveLibRef.current = lib.name;
                const dest = lib.remote_path ? `${lib.remote}:${lib.remote_path}` : `${lib.remote}:`;
                onEventRef.current({
                    type: 'library_switched',
                    active_library: lib.name,
                    source: lib.source,
                    remote: dest,
                    libraries: [...demoLibsRef.current],
                });
                setTimeout(() => {
                    onEventRef.current({
                        type: 'scan_result',
                        items: currentDemoItems(),
                        disk: DEMO_DISK,
                    });
                }, 220);
                return;
            }
            if (cmd === 'check_remote') {
                const rels = payload.relative_paths || [];
                const libItems = currentDemoItems().filter((it) => rels.includes(it.relative_path));
                const results = libItems.map((it) => {
                    if (it.name.includes('Oppenheimer')) {
                        return {
                            relative_path: it.relative_path,
                            status: 'DUPLICATE_OTHER_PATH',
                            matched_path: 'Oppenheimer (2023)/Oppenheimer (2023) - 4K HDR.mkv',
                            remote_size: it.size_bytes,
                            local_size: it.size_bytes,
                            message: 'Identical file size already exists on remote at another path',
                        };
                    }
                    if (it.name.includes('Arrival')) {
                        return {
                            relative_path: it.relative_path,
                            status: 'EXACT_MATCH',
                            matched_path: it.relative_path,
                            remote_size: it.size_bytes,
                            local_size: it.size_bytes,
                            message: 'Already on remote at exact path & size (copy will skip, check will verify)',
                        };
                    }
                    if (it.name.includes('Blade.Runner')) {
                        return {
                            relative_path: it.relative_path,
                            status: 'SIZE_CONFLICT',
                            matched_path: it.relative_path,
                            remote_size: Math.round(it.size_bytes * 0.65),
                            local_size: it.size_bytes,
                            message: 'Same path exists on remote with different size (upload will overwrite)',
                        };
                    }
                    return {
                        relative_path: it.relative_path,
                        status: 'NEW',
                        local_size: it.size_bytes,
                    };
                });
                setTimeout(() => {
                    onEventRef.current({ type: 'remote_check_result', results });
                }, 320);
                return;
            }
            if (cmd === 'prepare') {
                const rels = payload.relative_paths || [];
                const libItems = currentDemoItems();
                const matched = libItems.filter((it) => rels.includes(it.relative_path));
                const activeLib = demoLibsRef.current.find((l) => l.name === demoActiveLibRef.current);
                const dbItems = matched.map((it, idx) => ({
                    id: idx + 1,
                    operation_id: 42,
                    name: it.name,
                    is_directory: it.is_directory,
                    relative_path: it.relative_path,
                    source_abs_path: it.source_abs_path,
                    size_bytes: it.size_bytes,
                    status: 'PENDING',
                    verification_status: 'PENDING',
                }));
                demoSelectedRef.current = dbItems;
                const totalBytes = dbItems.reduce((a, b) => a + b.size_bytes, 0);
                setTimeout(() => {
                    onEventRef.current({
                        type: 'operation_prepared',
                        op: {
                            id: 42,
                            status: 'PREPARED',
                            source: activeLib?.source ?? '/mnt/media/movies',
                            destination: activeLib
                                ? `${activeLib.remote}:${activeLib.remote_path}`
                                : 'gdrive:Media/Movies',
                            total_items: dbItems.length,
                            total_files: matched.reduce((a, b) => a + b.file_count, 0),
                            total_bytes: totalBytes,
                            dry_run: true,
                        },
                        db_items: dbItems,
                    });
                }, 220);
                return;
            }
            if (cmd === 'start') {
                stopDemoTimer();
                const items = demoSelectedRef.current;
                const totalBytes = items.reduce((a, b) => a + b.size_bytes, 0);
                let itemIdx = 0;
                let completedBytes = 0;
                let fileBytes = 0;
                let phase = 'copy';
                const emitStart = (it) => {
                    onEventRef.current({
                        type: 'transfer_event',
                        event_type: 'ITEM_STARTED',
                        item: it,
                        message: `[START] Uploading ${it.name}`,
                        total_bytes: totalBytes,
                        completed_bytes: completedBytes,
                    });
                };
                if (items.length === 0)
                    return;
                emitStart(items[0]);
                demoTimerRef.current = setInterval(() => {
                    const current = items[itemIdx];
                    if (!current) {
                        stopDemoTimer();
                        return;
                    }
                    if (phase === 'copy') {
                        const step = Math.max(current.size_bytes / 12, 512 * 1024 * 1024);
                        fileBytes = Math.min(current.size_bytes, fileBytes + step);
                        const speed = (68 + Math.random() * 24) * 1024 * 1024;
                        const remaining = Math.max(0, current.size_bytes - fileBytes);
                        const eta = Math.round(remaining / speed);
                        onEventRef.current({
                            type: 'transfer_event',
                            event_type: 'ITEM_PROGRESS',
                            item: current,
                            stats: {
                                bytes: fileBytes,
                                totalBytes: current.size_bytes,
                                speed,
                                eta,
                                transferring: [{ name: current.name, bytes: fileBytes, size: current.size_bytes, speed, eta }],
                            },
                            total_bytes: totalBytes,
                            completed_bytes: completedBytes,
                        });
                        if (fileBytes >= current.size_bytes) {
                            phase = 'verify';
                            onEventRef.current({
                                type: 'transfer_event',
                                event_type: 'ITEM_TRANSFERRED',
                                item: current,
                                message: `[UPLOADED] ${current.name} — checking MD5 & size…`,
                            });
                        }
                    }
                    else {
                        completedBytes += current.size_bytes;
                        onEventRef.current({
                            type: 'transfer_event',
                            event_type: 'ITEM_VERIFIED',
                            item: current,
                            message: `[VERIFIED] ${current.name} (MD5 match)`,
                        });
                        itemIdx++;
                        fileBytes = 0;
                        phase = 'copy';
                        if (itemIdx >= items.length) {
                            stopDemoTimer();
                            setTimeout(() => {
                                onEventRef.current({
                                    type: 'batch_done',
                                    op_id: 42,
                                    verified_items: items.map((it) => ({ ...it, status: 'VERIFIED' })),
                                });
                            }, 400);
                        }
                        else {
                            emitStart(items[itemIdx]);
                        }
                    }
                }, 180);
                return;
            }
            if (cmd === 'detach') {
                stopDemoTimer();
                setTimeout(() => {
                    onEventRef.current({ type: 'detached', op_id: 42, pid: 29481 });
                }, 120);
                return;
            }
            if (cmd === 'delete') {
                const token = String(payload.token || '').trim();
                if (token !== 'DELETE') {
                    onEventRef.current({
                        type: 'delete_result',
                        error: "You must type exact uppercase 'DELETE' to confirm.",
                    });
                    return;
                }
                const freed = demoSelectedRef.current.reduce((a, b) => a + b.size_bytes, 0);
                onEventRef.current({
                    type: 'delete_result',
                    deleted_count: demoSelectedRef.current.length,
                    total_bytes_freed: freed,
                    failed: [],
                });
                return;
            }
            if (cmd === 'cancel' || cmd === 'quit') {
                stopDemoTimer();
            }
            return;
        }
        if (procRef.current && procRef.current.stdin.writable) {
            procRef.current.stdin.write(JSON.stringify(payload) + '\n');
        }
    }, [cfg.demo, stopDemoTimer]);
    return { send };
}
