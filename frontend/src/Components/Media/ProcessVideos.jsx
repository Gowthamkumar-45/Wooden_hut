import React, { useEffect, useState } from 'react';
import { SITE_CONTENT } from '../../constants/content';
import './ProcessVideos.css';

// "Our Making Process Videos" — the furniture-making videos added from
// Admin → Gallery → Furniture Making Videos. Shown on the Gallery page.
const ProcessVideos = () => {
    const [publishedVideos, setPublishedVideos] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await fetch(`${SITE_CONTENT.api.base}/api/making-videos/`);
                if (res.ok) {
                    const data = await res.json();
                    setPublishedVideos(data);
                }
            } catch (err) {
                console.error("Failed to load making videos:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchVideos();
    }, []);

    return (
        <section className="process-section">
            <div className="process-header">
                <span className="process-label">Craftsmanship in Motion</span>
                <h2 className="process-videos-title">Our Making <em>Process Videos</em></h2>
            </div>
            <div className="process-grid">
                {loading ? (
                    <div className="process-loading">Exploring our workshop...</div>
                ) : publishedVideos.length > 0 ? (
                    publishedVideos.map(p => (
                        <div key={p.id} className="process-card" onClick={() => {
                            if (p.youtube_url) {
                                window.open(p.youtube_url, '_blank');
                            } else if (p.video_file) {
                                window.open(p.video_file, '_blank');
                            }
                        }}>
                            <div className="video-wrap">
                                <img src={p.thumbnail || "https://images.unsplash.com/photo-1679797850019-3d0d8659a695?w=800&q=80&fit=crop"} alt={p.title} />
                                <div className="process-video-overlay">
                                    {p.youtube_url ? (
                                        <span className="watch-yt">Watch on <strong>YouTube</strong></span>
                                    ) : (
                                        <span className="watch-yt">Play <strong>Video</strong></span>
                                    )}
                                </div>
                                <span className="duration-tag">{p.youtube_url ? 'YouTube' : 'Original Piece'}</span>
                            </div>
                            <div className="process-info">
                                <h3 className="process-video-title">{p.title}</h3>
                                <p className="process-video-desc">{p.description || `Experience our traditional ${p.title.toLowerCase()} process in high definition detail.`}</p>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="process-empty">No videos shared yet. Check back soon!</div>
                )}
            </div>
        </section>
    );
};

export default ProcessVideos;
