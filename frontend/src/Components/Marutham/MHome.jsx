import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
    ArrowRight, ArrowUpRight, Award, TreePine, TreeDeciduous, Ruler, Truck, Factory,
    Star, MapPin, Clock, Phone, Mail, Navigation, CircleCheck
} from 'lucide-react';
import { SITE_CONTENT, MAIN_CATEGORIES } from '../../constants/content';
import { callBranch, openWhatsApp } from '../../utils/contactActions';
import { useCategories, useProducts, imageUrl, ROOM_INFO, displayName, shortSubName } from './catalog';
import WhatsAppIcon from './WhatsAppIcon';
import './marutham.css';
import './MHome.css';

const { brand, contact } = SITE_CONTENT;
const branch = SITE_CONTENT.locations[0];
const years = brand.experience.trim();

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${brand.fullName} ${branch.address2} ${branch.cityZip}`
)}`;

const TRUST = [
    { icon: Award, title: `${years} years`, text: 'of woodworking experience' },
    { icon: TreePine, title: '100% solid wood', text: 'Seasoned teak & hardwoods' },
    { icon: Ruler, title: 'Made to measure', text: 'Your size, your polish' },
    { icon: Truck, title: 'Doorstep delivery', text: 'Across Tamil Nadu' }
];

const FEATURES = [
    {
        icon: TreePine,
        title: 'Seasoned solid teak',
        text: 'We hand-pick A-grade teak and hardwoods and season them properly, so your furniture doesn’t warp or crack.'
    },
    {
        icon: Ruler,
        title: 'Built to your measurements',
        text: 'Share your room size and design idea — we build it to fit, in the polish you choose.'
    },
    {
        icon: Factory,
        title: 'Straight from our workshop',
        text: `Every piece is made at our ${branch.branchName} factory, so you deal directly with the makers.`
    },
    {
        icon: Truck,
        title: 'Delivered to your door',
        text: 'Doorstep delivery across Tamil Nadu, with installation where needed.'
    }
];

const STEPS = [
    { title: 'Tell us what you need', text: 'Call, WhatsApp or visit the showroom with your idea, room size and budget.' },
    { title: 'Choose wood & design', text: 'We help you pick the wood, design and polish, and confirm the price before we start.' },
    { title: 'Crafted in our workshop', text: 'Our carpenters build your piece with traditional joinery and a hand-rubbed finish.' },
    { title: 'Delivered & installed', text: 'Every piece is quality-checked and delivered to your home, ready to use.' }
];

const SERVICES = [
    'Sofa set', 'Dining set', 'Cot / Bed', 'Wardrobe',
    'Doors & windows', 'Custom furniture', 'Timber supply', 'Other'
];

// Accepts "98765 43210", "+91 98765 43210", "098765 43210" and keeps the
// 10-digit number the admin panel expects.
const normalizePhone = (value = '') => {
    const digits = value.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
    return digits;
};

const enquirySchema = yup.object({
    name: yup.string().trim().required('Please enter your name'),
    phone: yup.string()
        .transform(normalizePhone)
        .required('Please enter your phone number')
        .matches(/^[0-9]{10}$/, 'Enter a 10-digit mobile number'),
    email: yup.string().trim().email('Enter a valid email address'),
    service: yup.string().required('Choose what you’re looking for'),
    message: yup.string().trim()
});

/* ---------------------------------------------------------------- */

const ProductCard = ({ product }) => {
    const [broken, setBroken] = useState(false);
    const src = imageUrl(product.main_image);
    const href = `/product/${product.slug}`;

    return (
        <article className="mt-product">
            <Link to={href} className="mt-product-media" tabIndex={-1} aria-hidden="true">
                {src && !broken ? (
                    <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} />
                ) : (
                    <span className="mt-product-placeholder">
                        <TreeDeciduous size={34} strokeWidth={1.5} />
                        <small>Photo coming soon</small>
                    </span>
                )}
                {(product.sub_category_name || product.category_name) && (
                    <span className="mt-product-chip">{displayName(product.sub_category_name || product.category_name)}</span>
                )}
            </Link>
            <div className="mt-product-body">
                <h3><Link to={href}>{product.name}</Link></h3>
                <p>{[product.material, product.color].filter(Boolean).join(' · ') || 'Solid wood'}</p>
                <div className="mt-product-actions">
                    <Link to={href} className="mt-product-link">View details <ArrowRight size={15} /></Link>
                    <button
                        type="button"
                        className="mt-product-wa"
                        aria-label={`Ask about ${product.name} on WhatsApp`}
                        onClick={() => openWhatsApp(`Hi, I'm interested in "${product.name}". Could you share more details?`, product.name)}
                    >
                        <WhatsAppIcon size={18} />
                    </button>
                </div>
            </div>
        </article>
    );
};

