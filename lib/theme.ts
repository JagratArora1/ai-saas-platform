// Theme handling without a package. <html> is rendered with the `dark` class
// (the app is dark-first); this script runs before the first paint and
// removes it when the visitor picked the light theme, so there is no flash.

export const THEME_STORAGE_KEY = "infini-theme";

export type Theme = "light" | "dark";

export const themeInitScript = `(function(){try{if(localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY,
)})==="light"){document.documentElement.classList.remove("dark")}}catch(e){}})();`;
