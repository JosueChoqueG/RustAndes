import { useEffect } from 'react';

export function useSpotlight() {
    useEffect(() => {
        const handleMove = (event: MouseEvent) => {
            const target = event.target as HTMLElement | null;
            const card = target?.closest<HTMLElement>('.glass');
            if (!card) return;
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
        };

        document.addEventListener('mousemove', handleMove, { passive: true });
        return () => document.removeEventListener('mousemove', handleMove);
    }, []);
}
