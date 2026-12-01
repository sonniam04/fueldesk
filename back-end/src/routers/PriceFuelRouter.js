const express = require('express');
const router = express.Router();
const axios = require('axios');
const cheerio = require('cheerio');

const SOURCE_URL = 'https://gasprice.kapook.com/gasprice.php';
// Thai product names on the source page -> keys the front-end expects
const NAMES = {
    'แก๊สโซฮอล์ 95': 'gasohol95',
    'แก๊สโซฮอล์ 91': 'gasohol91',
    'แก๊สโซฮอล์ E20': 'E20',
    'แก๊สโซฮอล์ E85': 'E85',
};

// Today's PTT prices, matched by product name so a change in list order can't mix them up
async function scrapeGasPrice() {
    const { data } = await axios.get(SOURCE_URL, { timeout: 8000 });
    const $ = cheerio.load(data);
    const prices = {};
    $('#brand-ptt li').each((i, li) => {
        const name = $(li).find('p').first().text().trim();
        const price = parseFloat($(li).find('p.tabular-nums').first().text());
        if (NAMES[name] && !Number.isNaN(price)) prices[NAMES[name]] = price;
    });
    return prices;
}

let cache = { at: 0, prices: null };
const CACHE_MS = 30 * 60 * 1000;

router.get('/apiPriceFuel', async (req, res) => {
    try {
        if (!cache.prices || Date.now() - cache.at > CACHE_MS) {
            const prices = await scrapeGasPrice();
            const missing = Object.values(NAMES).filter((k) => prices[k] === undefined);
            if (missing.length) throw new Error(`missing ${missing.join(', ')} - page layout changed?`);
            cache = { at: Date.now(), prices };
        }
        res.json(cache.prices);
    } catch (error) {
        // the reference site is third-party: never let it crash or hang the request
        console.error('PTT price scrape failed:', error.message);
        res.status(502).json({ message: 'Reference prices unavailable' });
    }
});

module.exports = router;
