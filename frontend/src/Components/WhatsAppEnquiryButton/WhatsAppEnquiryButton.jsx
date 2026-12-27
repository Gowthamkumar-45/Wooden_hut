import React from 'react';
import { SITE_CONTENT } from '../../constants/content';
import { openWhatsAppAndLogOnReturn } from '../../utils/whatsappTracking';

// A handful of unique, natural-sounding openers so every enquiry doesn't
// send the exact same canned line — one is picked at random per click.
const MESSAGE_TEMPLATES = [
  (name) => `Hi, I'm interested in ${name}. Could you share more details?`,
  (name) => `Hello, I'd like to know more about ${name} — is it available?`,
  (name) => `Hi there! Could you share the price and availability for ${name}?`,
  (name) => `I saw ${name} on your website and I'm interested. Can we discuss further?`,
  (name) => `Hello, I'm looking to buy ${name}. Please share more information.`,
  (name) => `Hi, could you tell me more about ${name}? I'm considering buying it.`,
];

const randomMessage = (name) => {
  const template = MESSAGE_TEMPLATES[Math.floor(Math.random() * MESSAGE_TEMPLATES.length)];
  return template(name);
};

// Each storefront has a single branch (see constants/sites.js), so the
// auto-generated "I'm interested in <product>" message goes straight to it.
const WhatsAppEnquiryButton = ({ productName, className, children, onContact, ariaLabel, title }) => {
  const handleClick = () => {
    const loc = SITE_CONTENT.locations[0];
    const text = encodeURIComponent(randomMessage(productName));
    const url = `https://wa.me/${loc.whatsapp}?text=${text}`;
    // Branches wired to the ASKEVA webhook get the real customer name/phone
    // the moment a message actually arrives — logging here too would just
    // add a second, blank-data row for the same conversation.
    if (loc.whatsappCapturedByWebhook) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      openWhatsAppAndLogOnReturn(url, () => {
        if (onContact) onContact(productName, loc.name);
      });
    }
  };

  return (
    <button type="button" className={className} onClick={handleClick} aria-label={ariaLabel} title={title}>
      {children}
    </button>
  );
};

export default WhatsAppEnquiryButton;
