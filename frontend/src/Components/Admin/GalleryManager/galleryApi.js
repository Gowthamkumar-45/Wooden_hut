import { SITE_CONTENT } from '../../../constants/content';

export const API_BASE_URL = `${SITE_CONTENT.api.base}/api`;

// Matches validate_file_size in backend/products/models.py.
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = '10 MB';

// Turn a failed API response into one readable sentence. DRF returns either
// {"detail": "..."} or {"field": ["..."]}; a proxy in front of the server
// can also return plain HTML (e.g. 413 when a file is too big).
export const readError = async (res, fallback) => {
    if (res.status === 413) return `This file is too big. The maximum is ${MAX_UPLOAD_LABEL}.`;
    if (res.status === 401 || res.status === 403) return 'Your login has expired. Please log out and log in again.';
    try {
        const data = await res.json();
        if (typeof data?.detail === 'string') return data.detail;
        if (typeof data?.error === 'string') return data.error;
        const first = data && Object.values(data)[0];
        if (Array.isArray(first) && typeof first[0] === 'string') return first[0];
    } catch (err) {
        // not JSON — fall through to the generic message
    }
    return fallback;
};
