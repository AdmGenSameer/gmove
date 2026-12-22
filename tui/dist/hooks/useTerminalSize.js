import { useEffect, useState } from 'react';
import { useStdout } from 'ink';
export function useTerminalSize() {
    const { stdout } = useStdout();
    const readSize = () => ({
        width: Math.max(40, stdout.columns || 80),
        height: Math.max(12, stdout.rows || 24),
    });
    const [size, setSize] = useState(readSize);
    useEffect(() => {
        let timer = null;
        const handleResize = () => {
            if (timer)
                clearTimeout(timer);
            // Clear stale wide/tall border artifacts cleanly on resize
            if (stdout.isTTY) {
                stdout.write('\x1b[2J\x1b[H');
            }
            setSize(readSize());
            timer = setTimeout(() => {
                setSize(readSize());
            }, 40);
        };
        stdout.on('resize', handleResize);
        return () => {
            if (timer)
                clearTimeout(timer);
            stdout.off('resize', handleResize);
        };
    }, [stdout]);
    return size;
}
