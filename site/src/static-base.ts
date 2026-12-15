// Runs before anything calls staticFile(): Remotion builds the URLs of fonts and sounds from this
// base, so the site also works under a subpath such as /clapy/ on GitHub Pages.
window.remotion_staticBase = import.meta.env.BASE_URL.replace(/\/$/, "");
