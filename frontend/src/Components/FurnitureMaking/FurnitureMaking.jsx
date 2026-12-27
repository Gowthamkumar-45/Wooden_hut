import React, { useEffect, useState, useRef } from 'react';
import './FurnitureMaking.css';
import { FURNITURE_MAKING_CONTENT } from '../../constants/content';

const FurnitureMaking = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const timelineRef = useRef(null);

    const slides = FURNITURE_MAKING_CONTENT.heroSlides;
    const makingSteps = FURNITURE_MAKING_CONTENT.makingSteps;

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 3000);
        return () => clearInterval(timer);
    }, [slides.length]);

    useEffect(() => {
        window.scrollTo(0, 0);

        // Each step fades in once, as soon as it starts to scroll into view.
        const stepRows = timelineRef.current
            ? timelineRef.current.querySelectorAll('.step-row')
            : [];
        if (!('IntersectionObserver' in window)) {
            stepRows.forEach(el => el.classList.add('visible'));
            return undefined;
        }
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

        stepRows.forEach(el => observer.observe(el));
        return () => observer.disconnect();
    }, []);

    return (
        <div className="furniture-making-page">
            {/* FULL WIDTH SLIDER HERO */}
            <section className="making-slider-hero">
                {slides.map((slide, idx) => (
                    <div 
                        key={idx} 
                        className={`slide-item ${idx === currentSlide ? 'active' : ''}`}
                        style={{ backgroundImage: `url(${slide.image})` }}
                    >
                        <div className="slide-overlay">
                            <div className="slide-content">
                                <span className="slide-badge">{slide.badge}</span>
                                <h2 className="slide-label">{slide.label}</h2>
                                <h1 className="slide-title">{slide.title}</h1>
                            </div>
                        </div>
                    </div>
                ))}
                <div className="slider-dots">
                    {slides.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            className={`dot ${idx === currentSlide ? 'active' : ''}`}
                            aria-label={`Show slide ${idx + 1} of ${slides.length}`}
                            aria-current={idx === currentSlide ? 'true' : undefined}
                            onClick={() => setCurrentSlide(idx)}
                        ></button>
                    ))}
                </div>
            </section>

            {/* TREE STRUCTURE STEPS SECTION */}
            <section className="making-steps-section" ref={timelineRef}>
                <div className="steps-header">
                    <span className="process-label1">The Journey</span>
                    <h2 className="process-main-title">Steps of <em>Furniture Making</em></h2>
                </div>

                <div className="tree-container">
                    <div className="tree-line"></div>
                    {makingSteps.map((step, idx) => (
                        <div key={step.id} className={`step-row ${idx % 2 === 0 ? 'left' : 'right'}`}>
                            <div className="step-header-info">
                                <span className="step-number">{step.id}</span>
                                <h3 className="step-main-title">{step.title}</h3>
                            </div>
                            <div className="step-body">
                                <div className="step-visual">
                                    <img src={step.img} alt={step.title} loading="lazy" />
                                </div>
                                <div className="step-details">
                                    {step.lead && <p className="step-lead">{step.lead}</p>}
                                    {step.points?.length ? (
                                        <ul className="step-points">
                                            {step.points.map(point => (
                                                <li key={point}>{point}</li>
                                            ))}
                                        </ul>
                                    ) : (
                                        step.desc && <p>{step.desc}</p>
                                    )}
                                </div>
                            </div>
                            <div className="tree-dot"></div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default FurnitureMaking;