const EnquiryForm = () => {
    const [sent, setSent] = useState(null);
    const [failed, setFailed] = useState(false);
    const cardRef = useRef(null);

    // The thank-you card is much shorter than the form, so bring it into
    // view instead of leaving the visitor scrolled past it.
    useEffect(() => {
        if (sent) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [sent]);
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting }
    } = useForm({
        resolver: yupResolver(enquirySchema),
        defaultValues: { name: '', phone: '', email: '', service: '', message: '' }
    });

    const onSubmit = async (data) => {
        setFailed(false);
        try {
            const res = await fetch(`${SITE_CONTENT.api.base}/api/enquiries/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: data.name,
                    phone: data.phone,
                    email: data.email || '',
                    service: data.service,
                    // Tagged with this storefront's branch so it lands in the
                    // right tab of the shared admin panel.
                    branch: branch.name,
                    // The backend requires a message; the form doesn't.
                    message: data.message || `Website enquiry: ${data.service}`
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            setSent({ name: data.name.split(' ')[0], phone: data.phone });
            reset();
        } catch (err) {
            console.error('Enquiry failed:', err);
            setFailed(true);
        }
    };

    if (sent) {
        return (
            <div ref={cardRef} className="mt-form-card mt-form-success" role="status">
                <CircleCheck size={48} strokeWidth={1.5} />
                <h3>Thank you, {sent.name}!</h3>
                <p>We’ve received your enquiry. Our team will call you on <strong>{sent.phone}</strong> soon.</p>
                <button type="button" className="mt-btn mt-btn-outline" onClick={() => setSent(null)}>
                    Send another enquiry
                </button>
            </div>
        );
    }

    return (
        <form ref={cardRef} className="mt-form-card" onSubmit={handleSubmit(onSubmit)} noValidate>
            <span className="mt-eyebrow">Free quote</span>
            <h3 className="mt-form-title">Tell us what you need</h3>
            <p className="mt-form-intro">Share a few details and we’ll call you back with designs and prices.</p>

            <div className="mt-field-row">
                <label className={`mt-field${errors.name ? ' has-error' : ''}`}>
                    <span>Your name *</span>
                    <input type="text" autoComplete="name" placeholder="Full name" {...register('name')} />
                    {errors.name && <em>{errors.name.message}</em>}
                </label>
                <label className={`mt-field${errors.phone ? ' has-error' : ''}`}>
                    <span>Phone number *</span>
                    <input type="tel" autoComplete="tel" inputMode="tel" placeholder="98765 43210" {...register('phone')} />
                    {errors.phone && <em>{errors.phone.message}</em>}
                </label>
            </div>

            <label className={`mt-field${errors.email ? ' has-error' : ''}`}>
                <span>Email <small>(optional)</small></span>
                <input type="email" autoComplete="email" placeholder="you@example.com" {...register('email')} />
                {errors.email && <em>{errors.email.message}</em>}
            </label>

            <fieldset className={`mt-field mt-chips${errors.service ? ' has-error' : ''}`}>
                <legend>What are you looking for? *</legend>
                <div className="mt-chip-list">
                    {SERVICES.map((s) => (
                        <label key={s} className="mt-chip">
                            <input type="radio" value={s} {...register('service')} />
                            <span>{s}</span>
                        </label>
                    ))}
                </div>
                {errors.service && <em>{errors.service.message}</em>}
            </fieldset>

            <label className="mt-field">
                <span>Details <small>(optional)</small></span>
                <textarea rows={3} placeholder="Size, wood type, design you have in mind…" {...register('message')} />
            </label>

            {failed && (
                <p className="mt-form-error" role="alert">
                    Sorry, we couldn’t send that. Please try again, or call us on {branch.phone}.
                </p>
            )}

            <button type="submit" className="mt-btn mt-btn-primary mt-btn-block" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : <>Request a call back <ArrowRight size={18} /></>}
            </button>
        </form>
    );
};

/* ---------------------------------------------------------------- */

const MHome = () => {
    const { items: categories } = useCategories();
    const { items: products } = useProducts();
    const [reviews, setReviews] = useState([]);

    useEffect(() => {
        fetch(`${SITE_CONTENT.api.base}/api/reviews/`)
            .then((res) => (res.ok ? res.json() : []))
            .then((data) => {
                const list = Array.isArray(data) ? data : (data.results || []);
                setReviews(
                    list
                        .filter((r) => r.review && r.rating >= 4)
                        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
                        .slice(0, 3)
                );
            })
            .catch(() => setReviews([]));
    }, []);

    const subsBySlug = useMemo(() => categories.reduce((acc, cat) => {
        acc[cat.slug] = cat.subcategories || [];
        return acc;
    }, {}), [categories]);

    const featured = useMemo(() => products
        .filter((p) => p.in_stock !== false)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 8), [products]);

    return (
        <main className="mt-home">
            {/* HERO */}
            <section className="mt-hero">
                <div className="mt-container">
                    <div className="mt-hero-card">
                        <img className="mt-hero-img" src="/marutham/hero.jpg" alt="" fetchPriority="high" />
                        <div className="mt-hero-content">
                            <span className="mt-hero-badge"><MapPin size={14} /> {branch.branchName}</span>
                            <h1>Solid wood furniture, <em>rooted</em> in tradition.</h1>
                            <p>
                                Sofas, dining sets, cots, doors and more — crafted from seasoned teak in our own
                                workshop, made to your measurements and delivered to your doorstep.
                            </p>
                            <div className="mt-hero-actions">
                                <a href="#collections" className="mt-btn mt-btn-primary">
                                    Explore collections <ArrowRight size={18} />
                                </a>
                                <button
                                    type="button"
                                    className="mt-btn mt-btn-ghost-light"
                                    onClick={() => openWhatsApp("Hi, I'd like to know more about your furniture.")}
                                >
                                    <WhatsAppIcon size={18} /> Chat on WhatsApp
                                </button>
                            </div>
                        </div>
                        <a className="mt-hero-visit" href={MAPS_URL} target="_blank" rel="noreferrer">
                            <span className="mt-hero-visit-icon"><Navigation size={18} /></span>
                            <span className="mt-hero-visit-text">
                                <strong>Visit our showroom</strong>
                                <small>{contact.workingHours}</small>
                            </span>
                            <ArrowUpRight size={18} />
                        </a>
                    </div>

                    <ul className="mt-trust">
                        {TRUST.map(({ icon: Icon, title, text }) => (
                            <li key={title}>
                                <span className="mt-trust-icon"><Icon size={22} strokeWidth={1.75} /></span>
                                <span><strong>{title}</strong><small>{text}</small></span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* ROOMS */}
            <section className="mt-section mt-rooms" id="collections">
                <div className="mt-container">
                    <div className="mt-section-head">
                        <div>
                            <span className="mt-eyebrow">Collections</span>
                            <h2 className="mt-h2">Furniture for <em>every room</em></h2>
                        </div>
                        <p className="mt-lead">Browse by room. Every design can be made in the size and polish that suits your home.</p>
                    </div>
                    <div className="mt-rooms-grid">
                        {MAIN_CATEGORIES.map(({ slug, label }, i) => {
                            const subs = subsBySlug[slug] || [];
                            const info = ROOM_INFO[slug] || {};
                            return (
                                <Link key={slug} to={`/category/${slug}`} className="mt-room">
                                    <img src={info.image} alt="" loading="lazy" />
                                    <span className="mt-room-index">{String(i + 1).padStart(2, '0')}</span>
                                    <span className="mt-room-body">
                                        <span className="mt-room-name">{label}</span>
                                        <span className="mt-room-sub">
                                            {subs.length ? subs.slice(0, 3).map((s) => shortSubName(s.name, slug)).join(' · ') : info.blurb}
                                        </span>
                                    </span>
                                    <span className="mt-room-arrow"><ArrowUpRight size={20} /></span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* NEW ARRIVALS */}
            {featured.length > 0 && (
                <section className="mt-section mt-products">
                    <div className="mt-container">
                        <div className="mt-section-head">
                            <div>
                                <span className="mt-eyebrow">New arrivals</span>
                                <h2 className="mt-h2">Fresh from <em>our workshop</em></h2>
                            </div>
                            <p className="mt-lead">Like something? Tap the WhatsApp button on any piece to ask about sizes and prices.</p>
                        </div>
                        <div className="mt-products-grid">
                            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
                        </div>
                    </div>
                </section>
            )}

            {/* WHY MARUTHAM */}
            <section className="mt-section mt-why">
                <div className="mt-container mt-why-inner">
                    <div className="mt-why-visual">
                        <img className="mt-why-main" src="/marutham/crafting.jpg" alt="Carpenter planing a teak table top" loading="lazy" />
                        <img className="mt-why-small" src="/marutham/showroom.jpg" alt="Teak furniture on display in a showroom" loading="lazy" />
                        <div className="mt-why-badge">
                            <strong>{years}</strong>
                            <span>years of<br />craftsmanship</span>
                        </div>
                    </div>
                    <div className="mt-why-content">
                        <span className="mt-eyebrow">Why {brand.name}</span>
                        <h2 className="mt-h2">Made by hand, <em>built to last</em> for generations</h2>
                        <p className="mt-lead">
                            We’re furniture makers first. From choosing the log to the final coat of polish, every
                            step happens under our roof — so you know exactly what goes into your furniture.
                        </p>
                        <div className="mt-features">
                            {FEATURES.map(({ icon: Icon, title, text }) => (
                                <div key={title} className="mt-feature">
                                    <span className="mt-feature-icon"><Icon size={22} strokeWidth={1.75} /></span>
                                    <h3>{title}</h3>
                                    <p>{text}</p>
                                </div>
                            ))}
                        </div>
                        <Link to="/furniture-making" className="mt-link-arrow">See how we make it <ArrowRight size={16} /></Link>
                    </div>
                </div>
            </section>

            {/* PROCESS */}
            <section className="mt-section mt-process">
                <div className="mt-container">
                    <div className="mt-section-head">
                        <div>
                            <span className="mt-eyebrow">How it works</span>
                            <h2 className="mt-h2">From your idea <em>to your home</em></h2>
                        </div>
                        <p className="mt-lead">Four simple steps, with our team beside you at every one.</p>
                    </div>
                    <ol className="mt-steps">
                        {STEPS.map((s, i) => (
                            <li key={s.title} className="mt-step">
                                <span className="mt-step-num">{String(i + 1).padStart(2, '0')}</span>
                                <h3>{s.title}</h3>
                                <p>{s.text}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            {/* REVIEWS */}
            {reviews.length > 0 && (
                <section className="mt-section mt-reviews">
                    <div className="mt-container">
                        <div className="mt-section-head">
                            <div>
                                <span className="mt-eyebrow">Customer stories</span>
                                <h2 className="mt-h2">What our <em>customers</em> say</h2>
                            </div>
                            <Link to="/reviews" className="mt-link-arrow">Read all reviews <ArrowRight size={16} /></Link>
                        </div>
                        <div className="mt-reviews-grid">
                            {reviews.map((r) => (
                                <figure key={r.id} className="mt-review">
                                    <div className="mt-stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
                                        {[1, 2, 3, 4, 5].map((n) => (
                                            <Star key={n} size={16} fill={n <= r.rating ? 'currentColor' : 'none'} />
                                        ))}
                                    </div>
                                    <blockquote>“{r.review}”</blockquote>
                                    <figcaption>
                                        <span className="mt-review-avatar">{(r.name || '?').trim().charAt(0).toUpperCase()}</span>
                                        <span>
                                            <strong>{r.name}</strong>
                                            {r.product_name && <small>{r.product_name}</small>}
                                        </span>
                                    </figcaption>
                                </figure>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* VISIT + ENQUIRY */}
            <section className="mt-section mt-contact" id="enquiry">
                <div className="mt-container mt-contact-inner">
                    <div className="mt-visit">
                        <span className="mt-eyebrow">Visit us</span>
                        <h2 className="mt-h2">Come see the wood <em>up close</em></h2>
                        <p className="mt-visit-intro">
                            Walk through our factory showroom, feel the finish, and talk to the people who build your furniture.
                        </p>
                        <ul className="mt-visit-list">
                            <li>
                                <MapPin size={20} />
                                <span>
                                    <strong>{branch.branchName}</strong>
                                    {branch.address1} {branch.address2} {branch.cityZip}
                                </span>
                            </li>
                            <li>
                                <Clock size={20} />
                                <span><strong>{contact.workingHours}</strong>{contact.sunday}</span>
                            </li>
                            <li>
                                <Phone size={20} />
                                <span>
                                    <strong><button type="button" onClick={callBranch}>{branch.phone}</button></strong>
                                    Call or WhatsApp
                                </span>
                            </li>
                            <li>
                                <Mail size={20} />
                                <span>
                                    <strong><a href={`mailto:${contact.emails[0]}`}>{contact.emails[0]}</a></strong>
                                    Write to us anytime
                                </span>
                            </li>
                        </ul>
                        <div className="mt-visit-actions">
                            <a href={MAPS_URL} target="_blank" rel="noreferrer" className="mt-btn mt-btn-primary">
                                <Navigation size={17} /> Get directions
                            </a>
                            <button type="button" className="mt-btn mt-btn-ghost-light" onClick={() => openWhatsApp()}>
                                <WhatsAppIcon size={17} /> WhatsApp
                            </button>
                        </div>
                        {branch.mapEmbed && (
                            <div className="mt-visit-map">
                                <iframe
                                    src={branch.mapEmbed}
                                    title={`Map to ${brand.fullName}`}
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    allowFullScreen
                                />
                            </div>
                        )}
                    </div>
                    <EnquiryForm />
                </div>
            </section>
        </main>
    );
};

export default MHome;
