import { SITE_CONTENT } from '../constants/content';
import { openWhatsAppAndLogOnReturn } from './whatsappTracking';

// Every storefront has a single branch; all contact buttons go to it.
const branch = () => SITE_CONTENT.locations[0];

// Records a contact in the admin panel's contact log.
export const logContact = async (productName, branchName = branch().name) => {
    try {
        await fetch(`${SITE_CONTENT.api.base}/api/whatsapp-contacts/`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ product_name: productName, branch: branchName })
        });
    } catch (err) {
        console.error('Failed to log contact:', err);
    }
};

// Opens a WhatsApp chat with the branch, optionally with a pre-filled message.
export const openWhatsApp = (text, logAs = 'WhatsApp Chat') => {
    const loc = branch();
    const url = `https://wa.me/${loc.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
    // Branches wired to the ASKEVA webhook get the real customer name/phone
    // the moment a message actually arrives — logging here too would just
    // add a second, blank-data row for the same conversation.
    if (loc.whatsappCapturedByWebhook) {
        window.open(url, '_blank', 'noopener,noreferrer');
    } else {
        // Only log once the customer actually goes through the WhatsApp flow
        // and comes back — logging on click counted everyone who opened
        // WhatsApp and changed their mind, not just people who messaged us.
        openWhatsAppAndLogOnReturn(url, () => logContact(logAs));
    }
};

export const callBranch = () => {
    const loc = branch();
    logContact('Phone Call');
    window.location.href = `tel:${loc.phone.replace(/\s/g, '')}`;
};
