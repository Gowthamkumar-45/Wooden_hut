import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SITE_CONTENT } from '../../constants/content';
import { displayName } from '../Marutham/catalog';
import ReviewStars, { formatReviewDate, averageRating } from './ReviewStars';
import './Reviews.css';

// Reviews shown at first, and added per "Show more" click.
const BATCH = 9;
// Longer reviews are cut to a few lines with a "Read more" button.
const LONG_REVIEW = 240;

const ReviewCard = ({ review }) => {
    const [expanded, setExpanded] = useState(false);
    const text = (review.review || '').trim();
    const isLong = text.length > LONG_REVIEW;
    const date = formatReviewDate(review.created_at);
    const product = review.product_name ? displayName(review.product_name) : '';

    return (
        <article className="rv-card">
            <ReviewStars value={Number(review.rating) || 0} className="rv-stars" />
            {review.subject && <h3 className="rv-card-subject">{review.subject}</h3>}
            <p className={`rv-card-text${isLong && !expanded ? ' is-clamped' : ''}`}>{text}</p>
            {isLong && (
                <button
                    type="button"
                    className="rv-card-more"
                    aria-expanded={expanded}
                    onClick={() => setExpanded((open) => !open)}
                >
                    {expanded ? 'Show less' : 'Read more'}
                </button>
            )}
            <footer className="rv-card-author">
                <span className="rv-avatar" aria-hidden="true">
                    {(review.name || '?').trim().charAt(0).toUpperCase()}
                </span>
                <div className="rv-author-info">
                    <strong>{review.name}</strong>
                    <span className="rv-author-meta">
                        {product && (review.product_slug
                            ? <Link to={`/product/${review.product_slug}`}>{product}</Link>
                            : <span>{product}</span>)}
                        {product && date && <span aria-hidden="true">·</span>}
                        {date && <time dateTime={review.created_at}>{date}</time>}
                    </span>
                </div>
            </footer>
        </article>
    );
};

