import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TreeDeciduous } from 'lucide-react';
import { SITE_CONTENT } from '../../constants/content';
import { openWhatsApp } from '../../utils/contactActions';
import WhatsAppIcon from '../Marutham/WhatsAppIcon';
import { displayName } from '../Marutham/catalog';
import './CollectionCards.css';

const getImageUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    const base = SITE_CONTENT.api.base.endsWith('/') ? SITE_CONTENT.api.base.slice(0, -1) : SITE_CONTENT.api.base;
    const imgPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${imgPath}`;
};

const CollectionCard = ({ card, formatName }) => {
    const [broken, setBroken] = useState(false);
    const src = getImageUrl(card.image);
    const href = `/category/${card.slug}`;
    const name = formatName(card.name);
    const chip = card.parentName ? formatName(card.parentName) : 'Collection';

    return (
        <article className="cc-card">
            <Link to={href} className="cc-media" tabIndex={-1} aria-hidden="true">
                {src && !broken ? (
                    <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
                ) : (
                    <span className="cc-placeholder">
                        <TreeDeciduous size={34} strokeWidth={1.5} />
                        <small>Photo coming soon</small>
                    </span>
                )}
                <span className="cc-chip">{chip}</span>
            </Link>
            <div className="cc-body">
                <h3><Link to={href}>{name}</Link></h3>
                <p>{card.count} {card.count === 1 ? 'design' : 'designs'} · Made to order</p>
                <div className="cc-actions">
                    <Link to={href} className="cc-link">View collection <ArrowRight size={15} /></Link>
                    <button
                        type="button"
                        className="cc-wa"
                        aria-label={`Ask about ${name} on WhatsApp`}
                        title="Ask on WhatsApp"
                        onClick={() => openWhatsApp(`Hi, I'm interested in your ${name} collection. Could you share the designs and prices?`, name)}
                    >
                        <WhatsAppIcon size={18} />
                    </button>
                </div>
            </div>
        </article>
    );
};

// The "Our Collections" cards on both storefronts' home pages.
//
// One card per sub-category (or per category, for the ones with none),
// pictured with one of its products and linking to that collection's
// page. Empty collections are skipped.
//
// Colours and fonts come from the shared --mt-* variables (marutham.css),
// so the same cards show in Sri Sabari's or Marutham's colours. Names are
// tidied for display ("L CORNER SOFA" → "L Corner Sofa", "bedroom" →
// "Bedroom"); a storefront can pass its own formatName instead.
const CollectionCards = ({ categories, products, loading, formatName = displayName }) => {
    const cards = useMemo(() => {
        const list = [];
        categories.forEach((cat) => {
            if (cat.subcategories && cat.subcategories.length > 0) {
                cat.subcategories.forEach((sub) => {
                    const items = products.filter(
                        (p) => p.sub_category_name === sub.name && p.category_name === cat.name
                    );
                    if (!items.length) return;
                    list.push({
                        key: `sub-${sub.id}`,
                        slug: sub.slug,
                        name: sub.name,
                        parentName: cat.name,
                        image: items[0].main_image,
                        count: items.length,
                    });
                });
            } else {
                const items = products.filter((p) => p.category_name === cat.name);
                if (!items.length) return;
                list.push({
                    key: `cat-${cat.id}`,
                    slug: cat.slug,
                    name: cat.name,
                    parentName: null,
                    image: items[0].main_image,
                    count: items.length,
                });
            }
        });
        return list;
    }, [categories, products]);

    if (loading) {
        return <div className="collection-cards cc-loading">Loading our collections…</div>;
    }

    return (
        <div className="collection-cards">
            <div className="cc-grid">
                {cards.map((card) => (
                    <CollectionCard key={card.key} card={card} formatName={formatName} />
                ))}
            </div>
        </div>
    );
};

export default CollectionCards;
