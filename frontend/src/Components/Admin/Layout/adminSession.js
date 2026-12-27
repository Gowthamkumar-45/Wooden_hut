// Shared by the sidebar and the top bar.

export const logoutAdmin = () => {
    sessionStorage.clear();
    localStorage.clear();
    window.location.href = '/';
};

// Open the storefront in a new tab without it counting as a visitor.
export const previewStore = (path = '/') => {
    localStorage.setItem('admin_preview', 'true');
    window.open(`${path}${path.includes('?') ? '&' : '?'}preview=true`, '_blank');
};
