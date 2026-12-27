import { CURRENT_SITE } from './sites';

const WHATSAPP_NUMBER = CURRENT_SITE.contact.whatsapp;

export const SITE_CONTENT = {
    // Brand, contact and location are per storefront — see ./sites.js.
    brand: CURRENT_SITE.brand,
    logo: CURRENT_SITE.logo,
    api: {
        base: window.location.hostname === 'localhost' 
            ? "http://localhost:8000" 
            : "https://api.woodenhut.in",
        media: window.location.hostname === 'localhost' 
            ? "http://localhost:8000" 
            : "https://api.woodenhut.in"
    },
    contact: CURRENT_SITE.contact,
    // One storefront, one branch — kept as a list so pages that render
    // locations (Home, Contact, legal pages) work unchanged.
    locations: [CURRENT_SITE.location],
    // Each storefront's own Instagram and Facebook pages (./sites.js).
    social: {
        ...CURRENT_SITE.social,
        whatsapp: `https://wa.me/${WHATSAPP_NUMBER}`
    }
};

export const NAV_LINKS = [
    { name: "Home", path: "/" },
    { name: "Our Craft", path: "/furniture-making" },
    { name: "Gallery", path: "/media" },
    { name: "Reviews", path: "/reviews" },
    { name: "About Us", path: "/about" },
    { name: "Contact Us", path: "/contact" }
];

// Main categories are a fixed default set (seeded on the backend and locked
// from being added/removed via the admin panel), so the nav renders them
// statically — they never depend on the categories API call. Only the
// sub-category dropdown contents underneath each are fetched dynamically.
export const MAIN_CATEGORIES = [
    { slug: 'living', label: 'Living' },
    { slug: 'dining', label: 'Dining' },
    { slug: 'bedroom', label: 'Bedroom' },
    { slug: 'office', label: 'Office' },
    { slug: 'doors-and-windows', label: 'Doors & Windows' },
    { slug: 'photo-frames', label: 'Photo Frames' },
    { slug: 'kalyanam-seervarisai', label: 'Kalyanam Seervarisai' }
];

export const FURNITURE_MAKING_CONTENT = {
    heroSlides: [
        {
            image: "https://images.unsplash.com/photo-1749572855201-feb5cf658479?w=1600&q=80&fit=crop",
            label: "Planning & Design",
            title: "Where Every Creation Begins",
            badge: "Phase 01"
        },
        {
            image: "https://images.unsplash.com/photo-1679797850019-3d0d8659a695?w=1600&q=80&fit=crop",
            label: "Crafting in Progress",
            title: "Traditional Hand-Carved Joinery",
            badge: "Phase 02"
        },
        {
            image: "https://images.unsplash.com/photo-1634253539560-692feb6aeebb?w=1600&q=80&fit=crop",
            label: "The Masterpiece",
            title: "Final Polished Perfection",
            badge: "Phase 03"
        }
    ],
    makingSteps: [
        {
            id: "01",
            title: "Choosing the right wood",
            lead: "Every piece of furniture starts with the right wood, so we hand-pick only A-grade teak and quality timber, checking each log for strong, even grain and natural strength that will last for generations.",
            points: [
                "Hand-picked, A-grade teak and timber",
                "Checked for strong, even grain",
                "Chosen to last for generations",
                "Matched to the design you want"
            ],
            img: "https://images.unsplash.com/photo-1783779858962-5ec92319583c?w=800&q=80&fit=crop"
        },
        {
            id: "02",
            title: "Cutting the timber",
            lead: "Once the wood is chosen, our experienced craftsmen carefully cut the raw logs to exact sizes, keeping the strongest and best-looking sections for the main frame of your furniture and wasting as little as possible.",
            points: [
                "Raw logs cut to exact sizes",
                "Done by experienced craftsmen",
                "Best sections kept for the main frame",
                "Careful cutting means less waste"
            ],
            img: "https://images.unsplash.com/photo-1749572855201-feb5cf658479?w=800&q=80&fit=crop"
        },
        {
            id: "03",
            title: "Seasoning the wood",
            lead: "Before any work begins, the timber is slowly seasoned until it reaches the right moisture level, a patient step that stops your furniture from warping, shrinking or cracking as the weather changes through the year.",
            points: [
                "Wood is slow-seasoned before use",
                "Dried to the right moisture level",
                "Prevents warping, shrinking and cracks",
                "Stays stable in every season"
            ],
            img: "https://images.unsplash.com/photo-1667689815944-9f72c0f59e74?w=800&q=80&fit=crop"
        },
        {
            id: "04",
            title: "Carpentry & carving",
            lead: "This is the heart of our craft, where skilled carpenters join every part with traditional interlocking joinery and add detailed hand-carving, building strong, beautiful furniture made to the exact size and design you want.",
            points: [
                "Traditional interlocking joinery",
                "Detailed hand-carving",
                "Strong frames built to last",
                "Made to your size and design"
            ],
            img: "/teakwood_crafting.png"
        },
        {
            id: "05",
            title: "Polishing & finishing",
            lead: "Each piece is sanded smooth and finished with several coats of hand-rubbed polish, which protects the surface from everyday use and brings out the deep, natural warmth and grain of the teak.",
            points: [
                "Smooth sanding before polishing",
                "Several coats of hand-rubbed polish",
                "Protects the surface from daily use",
                "Shows off the natural teak grain"
            ],
            img: "https://images.unsplash.com/photo-1779031242515-205111711b23?w=800&q=80&fit=crop"
        },
        {
            id: "06",
            title: "Delivered to your home",
            lead: "After a final quality check, your furniture is carefully packed and delivered to your doorstep anywhere in Tamil Nadu, with installation help where needed, so it is ready to enjoy in your home from day one.",
            points: [
                "Final quality check before dispatch",
                "Carefully packed and transported",
                "Doorstep delivery across Tamil Nadu",
                "Installation help where needed"
            ],
            img: "/teakwood_showroom.png"
        }
    ]
};
