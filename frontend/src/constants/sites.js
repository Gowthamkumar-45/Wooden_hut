// This app serves two storefronts, one per business, picked by the domain
// the site is opened on. Products, reviews, media and the admin panel are
// shared; only the brand, contact details and branch differ. Each
// storefront's `location.name` is the branch name the backend and admin panel
// already use, so enquiries and contact logs land under the right shop.

const SHARED_BRAND = {
    subName: "Timbers & Furnitures",
    tagline: "Where Timber Becomes Legacy",
    est: "Est. with Pride",
    experience: "25+ ",
    projectsLine: "500+ Projects Delivered",
    promise: "100% Solid Wood Promise"
};

const SHARED_HOURS = {
    workingHours: "Mon – Sat: 9:00 AM – 7:00 PM",
    sunday: "Sunday: By Appointment"
};

const SITES = {
    'sri-sabari': {
        id: 'sri-sabari',
        hostnames: ['woodenhut.in', 'www.woodenhut.in'],
        logo: {
            header: "/Woodenhut_logo_transparent.png",
            footer: "/Woodenhut_logo.jpeg"
        },
        // Name and icon used when the site is added to a phone's home screen.
        manifest: "/manifest.json",
        brand: {
            ...SHARED_BRAND,
            name: "Sri Sabari Saw Mill",
            fullName: "Sri Sabari Saw Mill Timbers & Furnitures"
        },
        contact: {
            ...SHARED_HOURS,
            emails: ["Srisabarisawmill1987@gmail.com"],
            phones: ["+91 73053 52192"],
            whatsapp: "917305352192"
        },
        social: {
            instagram: "https://www.instagram.com/srisabarisawmill1987/",
            facebook: "https://www.facebook.com/sri.s.mill"
        },
        location: {
            id: 'tanjavur',
            name: "Tanjavur",
            branchName: "Ottangadu (Tanjavur)",
            phone: "+91 73053 52192",
            whatsapp: "917305352192",
            type: "Retail Showroom",
            address1: "205/10G,",
            address2: "Ottangadu Main road Pattukkottai,",
            cityZip: "Tamil Nadu 614803",
            mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3976.078792571251!2d79.24205397509422!3d10.344093389779584!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3b0005f0a5a8abed%3A0xe3f14e213f1a0e76!2sSri%20Sabari%20SawMill%20Timbers%20and%20Furnitures%20(Wholesale%20and%20Retail%20furniture)!5e1!3m2!1sen!2sin!4v1774947135582!5m2!1sen!2sin"
        }
    },
    marutham: {
        id: 'marutham',
        hostnames: ['maruthamtimbers.com', 'www.maruthamtimbers.com'],
        logo: {
            header: "/marutham_logo.jpg",
            footer: "/marutham_logo.jpg"
        },
        manifest: "/manifest-marutham.json",
        // Marutham's own typefaces (theme.css --font-display / --font-body).
        fontStylesheet: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..700&family=Manrope:wght@400;500;600;700;800&display=swap",
        brand: {
            ...SHARED_BRAND,
            name: "Marutham",
            fullName: "Marutham Timbers & Furnitures"
        },
        contact: {
            ...SHARED_HOURS,
            emails: ["Onlinemarutham@gmail.com"],
            phones: ["+91 87878 00400"],
            whatsapp: "919600913011"
        },
        social: {
            instagram: "https://www.instagram.com/maruthamtimbers/",
            facebook: "https://www.facebook.com/MaruthamTimbers"
        },
        location: {
            id: 'coimbatore',
            name: "Coimbatore",
            branchName: "Chettipalayam (Coimbatore)",
            phone: "+91 87878 00400",
            whatsapp: "919600913011",
            // This number is wired to the ASKEVA WhatsApp Business webhook,
            // which captures the customer's real name/phone the moment they
            // actually send a message — so the site no longer needs to guess
            // via the "did they come back to the tab" heuristic, which was
            // creating a blank-name/blank-phone row for every click, sent or
            // not.
            whatsappCapturedByWebhook: true,
            type: "Factory & Retail Showroom",
            address1: "9W2GM+RRX,",
            address2: "Chettipalayam,",
            cityZip: "Tamil Nadu 641201",
            mapEmbed: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3968.4888247989716!2d77.03176587510232!3d10.927070189231008!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8510023eac3a3%3A0x551c834acc9211b9!2sMarutham%20Timbers%20and%20Furnitures%20(wholesale%20and%20retail)!5e1!3m2!1sen!2sin!4v1774947284937!5m2!1sen!2sin"
        }
    }
};

const DEFAULT_SITE_ID = 'sri-sabari';

// A storefront's own domain always wins. Any other host (localhost, the
// woodenhut.seyonit.com staging host) shows the default, unless the URL has
// ?site=marutham — that previews Marutham on a host that isn't its own, and
// sticks for the rest of that browser tab.
const pickSiteId = () => {
    const { hostname, search } = window.location;
    const byHost = Object.values(SITES).find((site) => site.hostnames.includes(hostname));
    if (byHost) return byHost.id;

    try {
        const requested = new URLSearchParams(search).get('site');
        if (requested && SITES[requested]) sessionStorage.setItem('previewSite', requested);
        const saved = sessionStorage.getItem('previewSite');
        if (saved && SITES[saved]) return saved;
    } catch (e) {
        // Storage blocked (private mode etc.) — fall back to the default.
    }
    return DEFAULT_SITE_ID;
};

export const CURRENT_SITE = SITES[pickSiteId()];
