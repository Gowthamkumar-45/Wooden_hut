import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import '../Marutham/marutham.css';
import './NotFound.css';

// Shown for any address that doesn't match a page (both storefronts), and
// by ProductDetail when a product link no longer exists. Before this, an
// unknown address showed only the footer, tucked under the fixed header.
const NotFound = ({
    code = '404',
    eyebrow = 'Page not found',
    title = <>We couldn’t find <em>that page</em></>,
    text = 'The link may be old or mistyped. Head back home to browse our collections, or get in touch and we’ll help you find what you need.'
}) => (
    <main className="not-found-page">
        <div className="mt-container not-found-inner">
            {code && <span className="not-found-code" aria-hidden="true">{code}</span>}
            <span className="mt-eyebrow">{eyebrow}</span>
            <h1 className="mt-h2">{title}</h1>
            <p className="mt-lead not-found-text">{text}</p>
            <div className="not-found-actions">
                <Link to="/" className="mt-btn mt-btn-primary">
                    Back to Home <ArrowRight size={16} />
                </Link>
                <Link to="/contact" className="mt-btn mt-btn-outline">Contact Us</Link>
            </div>
        </div>
    </main>
);

export default NotFound;
