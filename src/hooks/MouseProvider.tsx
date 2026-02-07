import React, { createContext, useContext, useEffect, useRef, useCallback, type ReactNode } from 'react';
import { useStdin } from 'ink';
import process from 'process';

type MouseEvent = {
    x: number;
    y: number;
    button: number;
    action: "mouseDown" | "mouseUp" | "mouseMove";
};

type MouseHandler = (event: MouseEvent) => void;

const MouseContext = createContext<{
    subscribe: (handler: MouseHandler) => () => void;
} | null>(null);

export const MouseProvider = ({ children }: { children: ReactNode }) => {
    const { setRawMode, internal_eventEmitter } = useStdin();
    const handlersRef = useRef<Set<MouseHandler>>(new Set());

    const subscribe = useCallback((handler: MouseHandler) => {
        handlersRef.current.add(handler);
        return () => { handlersRef.current.delete(handler); };
    }, []);

    useEffect(() => {
        process.stdout.write('\x1b[?1000h');
        process.stdout.write('\x1b[?1003h');
        process.stdout.write('\x1b[?1015h');
        process.stdout.write('\x1b[?1006h');

        setRawMode(true);

        return () => {
            process.stdout.write('\x1b[?1000l');
            process.stdout.write('\x1b[?1003l');
            process.stdout.write('\x1b[?1015l');
            process.stdout.write('\x1b[?1006l');
            setRawMode(false);
        };
    }, [setRawMode]);

    useEffect(() => {
        const handleData = (data: string) => {
            const match = data.match(/\x1b\[<(\d+);(\d+);(\d+)([Mm])/);
            if (!match) return;

            const rawButton = parseInt(match[1]);
            const x = parseInt(match[2]) - 1;
            const y = parseInt(match[3]) - 1;
            const isRelease = match[4] === 'm';

            let action: MouseEvent["action"];
            let button: number;

            if (isRelease) {
                action = 'mouseUp';
                button = rawButton;
            } else if (rawButton & 32) {
                action = 'mouseMove';
                button = rawButton & ~32;
            } else {
                action = 'mouseDown';
                button = rawButton;
            }

            for (const handler of handlersRef.current) {
                handler({ x, y, button, action });
            }
        };

        internal_eventEmitter?.on('input', handleData);
        return () => { internal_eventEmitter?.removeListener('input', handleData); };
    }, [internal_eventEmitter]);

    return (
        <MouseContext.Provider value={{ subscribe }}>
            {children}
        </MouseContext.Provider>
    );
};

export const useMouseInput = (handler: MouseHandler) => {
    const ctx = useContext(MouseContext);
    if (!ctx) throw new Error('useMouseInput must be used within a <MouseProvider>');

    const handlerRef = useRef(handler);
    handlerRef.current = handler;

    useEffect(() => {
        const stableHandler: MouseHandler = (e) => handlerRef.current(e);
        return ctx.subscribe(stableHandler);
    }, [ctx]);
};