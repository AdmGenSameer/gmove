#!/usr/bin/env node
import { jsx as _jsx } from "react/jsx-runtime";
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from 'ink';
import { App } from './App.js';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultBin = path.resolve(__dirname, '..', '..', 'gmove');
const rawArgs = process.argv.slice(2);
let demo = false;
let binPath = defaultBin;
const passthroughArgs = [];
for (let i = 0; i < rawArgs.length; i++) {
    const a = rawArgs[i];
    if (a === '--demo') {
        demo = true;
    }
    else if (a === '--bin' && rawArgs[i + 1]) {
        binPath = path.resolve(rawArgs[++i]);
    }
    else {
        passthroughArgs.push(a);
    }
}
// Clear alternate screen buffer cleanly when supported
if (process.stdout.isTTY) {
    process.stdout.write('\x1b[?1049h\x1b[H');
}
const instance = render(_jsx(App, { config: { demo, binPath, passthroughArgs } }), { exitOnCtrlC: false });
instance.waitUntilExit().finally(() => {
    if (process.stdout.isTTY) {
        process.stdout.write('\x1b[?1049l');
    }
});
