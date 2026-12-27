import React from 'react';
import './ReviewStars.css';

// Five stars filled up to the rating, to the nearest half star (an average
// of 4.5 shows four and a half). Shared by the Reviews page and the reviews
// on each product page.
const ReviewStars = ({ value, className = '' }) => {
    const rating = Number(value) || 0;
    const halves = Math.round(rating * 2) / 2;
    const starClass = (n) => {
        if (n <= halves) return 'on';
        if (n - 0.5 === halves) return 'half';
        return '';
    };
    return (
        <span
            className={`review-stars ${className}`.trim()}
            role="img"
            aria-label={`Rated ${rating.toFixed(1).replace(/\.0$/, '')} out of 5`}
        >
            {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={starClass(n)} aria-hidden="true">★</span>
            ))}
        </span>
    );
};

// "28 Sep 2026", or '' for a missing or broken date.
export const formatReviewDate = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
        ? ''
        : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const averageRating = (reviews) => (reviews.length
    ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length
    : 0);

export default ReviewStars;
