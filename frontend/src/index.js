import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './theme.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { SITE_CONTENT } from './constants/content';
import { CURRENT_SITE } from './constants/sites';

// index.html is shared by both storefronts, so the colour theme (theme.css),
// tab title, description, icon and home-screen manifest are set here for
// whichever one this domain serves.
document.documentElement.dataset.site = CURRENT_SITE.id;
document.title = `${SITE_CONTENT.brand.name} | Premium Handcrafted Teakwood Furniture`;
document.querySelector('meta[name="description"]')?.setAttribute(
  'content',
  `${SITE_CONTENT.brand.fullName} offers custom, handcrafted premium teakwood furniture. Explore our luxury sofa sets, dining tables, beds, pooja units, and bespoke home decor.`
);
document.querySelector('link[rel="icon"]')?.setAttribute('href', SITE_CONTENT.logo.header);
document.querySelector('link[rel="manifest"]')?.setAttribute('href', CURRENT_SITE.manifest);
if (CURRENT_SITE.fontStylesheet) {
  const fonts = document.createElement('link');
  fonts.rel = 'stylesheet';
  fonts.href = CURRENT_SITE.fontStylesheet;
  document.head.appendChild(fonts);
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
