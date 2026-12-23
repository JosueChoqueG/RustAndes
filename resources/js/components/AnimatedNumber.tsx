import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
    value: number;
    duration?: number;
    trigger?: number;
    className?: string;
}

export default function AnimatedNumber({ value, duration = 500, trigger = 0, className = '' }: AnimatedNumberProps) {
    const [display, setDisplay] = useState(0);
    const prevValueRef = useRef(0);
    const frameRef = useRef<number | null>(null);

    useEffect(() => {
        const start = performance.now();
        const from = trigger > 0 ? 0 : prevValueRef.current;

        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - (1 - progress) ** 3;
            const current = Math.round(from + (value - from) * eased);
            setDisplay(current);
            if (progress < 1) {
                frameRef.current = requestAnimationFrame(tick);
            } else {
                prevValueRef.current = value;
            }
        };

        frameRef.current = requestAnimationFrame(tick);
        return () => {
            if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
        };
    }, [value, duration, trigger]);

    return <span className={className}>{display.toLocaleString('es-PE')}</span>;
}
