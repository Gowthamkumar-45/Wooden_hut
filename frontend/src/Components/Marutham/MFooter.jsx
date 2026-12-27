import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { SITE_CONTENT, MAIN_CATEGORIES } from '../../constants/content';
import { callBranch, openWhatsApp } from '../../utils/contactActions';
import WhatsAppIcon from './WhatsAppIcon';
import { InstagramIcon, FacebookIcon } from '../SocialIcons/SocialIcons';
import './marutham.css';
import './MFooter.css';

const { brand, contact } = SITE_CONTENT;
const branch = SITE_CONTENT.locations[0];

const EXPLORE = [
    { to: '/furniture-making', label: 'Our Craft' },
    { to: '/media', label: 'Gallery' },
    { to: '/reviews', label: 'Reviews' },
    { to: '/about', label: 'About Us' },
    { to: '/contact', label: 'Contact' }
];

const MFooter = () => (
    <footer className="mt-footer">
        <div className="mt-container">
            <div className="mt-footer-cta">
                <h2>Have a design in mind? <em>Let’s build it.</em></h2>
                <div className="mt-footer-cta-actions">
                    <Link to="/contact#get-in-touch" className="mt-btn mt-btn-primary">Get a free quote <ArrowRight size={18} /></Link>
                    <button type="button" className="mt-btn mt-btn-ghost-light" onClick={() => openWhatsApp()}>
                        <WhatsAppIcon size={18} /> WhatsApp us
                    </button>
                </div>
            </div>

            <div className="mt-footer-grid">
                <div className="mt-footer-brand">
                    <Link to="/" className="mt-footer-logo">
                        <img src={SITE_CONTENT.logo.footer} alt="" />
                        <span>
                            <strong>{brand.name}</strong>
                            <small>{brand.subName}</small>
                        </span>
                    </Link>
                    <p>
                        Solid teak furniture made in our own {branch.name} workshop — built to your size and
                        delivered across Tamil Nadu.
                    </p>
                    <div className="mt-footer-social">
                        <a href={SITE_CONTENT.social.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`Chat with ${brand.name} on WhatsApp`} title="WhatsApp">
                            <Phone size={19} />
                        </a>
                        <a href={SITE_CONTENT.social.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${brand.name} on Instagram`} title="Instagram">
                            <InstagramIcon size={19} />
                        </a>
                        <a href={SITE_CONTENT.social.facebook} target="_blank" rel="noopener noreferrer" aria-label={`${brand.name} on Facebook`} title="Facebook">
                            <FacebookIcon size={19} />
                        </a>
                    </div>
                </div>

                <nav className="mt-footer-col" aria-label="Collections">
                    <h3>Collections</h3>
                    <ul>
                        {MAIN_CATEGORIES.map(({ slug, label }) => (
                            <li key={slug}><Link to={`/category/${slug}`}>{label}</Link></li>
                        ))}
                    </ul>
                </nav>

                <nav className="mt-footer-col" aria-label="Explore">
                    <h3>Explore</h3>
                    <ul>
                        {EXPLORE.map((l) => (
                            <li key={l.to}><Link to={l.to}>{l.label}</Link></li>
                        ))}
                    </ul>
                </nav>

                <div className="mt-footer-col mt-footer-contact">
                    <h3>Visit us</h3>
                    <ul>
                        <li>
                            <MapPin size={17} />
                            <span>{branch.branchName}<br />{branch.address1} {branch.address2}<br />{branch.cityZip}</span>
                        </li>
                        <li>
                            <Phone size={17} />
                            <button type="button" onClick={callBranch}>{branch.phone}</button>
                        </li>
                        <li>
                            <Mail size={17} />
                            <a href={`mailto:${contact.emails[0]}`}>{contact.emails[0]}</a>
                        </li>
                        <li>
                            <Clock size={17} />
                            <span>{contact.workingHours}<br />{contact.sunday}</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="mt-footer-bottom">
                <span>© {new Date().getFullYear()} {brand.fullName}. All rights reserved.</span>
                <span className="mt-footer-legal">
                    <Link to="/privacy-policy">Privacy Policy</Link>
                    <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
                </span>
            </div>
        </div>
    </footer>
);

export default MFooter;
