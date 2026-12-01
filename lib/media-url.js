// Photos, videos and brochures are plain files inside the site (public/projects/<project>/...).
// The small thumbnail of a photo is the same name with "_t" before the extension.
export const thumbName = (file) => file.replace(/\.(webp|jpg)$/, '_t.$1');
export const mediaUrl = (file) => file;
export const thumbUrl = (file) => thumbName(file);
/** The brochure is on the same site, so the browser can save it directly (<a download>). */
export const downloadUrl = (file) => file;
