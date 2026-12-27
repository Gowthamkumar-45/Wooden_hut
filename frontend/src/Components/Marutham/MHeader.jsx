import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Search, Menu, X, ChevronDown, Phone, ArrowRight, LayoutDashboard } from 'lucide-react';
import { SITE_CONTENT, MAIN_CATEGORIES } from '../../constants/content';
import { callBranch, openWhatsApp } from '../../utils/contactActions';
import { useCategories, ROOM_INFO, displayName, shortSubName } from './catalog';
import WhatsAppIcon from './WhatsAppIcon';
import './marutham.css';
// The header renders on every storefront page, so it also brings in
// Marutham's shape tweaks for the shared inner pages (scoped to Marutham).
import './marutham-pages.css';
import './MHeader.css';

// Both storefronts use this header, each in its own colours (marutham.css).

const PAGES = [
    { to: '/furniture-making', label: 'Our Craft' },
    { to: '/media', label: 'Gallery' },
    { to: '/reviews', label: 'Reviews' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' }
];

const MEGA_COLUMNS = Math.min(4, Math.ceil(MAIN_CATEGORIES.length / 2));

const { brand, contact } = SITE_CONTENT;
const branch = SITE_CONTENT.locations[0];

const navClass = ({ isActive }) => `mt-nav-link${isActive ? ' is-active' : ''}`;
const drawerClass = ({ isActive }) => `mt-drawer-link${isActive ? ' is-active' : ''}`;

const Brand = () => (
    <Link to="/" className="mt-brand" aria-label={`${brand.fullName} — home`}>
        <img src={SITE_CONTENT.logo.header} alt="" className="mt-brand-logo" />
        <span className="mt-brand-text">
            <span className="mt-brand-name">{brand.name}</span>
            <span className="mt-brand-sub">{brand.subName}</span>
        </span>
    </Link>
);

const MHeader = () => {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { items: categories } = useCategories();

    const [scrolled, setScrolled] = useState(false);
    const [megaOpen, setMegaOpen] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [expandedRoom, setExpandedRoom] = useState(null);
    const closeTimer = useRef(null);

    const isAdmin = !!sessionStorage.getItem('token');

    // Sub-categories are created by admins, so they come from the API; the
    // main rooms are fixed and always render immediately.
    const subsBySlug = useMemo(() => categories.reduce((acc, cat) => {
        acc[cat.slug] = cat.subcategories || [];
        return acc;
    }, {}), [categories]);

    const closeAll = useCallback(() => {
        setMegaOpen(false);
        setDrawerOpen(false);
        setSearchOpen(false);
        setExpandedRoom(null);
    }, []);

    useEffect(() => { closeAll(); }, [pathname, closeAll]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Lock page scroll behind the drawer/search, and hide the floating
    // WhatsApp/Call bubbles (which sit above everything) while they're open.
    useEffect(() => {
        const open = drawerOpen || searchOpen;
        document.body.style.overflow = open ? 'hidden' : '';
        document.body.classList.toggle('mt-overlay-open', open);
        return () => {
            document.body.style.overflow = '';
            document.body.classList.remove('mt-overlay-open');
        };
    }, [drawerOpen, searchOpen]);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') closeAll(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [closeAll]);

    useEffect(() => () => clearTimeout(closeTimer.current), []);

    // Hover opens the menu for mouse users only; touch devices fire a fake
    // hover right before the tap, which would immediately toggle it shut.
    const openMega = (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(closeTimer.current);
        setMegaOpen(true);
    };
    const closeMegaSoon = (e) => {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(closeTimer.current);
        closeTimer.current = setTimeout(() => setMegaOpen(false), 160);
    };

    // A click on any link inside a panel closes it, including a link to the
    // page that's already open (which wouldn't change the pathname).
    const closeOnLinkClick = (e) => {
        if (e.target.closest('a')) closeAll();
    };

    const exitPreview = () => {
        localStorage.removeItem('admin_preview');
        closeAll();
    };

    const searchables = useMemo(() => MAIN_CATEGORIES.flatMap(({ slug, label }) => [
        { name: label, hint: 'Collection', path: `/category/${slug}` },
        ...(subsBySlug[slug] || []).map((s) => ({ name: displayName(s.name), hint: label, path: `/category/${s.slug}` }))
    ]), [subsBySlug]);

    const q = query.trim().toLowerCase();
    const suggestions = q
        ? searchables.filter((s) => s.name.toLowerCase().includes(q) || s.hint.toLowerCase().includes(q)).slice(0, 6)
        : [];
    const popular = searchables.filter((s) => s.hint !== 'Collection').slice(0, 8);

    const goTo = (path) => {
        navigate(path);
        setQuery('');
        setSearchOpen(false);
    };

    const submitSearch = (e) => {
        e.preventDefault();
        if (q) goTo(`/search?q=${encodeURIComponent(query.trim())}`);
    };

    return (
        <>
            <header className={`mt-header${scrolled || megaOpen ? ' is-raised' : ''}`}>
                <div className="mt-container mt-header-inner">
                    <Brand />

                    <nav className="mt-nav" aria-label="Main">
                        <NavLink to="/" end className={navClass}>Home</NavLink>
                        <div className="mt-nav-mega" onPointerEnter={openMega} onPointerLeave={closeMegaSoon}>
                            <button
                                type="button"
                                className={`mt-nav-link${pathname.startsWith('/category') ? ' is-active' : ''}${megaOpen ? ' is-open' : ''}`}
                                aria-expanded={megaOpen}
                                aria-controls="mt-mega"
                                onClick={() => setMegaOpen((open) => !open)}
                            >
                                Collections <ChevronDown size={16} className="mt-chevron" />
                            </button>
                        </div>
                        {PAGES.map((p) => (
                            <NavLink key={p.to} to={p.to} className={navClass}>{p.label}</NavLink>
                        ))}
                    </nav>

                    <div className="mt-header-actions">
                        <button type="button" className="mt-header-call" onClick={callBranch}>
                            <span className="mt-header-call-icon"><Phone size={16} /></span>
                            <span className="mt-header-call-text">
                                <small>Call us</small>
                                {branch.phone}
                            </span>
                        </button>
                        <button type="button" className="mt-icon-btn" aria-label="Search products" onClick={() => setSearchOpen(true)}>
                            <Search size={19} />
                        </button>
                        {isAdmin && (
                            <Link
                                to="/admin/dashboard"
                                onClick={exitPreview}
                                className="mt-icon-btn mt-header-cta"
                                aria-label="Back to admin dashboard"
                                title="Admin dashboard"
                            >
                                <LayoutDashboard size={19} />
                            </Link>
                        )}
                        <button type="button" className="mt-icon-btn mt-menu-btn" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>
                            <Menu size={22} />
                        </button>
                    </div>
                </div>

                <div
                    id="mt-mega"
                    className={`mt-mega${megaOpen ? ' is-open' : ''}`}
                    onPointerEnter={openMega}
                    onPointerLeave={closeMegaSoon}
                    onClick={closeOnLinkClick}
                >
                    <div className="mt-container mt-mega-inner">
                        {/* two even rows: 6 rooms → 3 columns, 7–8 → 4 */}
                        <div className="mt-mega-grid" style={{ '--mt-mega-cols': MEGA_COLUMNS }}>
                            {MAIN_CATEGORIES.map(({ slug, label }) => {
                                const subs = (subsBySlug[slug] || []).slice(0, 5);
                                return (
                                    <div key={slug} className="mt-mega-col">
                                        <Link to={`/category/${slug}`} className="mt-mega-room">
                                            <img src={ROOM_INFO[slug]?.image} alt="" loading="lazy" />
                                            <span>{label}</span>
                                        </Link>
                                        {subs.length > 0 ? (
                                            <ul>
                                                {subs.map((s) => (
                                                    <li key={s.slug}><Link to={`/category/${s.slug}`}>{shortSubName(s.name, slug)}</Link></li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="mt-mega-blurb">{ROOM_INFO[slug]?.blurb}</p>
                                        )}
                                        {/* pinned to the bottom, so a row's links line up */}
                                        <Link to={`/category/${slug}`} className="mt-mega-all">
                                            View all <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-mega-promo" style={{ '--mt-promo-image': "url('/marutham/crafting.jpg')" }}>
                            <span className="mt-eyebrow">Made to order</span>
                            <p>Have a size or design in mind? We’ll build it for you in solid wood.</p>
                            <button
                                type="button"
                                className="mt-btn mt-btn-primary mt-btn-sm"
                                onClick={() => openWhatsApp("Hi, I'd like to get a custom furniture piece made.")}
                            >
                                <WhatsAppIcon size={16} /> Chat with us
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {searchOpen && (
                <div className="mt-search" role="dialog" aria-modal="true" aria-label="Search products" onClick={() => setSearchOpen(false)}>
                    <div className="mt-search-panel" onClick={(e) => e.stopPropagation()}>
                        <div className="mt-container">
                            <form className="mt-search-form" onSubmit={submitSearch}>
                                <Search size={22} />
                                <input
                                    autoFocus
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search sofas, cots, dining tables…"
                                    aria-label="Search products"
                                />
                                <button type="button" className="mt-icon-btn" aria-label="Close search" onClick={() => setSearchOpen(false)}>
                                    <X size={20} />
                                </button>
                            </form>
                            <div className="mt-search-body">
                                {q ? (
                                    suggestions.length > 0 ? (
                                        <ul className="mt-search-results">
                                            {suggestions.map((s) => (
                                                <li key={s.path}>
                                                    <button type="button" onClick={() => goTo(s.path)}>
                                                        <span>{s.name}</span>
                                                        <small>{s.hint}</small>
                                                        <ArrowRight size={16} />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-search-empty">Press Enter to search all products for “{query.trim()}”.</p>
                                    )
                                ) : popular.length > 0 && (
                                    <>
                                        <span className="mt-search-label">Popular</span>
                                        <div className="mt-search-chips">
                                            {popular.map((s) => (
                                                <button type="button" key={s.path} onClick={() => goTo(s.path)}>{s.name}</button>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className={`mt-drawer-backdrop${drawerOpen ? ' is-open' : ''}`} onClick={() => setDrawerOpen(false)} />
            <aside className={`mt-drawer${drawerOpen ? ' is-open' : ''}`} aria-label="Menu" inert={!drawerOpen}>
                <div className="mt-drawer-head">
                    <Brand />
                    <button type="button" className="mt-icon-btn" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
                        <X size={22} />
                    </button>
                </div>

                <nav className="mt-drawer-nav" onClick={closeOnLinkClick}>
                    <NavLink to="/" end className={drawerClass}>Home</NavLink>

                    <div className="mt-drawer-group">
                        <span className="mt-drawer-label">Collections</span>
                        {MAIN_CATEGORIES.map(({ slug, label }) => {
                            const subs = subsBySlug[slug] || [];
                            const open = expandedRoom === slug;
                            return (
                                <div key={slug} className={`mt-drawer-room${open ? ' is-open' : ''}`}>
                                    <div className="mt-drawer-room-row">
                                        <NavLink to={`/category/${slug}`} className={drawerClass}>{label}</NavLink>
                                        {subs.length > 0 && (
                                            <button
                                                type="button"
                                                className="mt-drawer-toggle"
                                                aria-label={`Show ${label} types`}
                                                aria-expanded={open}
                                                onClick={() => setExpandedRoom(open ? null : slug)}
                                            >
                                                <ChevronDown size={18} />
                                            </button>
                                        )}
                                    </div>
                                    {open && (
                                        <ul>
                                            {subs.map((s) => (
                                                <li key={s.slug}><Link to={`/category/${s.slug}`}>{shortSubName(s.name, slug)}</Link></li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-drawer-group">
                        {PAGES.map((p) => (
                            <NavLink key={p.to} to={p.to} className={drawerClass}>{p.label}</NavLink>
                        ))}
                        {isAdmin && (
                            <Link to="/admin/dashboard" onClick={exitPreview} className="mt-drawer-link">Dashboard</Link>
                        )}
                    </div>
                </nav>

                <div className="mt-drawer-foot">
                    <button type="button" className="mt-btn mt-btn-navy mt-btn-block" onClick={callBranch}>
                        <Phone size={17} /> Call {branch.phone}
                    </button>
                    <button type="button" className="mt-btn mt-btn-primary mt-btn-block" onClick={() => openWhatsApp()}>
                        <WhatsAppIcon size={17} /> WhatsApp us
                    </button>
                    <p>{branch.branchName}<br />{contact.workingHours}</p>
                </div>
            </aside>
        </>
    );
};

export default MHeader;
