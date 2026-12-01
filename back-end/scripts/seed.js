// Seed demo users, prices and ~2 weeks of sales into the DB named in .env (mongoUrl).
// Usage: npm run seed            -> adds demo data only if the DB has no users
//        npm run seed -- --reset -> wipes users, prices and sales first
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/UserModel');
const Price = require('../src/models/priceFuelModel') // defines the 'Price' model;
const Finance = require('../src/models/financeModel');

const PRICES = { gasohol95: 35.05, gasohol91: 34.68, gasoholE85: 32.39, gasoholE20: 30.95 };
const FUELS = [
    { key: 'gasohol95', weight: 4 },
    { key: 'gasohol91', weight: 3 },
    { key: 'gasoholE20', weight: 2 },
    { key: 'gasoholE85', weight: 1 },
];
const PAYMENTS = ['Cash', 'Cash', 'Banking', 'Banking', 'CreditCard'];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const weighted = () => {
    const total = FUELS.reduce((s, f) => s + f.weight, 0);
    let r = Math.random() * total;
    return FUELS.find((f) => (r -= f.weight) < 0);
};

function salesFor(day, count, untilNow) {
    const sales = [];
    for (let i = 0; i < count; i++) {
        const t = new Date(day);
        t.setHours(6 + Math.floor(Math.random() * 16), Math.floor(Math.random() * 60));
        if (untilNow && t > new Date()) continue;
        const fuel = weighted();
        const baht = pick([100, 200, 300, 500, 500, 700, 1000, 1500]);
        sales.push({
            typeFuel: fuel.key,
            price: baht,
            fuelAmount: (baht / PRICES[fuel.key]).toFixed(2),
            paymentMethod: pick(PAYMENTS),
            transactionDate: t,
        });
    }
    return sales;
}

(async () => {
    await mongoose.connect(process.env.mongoUrl);
    const reset = process.argv.includes('--reset');
    if (!reset && (await User.countDocuments()) > 0) {
        console.log('DB already has users - skipping. Use "npm run seed -- --reset" to start over.');
        return mongoose.disconnect();
    }
    if (reset) await Promise.all([User.deleteMany({}), Price.deleteMany({}), Finance.deleteMany({})]);

    await User.insertMany([
        { username: 'manager', password: 'manager123', name: 'Demo Manager', position: 'Manager' },
        { username: 'cashier', password: 'cashier123', name: 'Demo Cashier', position: 'Cashier' },
    ]);
    await Price.create(PRICES);

    const sales = [];
    for (let d = 13; d >= 0; d--) {
        const day = new Date();
        day.setDate(day.getDate() - d);
        day.setHours(0, 0, 0, 0);
        sales.push(...salesFor(day, 25 + Math.floor(Math.random() * 20), d === 0));
    }
    await Finance.insertMany(sales);
    console.log(`Seeded 2 users, prices and ${sales.length} sales into ${mongoose.connection.name}`);
    await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
