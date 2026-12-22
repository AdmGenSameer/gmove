export function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0)
        return '0 B';
    const unit = 1024;
    if (bytes < unit)
        return `${bytes} B`;
    const units = ['KB', 'MB', 'GB', 'TB', 'PB'];
    let value = bytes;
    let exp = -1;
    while (value >= unit && exp < units.length - 1) {
        value /= unit;
        exp++;
    }
    return `${value.toFixed(1)} ${units[exp]}`;
}
export function formatSpeed(bytesPerSec) {
    if (!Number.isFinite(bytesPerSec) || bytesPerSec <= 0)
        return '0 B/s';
    const mib = 1024 * 1024;
    const kib = 1024;
    if (bytesPerSec >= mib)
        return `${(bytesPerSec / mib).toFixed(1)} MiB/s`;
    if (bytesPerSec >= kib)
        return `${(bytesPerSec / kib).toFixed(1)} KiB/s`;
    return `${Math.round(bytesPerSec)} B/s`;
}
export function formatETA(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0)
        return '--';
    if (seconds === 0)
        return '0s';
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    if (h > 0)
        return `${h}h ${m}m`;
    if (m > 0)
        return `${m}m ${s}s`;
    return `${s}s`;
}
export function truncate(text, maxLen) {
    if (maxLen <= 3)
        return text.slice(0, Math.max(0, maxLen));
    if (text.length <= maxLen)
        return text;
    return `${text.slice(0, maxLen - 1)}…`;
}
export function padRight(text, width) {
    const cut = truncate(text, width);
    return cut.length < width ? cut + ' '.repeat(width - cut.length) : cut;
}
export function padLeft(text, width) {
    const cut = truncate(text, width);
    return cut.length < width ? ' '.repeat(width - cut.length) + cut : cut;
}
export function nowTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
}
export function classifyLogTone(message) {
    if (message.includes('[VERIFIED]') || message.includes('[SUCCESS]'))
        return 'emerald';
    if (message.includes('[FAILED]') || message.includes('[ERROR]'))
        return 'coral';
    if (message.includes('[VERIFY]') || message.includes('[UPLOADED]') || message.includes('[WARN]')) {
        return 'amber';
    }
    if (message.includes('[START') ||
        message.includes('[TRANSFER]') ||
        message.includes('[BATCH]') ||
        message.includes('[PLAN]')) {
        return 'teal';
    }
    if (message.includes('[rclone]'))
        return 'muted';
    return 'neutral';
}
