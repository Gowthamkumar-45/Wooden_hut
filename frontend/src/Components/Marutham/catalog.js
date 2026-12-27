import { useEffect, useState } from 'react';
import { SITE_CONTENT } from '../../constants/content';

// Same cache keys as the shared Home page, so the catalogue shows instantly
// on repeat visits and both storefronts keep one cache.
const readCache = (key) => {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
};

const useCachedList = (path, cacheKey) => {
    const [state, setState] = useState(() => {
        const cached = readCache(cacheKey);
        return Array.isArray(cached)
            ? { items: cached, loading: false }
            : { items: [], loading: true };
    });

    useEffect(() => {
        let cancelled = false;
        fetch(`${SITE_CONTENT.api.base}${path}`)
            .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
            .then((data) => {
                // DRF pagination wraps results in { count, next, previous, results }
                const list = Array.isArray(data) ? data : (data.results || []);
                if (cancelled) return;
                setState({ items: list, loading: false });
                localStorage.setItem(cacheKey, JSON.stringify(list));
            })
            .catch(() => {
                // Keep whatever the cache had.
                if (!cancelled) setState((s) => ({ ...s, loading: false }));
            });
        return () => { cancelled = true; };
    }, [path, cacheKey]);

    return state;
};

export const useCategories = () => useCachedList('/api/categories/', 'wh_categories');
export const useProducts = () => useCachedList('/api/products/', 'wh_products');

export const imageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const base = SITE_CONTENT.api.base.replace(/\/$/, '');
    return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

// Sub-category names are typed freely in the admin panel ("king size cot",
// "L CORNER SOFA", "Tv Unit"), so Marutham shows them in consistent Title
// Case. Only the display changes; the stored names are untouched.
const UPPERCASE_WORDS = new Set(['tv', 'led', 'l']);
export const displayName = (name = '') => name
    .trim()
    .split(/\s+/)
    .map((word) => {
        const lower = word.toLowerCase();
        if (UPPERCASE_WORDS.has(lower)) return lower.toUpperCase();
        return lower.replace(/[a-z]/, (ch) => ch.toUpperCase());
    })
    .join(' ');

// Kalyanam Seervarisai's sub-categories carry a "Seervarisai" prefix so
// their slugs don't clash with Bedroom/Living ones; under that room's own
// heading the prefix is redundant, so menus show just "Cot", "Bureau"…
export const shortSubName = (name, roomSlug) => {
    const full = displayName(name);
    const prefix = ROOM_INFO[roomSlug]?.menuPrefix;
    if (prefix && full.toLowerCase().startsWith(`${prefix.toLowerCase()} `)) {
        return full.slice(prefix.length + 1);
    }
    return full;
};

// Room photos and one-line blurbs for the fixed main categories.
export const ROOM_INFO = {
    living: {
        image: '/marutham/living.jpg',
        blurb: 'Sofa sets, TV units, swings and more'
    },
    dining: {
        image: '/marutham/dining.jpg',
        blurb: 'Dining tables, chairs and crockery units'
    },
    bedroom: {
        image: '/marutham/bedroom.jpg',
        blurb: 'Cots, wardrobes and dressing tables'
    },
    office: {
        image: '/marutham/office.jpg',
        blurb: 'Desks, cabinets and workspace furniture'
    },
    'doors-and-windows': {
        image: 'https://images.unsplash.com/photo-1725261707741-b39e3476f516?w=800&q=80&fit=crop',
        blurb: 'Main doors, frames and windows in solid teak'
    },
    'photo-frames': {
        image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&q=80&fit=crop',
        blurb: 'Handcrafted frames for your memories'
    },
    'kalyanam-seervarisai': {
        image: '/marutham/seervarisai.jpg',
        blurb: 'Wedding furniture sets — cots, bureaus, dressing tables and more',
        menuPrefix: 'Seervarisai'
    }
};