const RatingSummary = ({ reviews }) => {
    const average = averageRating(reviews);
    const total = reviews.length;
    const rows = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: reviews.filter((r) => Math.round(Number(r.rating) || 0) === star).length,
    }));

    return (
        <div className="rv-summary" role="group" aria-label="Rating summary">
            <div className="rv-summary-score">
                <strong>{average.toFixed(1)}</strong>
                <ReviewStars value={average} className="rv-stars rv-stars--lg" />
                <span>Based on {total} {total === 1 ? 'review' : 'reviews'}</span>
            </div>
            <ul className="rv-summary-bars">
                {rows.map(({ star, count }) => (
                    <li key={star} aria-label={`${star} star: ${count} ${count === 1 ? 'review' : 'reviews'}`}>
                        <span className="rv-bar-label" aria-hidden="true">{star} ★</span>
                        <span className="rv-bar" aria-hidden="true">
                            <span style={{ width: `${(count / total) * 100}%` }} />
                        </span>
                        <span className="rv-bar-count" aria-hidden="true">{count}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

const Reviews = () => {
    const [reviews, setReviews] = useState([]);
    const [status, setStatus] = useState('loading'); // loading | ready | error
    const [shown, setShown] = useState(BATCH);
    const [query, setQuery] = useState('');
    const navigate = useNavigate();
    const years = SITE_CONTENT.brand.experience.trim();

    const loadReviews = useCallback(async () => {
        setStatus('loading');
        try {
            const response = await fetch(`${SITE_CONTENT.api.base}/api/reviews/`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            setReviews(Array.isArray(data) ? data : (data.results || []));
            setStatus('ready');
        } catch (err) {
            console.error('Fetch Error:', err);
            setStatus('error');
        }
    }, []);

    useEffect(() => {
        window.scrollTo(0, 0);
        loadReviews();
    }, [loadReviews]);

    const onSearch = (e) => {
        e.preventDefault();
        const q = query.trim();
        if (q) navigate(`/search?q=${encodeURIComponent(q)}`);
    };

    const hasReviews = status === 'ready' && reviews.length > 0;

    return (
        <div className="reviews-page">
            <header className="rv-hero">
                <div className="rv-hero-inner">
                    <div className="rv-hero-info">
                        <span className="rv-eyebrow">Reviews &amp; ratings</span>
                        <h1 className="rv-hero-title">Customer <em>Testimonials</em></h1>
                        <p className="rv-hero-desc">
                            Discover what our clients have to say about their {SITE_CONTENT.brand.name} experience.
                            Real stories from real homes.
                        </p>
                        {hasReviews && <RatingSummary reviews={reviews} />}
                        <div className="rv-hero-actions">
                            <a href="#customer-reviews" className="rv-btn rv-btn--primary">Read the reviews</a>
                            <a href="#write-review" className="rv-btn rv-btn--ghost">Write a review</a>
                        </div>
                    </div>
                    <div className="rv-hero-visual">
                        <img
                            src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1600&q=80"
                            alt={`${SITE_CONTENT.brand.name} interior`}
                        />
                        <div className="rv-badge">
                            <strong>{years} Years</strong>
                            <span>of excellence</span>
                        </div>
                    </div>
                </div>
            </header>

            <section className="rv-list" id="customer-reviews" aria-labelledby="rv-list-title">
                <div className="rv-list-head">
                    <h2 id="rv-list-title" className="rv-section-title">What our customers <em>say</em></h2>
                    {hasReviews && (
                        <p className="rv-list-meta">
                            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} · Newest first
                        </p>
                    )}
                </div>

                {status === 'loading' && (
                    <div className="rv-grid" aria-busy="true" aria-label="Loading reviews">
                        {[0, 1, 2].map((n) => (
                            <div key={n} className="rv-card rv-card--skeleton" aria-hidden="true">
                                <span /><span /><span /><span />
                            </div>
                        ))}
                    </div>
                )}

                {status === 'error' && (
                    <div className="rv-state">
                        <p>We couldn't load the reviews just now. Please check your connection and try again.</p>
                        <button type="button" className="rv-btn rv-btn--ghost" onClick={loadReviews}>Try again</button>
                    </div>
                )}

                {status === 'ready' && reviews.length === 0 && (
                    <div className="rv-state">
                        <p>No reviews yet. Bought something from us? Be the first to share your experience.</p>
                        <a href="#write-review" className="rv-btn rv-btn--primary">Write a review</a>
                    </div>
                )}

                {hasReviews && (
                    <>
                        <div className="rv-grid">
                            {reviews.slice(0, shown).map((review) => (
                                <ReviewCard key={review.id} review={review} />
                            ))}
                        </div>
                        {reviews.length > shown && (
                            <div className="rv-more">
                                <p>Showing {shown} of {reviews.length} reviews</p>
                                <button
                                    type="button"
                                    className="rv-btn rv-btn--ghost"
                                    onClick={() => setShown((n) => n + BATCH)}
                                >
                                    Show more reviews
                                </button>
                            </div>
                        )}
                    </>
                )}
            </section>

            <section className="rv-cta" id="write-review" aria-labelledby="rv-cta-title">
                <div className="rv-cta-card">
                    <div className="rv-cta-text">
                        <span className="rv-eyebrow">Share your experience</span>
                        <h2 id="rv-cta-title" className="rv-section-title">Bought something <em>from us?</em></h2>
                        <p>
                            Find your piece, open its page and add your review at the bottom.
                            Our team reads every review before it appears here.
                        </p>
                    </div>
                    <div className="rv-cta-actions">
                        <form className="rv-search" role="search" onSubmit={onSearch}>
                            <label htmlFor="rv-search-input" className="rv-sr-only">Search for your product</label>
                            <Search className="rv-search-icon" size={18} aria-hidden="true" />
                            <input
                                id="rv-search-input"
                                type="search"
                                placeholder="Product name"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                            <button type="submit" className="rv-btn rv-btn--primary">Search</button>
                        </form>
                        <p className="rv-cta-alt">
                            Can't find it? <Link to="/contact#get-in-touch">Contact us</Link> and we'll help.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Reviews;
