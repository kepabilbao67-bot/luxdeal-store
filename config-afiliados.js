/**
 * CONFIGURACION DE AFILIADOS - LUXDEAL
 * =====================================
 *
 * SOLO TIENES QUE TOCAR EL BLOQUE "TUS IDS" DE AQUI ABAJO.
 * Todos los botones de la web ("Verificar en...", "Comprar en...", la oferta
 * del dia y la lista de favoritos) sacan su enlace de este archivo.
 *
 * Mientras un ID este vacio, el enlace sigue funcionando (lleva a la tienda),
 * pero no cobras comision por esa tienda. En cuanto pegas tu ID, empiezas a cobrar.
 *
 * Como conseguir cada ID: ver GUIA-AFILIADOS.md
 */

// ===================== TUS IDS =====================
const MIS_IDS_AFILIADO = {
    // Amazon Afiliados (https://afiliados.amazon.es) -> tu "ID de seguimiento", ej: 'tutienda-21'
    amazonTag: '',

    // Awin (https://www.awin.com/es/afiliados) -> tu "Publisher ID", solo numeros, ej: '1234567'
    // Sirve para Zalando, El Corte Ingles y Bodeboca, siempre que te acepten en cada programa.
    awinPublisherId: '',
};
// ===================================================

const AFFILIATE_CONFIG = {

    amazon: {
        tag: MIS_IDS_AFILIADO.amazonTag.trim(),
        domain: 'www.amazon.es',
        // Busqueda en Amazon con tu tag: nunca da pagina rota y cobras por
        // cualquier cosa que el cliente compre en las 24 h siguientes.
        searchLink(query) {
            const url = `https://${this.domain}/s?k=${encodeURIComponent(query)}`;
            return this.tag ? `${url}&tag=${encodeURIComponent(this.tag)}` : url;
        }
    },

    awin: {
        affiliateId: MIS_IDS_AFILIADO.awinPublisherId.trim(),
        // ID de anunciante (mid) de cada tienda en Awin. Comprueba el tuyo en el
        // panel de Awin al ser aceptado; si cambia, actualizalo aqui.
        // Deja mid vacio si la tienda no esta en Awin o aun no te han aceptado.
        programs: {
            zalando:       { mid: '11825' },
            elcorteingles: { mid: '23243' },
            bodeboca:      { mid: '' },
        },
        wrap(programKey, destinationUrl) {
            const program = this.programs[programKey];
            if (!this.affiliateId || !program || !program.mid) return destinationUrl;
            return `https://www.awin1.com/cread.php?awinmid=${program.mid}&awinaffid=${this.affiliateId}&ued=${encodeURIComponent(destinationUrl)}`;
        }
    }
};

// Pagina de busqueda de cada tienda (asi el enlace no se rompe si cambia la ficha del producto)
const STORE_SEARCH = {
    amazon:        q => AFFILIATE_CONFIG.amazon.searchLink(q),
    zalando:       q => AFFILIATE_CONFIG.awin.wrap('zalando', `https://www.zalando.es/catalogo/?q=${encodeURIComponent(q)}`),
    elcorteingles: q => AFFILIATE_CONFIG.awin.wrap('elcorteingles', `https://www.elcorteingles.es/search-nwx/1/?s=${encodeURIComponent(q)}`),
    sephora:       q => `https://www.sephora.es/buscar?q=${encodeURIComponent(q)}`,
    bodeboca:      q => AFFILIATE_CONFIG.awin.wrap('bodeboca', 'https://www.bodeboca.com/'),
};

// ===== QUE BUSCA CADA PRODUCTO Y EN QUE TIENDA =====
// La clave es el numero de producto (data-product="N" en index.html, dNNN en daily-deals-engine.js)
const PRODUCT_AFFILIATE_LINKS = {
    '1':  { store: 'amazon',        query: 'Nike Air Max 90 Premium' },
    '2':  { store: 'elcorteingles', query: 'jamon iberico Cinco Jotas 5J' },
    '3':  { store: 'amazon',        query: 'Sony WH-1000XM5' },
    '4':  { store: 'sephora',       query: 'Dior Sauvage eau de toilette' },
    '5':  { store: 'zalando',       query: 'Polo Ralph Lauren classic fit' },
    '6':  { store: 'bodeboca',      query: 'Vega Sicilia Valbuena 5' },
    '7':  { store: 'amazon',        query: 'Dyson V15 Detect Absolute' },
    '8':  { store: 'amazon',        query: 'Apple AirPods Pro 2 USB-C' },
    '9':  { store: 'elcorteingles', query: 'La Mer Creme de la Mer 60ml' },
    '10': { store: 'amazon',        query: 'Samsung Galaxy S24 Ultra 256GB' },
    '11': { store: 'zalando',       query: 'adidas Ultraboost Light' },
    '12': { store: 'amazon',        query: 'Le Creuset cocotte hierro fundido 26 cm' },
    '13': { store: 'amazon',        query: 'aceite oliva virgen extra cosecha temprana 5 litros' },
    '14': { store: 'amazon',        query: 'Bose QuietComfort Ultra auriculares' },
    '15': { store: 'sephora',       query: 'Tom Ford Black Orchid eau de parfum' },
};

const LUXDEAL_FALLBACK_URL = '#ofertas';

/** Enlace de afiliado de un producto. Acepta '7', 7 o 'd007'. */
function getAffiliateLink(productId) {
    const key = String(parseInt(String(productId).replace(/^d/, ''), 10));
    const product = PRODUCT_AFFILIATE_LINKS[key];
    if (!product || !STORE_SEARCH[product.store]) return LUXDEAL_FALLBACK_URL;
    return STORE_SEARCH[product.store](product.query);
}

/** Busca el producto por nombre (lo usa la lista de favoritos). */
function getAffiliateLinkByName(name) {
    if (typeof productData === 'object') {
        const id = Object.keys(productData).find(k => productData[k].name === name);
        if (id) return getAffiliateLink(id);
    }
    const cards = document.querySelectorAll('.product-card');
    for (const card of cards) {
        const h3 = card.querySelector('h3');
        if (h3 && h3.textContent.trim() === name) return getAffiliateLink(card.dataset.product);
    }
    return AFFILIATE_CONFIG.amazon.searchLink(name);
}

/** Pone el enlace correcto en todos los "Verificar en..." de las tarjetas. */
function initAffiliateLinks() {
    document.querySelectorAll('.product-card').forEach(card => {
        const link = card.querySelector('.verify-link');
        if (link && card.dataset.product) {
            link.href = getAffiliateLink(card.dataset.product);
            link.rel = 'sponsored noopener';
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAffiliateLinks);
} else {
    initAffiliateLinks();
}
