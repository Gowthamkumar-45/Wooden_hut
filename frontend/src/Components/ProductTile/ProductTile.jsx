import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TreeDeciduous } from 'lucide-react';
import { SITE_CONTENT } from '../../constants/content';
import { logContact } from '../../utils/contactActions';
import WhatsAppEnquiryButton from '../WhatsAppEnquiryButton/WhatsAppEnquiryButton';
import WhatsAppIcon from '../Marutham/WhatsAppIcon';
import { displayName } from '../Marutham/catalog';
import './ProductTile.css';

const getImageUrl = (path) => {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  const base = SITE_CONTENT.api.base.replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};

// One product card, in the same style as the home page's "Our Collections"
// cards: photo with a chip, name, material, a short description, then
// "View details" and a WhatsApp button. The photo and the name both open
// the product page. The WhatsApp button sends the same product enquiry as
// before (WhatsAppEnquiryButton), so contact logging is unchanged.
export const ProductTile = ({ product }) => {
  const [broken, setBroken] = useState(false);
  const src = getImageUrl(product.main_image);
  const href = `/product/${product.slug}`;
  const name = displayName(product.name);
  const chip = product.in_stock
    ? displayName(product.sub_category_name || product.category_name || '') || 'Teakwood'
    : 'Out of stock';

  return (
    <article className="pt-card">
      <Link to={href} className="pt-media" tabIndex={-1} aria-hidden="true">
        {src && !broken ? (
          <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <span className="pt-placeholder">
            <TreeDeciduous size={32} strokeWidth={1.5} />
            <small>Photo coming soon</small>
          </span>
        )}
        <span className={`pt-chip${product.in_stock ? '' : ' pt-chip--out'}`}>{chip}</span>
      </Link>
      <div className="pt-body">
        {product.material && <p className="pt-meta">{product.material}</p>}
        <h3 className="pt-name"><Link to={href}>{name}</Link></h3>
        {product.description && <p className="pt-desc">{product.description}</p>}
        <div className="pt-actions">
          <Link to={href} className="pt-link">View details <ArrowRight size={15} /></Link>
          <WhatsAppEnquiryButton
            productName={product.name}
            className="pt-wa"
            onContact={logContact}
            ariaLabel={`Ask about ${name} on WhatsApp`}
            title="Ask on WhatsApp"
          >
            <WhatsAppIcon size={18} />
          </WhatsAppEnquiryButton>
        </div>
      </div>
    </article>
  );
};

// A grid of product cards that shows `batch` at a time with a
// "Show more" button, so long categories don't become an endless page.
// Give it a `key` that changes with the listing (category, search) so it
// starts from the first batch again.
const ProductTileGrid = ({ products, batch = 12, className = '' }) => {
  const [limit, setLimit] = useState(batch);
  const shown = products.slice(0, limit);
  const remaining = products.length - shown.length;

  return (
    <div className={`pt-wrap ${className}`.trim()}>
      <div className="pt-grid">
        {shown.map((product) => (
          <ProductTile key={product.id} product={product} />
        ))}
      </div>
      {products.length > batch && (
        <div className="pt-more">
          <p className="pt-more-count">Showing {shown.length} of {products.length} designs</p>
          {remaining > 0 && (
            <button type="button" className="pt-more-btn" onClick={() => setLimit((n) => n + batch)}>
              Show {Math.min(batch, remaining)} more
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductTileGrid;
