// Tailwind v4 runs only on stylesheets that import it (the dashboard's); the site's plain CSS passes through
const config = { plugins: { '@tailwindcss/postcss': {} } };
export default config;
