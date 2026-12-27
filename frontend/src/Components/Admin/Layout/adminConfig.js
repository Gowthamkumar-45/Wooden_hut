import {
    LayoutDashboard, Package, PackagePlus, Layers, ShoppingCart,
    Users, Star, Image, UserCog
} from 'lucide-react';
import { CURRENT_SITE } from '../../../constants/sites';

// ---------------------------------------------------------------------------
// Admin pages: one list drives the sidebar menu (grouped) and the page
// title/description in the top bar, so the two never disagree.
// ---------------------------------------------------------------------------
export const ADMIN_NAV = [
    {
        group: 'Overview',
        items: [
            { path: '/admin/dashboard', label: 'Dashboard', Icon: LayoutDashboard, description: 'How the business is doing at a glance' }
        ]
    },
    {
        group: 'Catalogue',
        items: [
            { path: '/admin/products', label: 'Products', Icon: Package, description: 'Every product listed on the website' },
            { path: '/admin/add-products', label: 'Add Product', Icon: PackagePlus, description: 'List a new piece on the website' },
            { path: '/admin/categories', label: 'Categories', Icon: Layers, description: 'Collections and sub-categories in the website menu' }
        ]
    },
    {
        group: 'Customers',
        items: [
            { path: '/admin/track-orders', label: 'Orders', Icon: ShoppingCart, description: 'Confirmed, cancelled and delivered orders' },
            { path: '/admin/whatsapp-contacts', label: 'Customer Logs', Icon: Users, description: 'WhatsApp contacts, website enquiries and follow-ups' },
            { path: '/admin/reviews', label: 'Reviews', Icon: Star, description: 'Approve customer reviews before they show on the website' }
        ]
    },
    {
        group: 'Website',
        items: [
            { path: '/admin/gallery', label: 'Gallery', Icon: Image, description: 'Photos and videos on the website’s Gallery page' }
        ]
    },
    {
        group: 'Settings',
        superuserOnly: true,
        items: [
            { path: '/admin/users', label: 'Users', Icon: UserCog, description: 'Staff logins and what each one can see' }
        ]
    }
];

const OTHER_PAGES = [
    { path: '/admin/edit-product', label: 'Edit Product', description: 'Update this product’s details and photos' },
    { path: '/admin/help', label: 'Help', description: '' }
];

export const pageMetaFor = (pathname) => {
    const all = [...ADMIN_NAV.flatMap((g) => g.items), ...OTHER_PAGES];
    return all.find((p) => pathname.startsWith(p.path)) || ADMIN_NAV[0].items[0];
};

// ---------------------------------------------------------------------------
// Colours. The admin panel takes the colours of the storefront it is opened
// on (woodenhut.in → Sri Sabari browns, maruthamtimbers.com → Marutham navy).
// Keep these in step with the --adm-* variables in AdminLayout.css.
// ---------------------------------------------------------------------------
const PALETTES = {
    'sri-sabari': {
        primary: '#8B5E3C',
        accent: '#C4953A',
        sidebar: '#2C1A0E',
        bg: '#F6F4F0',
        border: '#E9E3DA',
        text: '#211A15',
        textMuted: '#6F655C'
    },
    marutham: {
        primary: '#293275',
        accent: '#B07A45',
        sidebar: '#161B47',
        bg: '#F4F5F9',
        border: '#E3E5EE',
        text: '#171A2E',
        textMuted: '#5F6478'
    }
};

export const ADMIN_PALETTE = PALETTES[CURRENT_SITE.id] || PALETTES['sri-sabari'];

// Status colours — the same on both storefronts. Keep in step with
// --adm-success / --adm-warning / --adm-danger in AdminLayout.css.
export const STATUS_COLORS = {
    success: '#15803D',
    warning: '#B45309',
    danger: '#DC2626',
    neutral: '#94A3B8'
};

// Ant Design theme for every antd component inside the admin panel
// (buttons, tables, tabs, inputs, dialogs, messages).
export const ADMIN_ANTD_THEME = {
    token: {
        colorPrimary: ADMIN_PALETTE.primary,
        colorLink: ADMIN_PALETTE.primary,
        colorText: ADMIN_PALETTE.text,
        colorTextSecondary: ADMIN_PALETTE.textMuted,
        colorBorder: ADMIN_PALETTE.border,
        colorBorderSecondary: ADMIN_PALETTE.border,
        colorBgLayout: ADMIN_PALETTE.bg,
        colorSuccess: STATUS_COLORS.success,
        colorWarning: STATUS_COLORS.warning,
        colorError: STATUS_COLORS.danger,
        borderRadius: 10,
        borderRadiusLG: 14,
        controlHeight: 40,
        controlHeightLG: 46,
        fontSize: 14,
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    },
    components: {
        Button: { fontWeight: 600, primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
        Table: {
            headerBg: '#FAFAF8',
            headerColor: ADMIN_PALETTE.textMuted,
            headerSplitColor: 'transparent',
            rowHoverBg: '#FAFAF8',
            cellPaddingBlock: 14,
            cellPaddingInline: 16
        },
        Tabs: { itemColor: ADMIN_PALETTE.textMuted, titleFontSize: 14 },
        Modal: { titleFontSize: 18 },
        Card: { headerFontSize: 16 }
    }
};
