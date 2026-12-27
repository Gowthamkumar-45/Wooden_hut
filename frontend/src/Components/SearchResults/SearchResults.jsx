import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { SITE_CONTENT } from '../../constants/content';
import ProductTileGrid from '../ProductTile/ProductTile';
import './SearchResults.css';

const SearchResults = () => {
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Get search query from URL params
  const query = new URLSearchParams(location.search).get('q') || '';

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchSearchResults = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${SITE_CONTENT.api.base}/api/products/?search=${encodeURIComponent(query)}`);
        if (response.ok) {
          const data = await response.json();
          const items = Array.isArray(data) ? data : (data.results || []);
          setProducts(items);
        }
      } catch (err) {
        console.error("Search Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (query) {
      fetchSearchResults();
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [query]);

  return (
    <div className="search-results-page">
      <section className="search-header">
        <div className="search-header-content">
          <Link to="/" className="back-link">
            <ArrowLeftOutlined /> Back to Home
          </Link>
          <h1 className="search-title">
            {query ? <>Results for <em>"{query}"</em></> : 'Search'}
          </h1>
          {query && !loading && (
            <p className="search-meta">
              {products.length} {products.length === 1 ? 'design' : 'designs'} found
            </p>
          )}
        </div>
      </section>

      <section className="search-content">
        {loading ? (
          <div className="search-loader">
            <div className="premium-loader"></div>
            <p>Searching our collections…</p>
          </div>
        ) : (
          products.length > 0 ? (
            <ProductTileGrid key={query} products={products} />
          ) : (
            <div className="no-results-found">
              <div className="no-data-icon">🔍</div>
              <h3>{query ? <>No designs matching "{query}"</> : 'Search our collections'}</h3>
              <p>{query
                ? "Try a different word — for example sofa, cot, dining or door."
                : "Search for a design by name — for example sofa, cot, dining or door."}</p>
              <div className="no-results-actions">
                <Link to="/" className="search-action-btn">Back to home</Link>
              </div>
            </div>
          )
        )}
      </section>
    </div>
  );
};

export default SearchResults;
