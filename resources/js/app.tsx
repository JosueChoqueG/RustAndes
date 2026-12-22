import '../css/app.css';
import { createInertiaApp, router } from '@inertiajs/react';

if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('andes_theme');
    document.documentElement.setAttribute('data-theme', saved || 'andes');
}

void createInertiaApp({
    serverHead: true,
    progress: {
        color: 'var(--theme-accent, #F53003)',
    },
});

if (import.meta.env.DEV && typeof document !== 'undefined') {
    document.addEventListener('laravel:restarted', (event) => {
        event.preventDefault();
        router.reload();
    });
}
