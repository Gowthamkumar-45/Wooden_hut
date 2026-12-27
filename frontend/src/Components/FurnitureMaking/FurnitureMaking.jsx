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
        
        const timer = setTimeout(() => {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, { threshold: 0.2 });

            const stepRows = document.querySelectorAll('.step-row');
            stepRows.forEach(el => observer.observe(el));

            return () => observer.disconnect();
        }, 400);

        return () => clearTimeout(timer);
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
                            className={`dot ${idx === currentSlide ? 'active' : ''}`}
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
                                {idx % 2 === 0 ? (
                                    <>
                                        <div className="step-visual">
                                            <img src={step.img} alt={step.title} />
                                        </div>
                                        <div className="step-details">
                                            <p>{step.desc}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <div className="step-details">
                                            <p>{step.desc}</p>
                                        </div>
                                        <div className="step-visual">
                                            <img src={step.img} alt={step.title} />
                                        </div>
                                    </>
                                )}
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
