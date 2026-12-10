/**
 * data/assetsBundle.js – Valfritt paket med bilder som data-URI:er.
 *
 * Behövs normalt inte: spelet laddar bilderna direkt ur assets/ med vanliga
 * <img>, vilket fungerar både via file:// och via en webbserver. Paketet är
 * till för den som vill leverera spelet som färre filer.
 *
 * Format: nyckeln är sökvägen under assets/ (med eller utan .png), värdet en
 * data-URI. En bild som finns här används före filen i assets/.
 *
 *   window.ASSET_BUNDLE = {
 *     'heroes/aldric_sprite': 'data:image/png;base64,iVBORw0KGgo...',
 *     'tiles/grass.png': 'data:image/png;base64,...',
 *   };
 */
window.ASSET_BUNDLE = window.ASSET_BUNDLE || {};
