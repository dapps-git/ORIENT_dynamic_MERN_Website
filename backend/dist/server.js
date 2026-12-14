"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const db_1 = __importDefault(require("./config/db"));
const categoryRoutes_1 = __importDefault(require("./routes/categoryRoutes"));
const productRoutes_1 = __importDefault(require("./routes/productRoutes"));
const serviceRoutes_1 = __importDefault(require("./routes/serviceRoutes"));
const inquiryRoutes_1 = __importDefault(require("./routes/inquiryRoutes"));
const adminRoutes_1 = __importDefault(require("./routes/adminRoutes"));
const blogRoutes_1 = __importDefault(require("./routes/blogRoutes"));
const uploadRoutes_1 = __importDefault(require("./routes/uploadRoutes"));
const brandRoutes_1 = __importDefault(require("./routes/brandRoutes"));
const featuredProductRoutes_1 = __importDefault(require("./routes/featuredProductRoutes"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const AdminUser_1 = require("./models/AdminUser");
const Category_1 = require("./models/Category");
const Product_1 = require("./models/Product");
const FeaturedProduct_1 = require("./models/FeaturedProduct");
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Universal path normalization for cPanel / LiteSpeed / Phusion Passenger subfolders
app.use((req, _res, next) => {
    if (req.url === '/' || req.url === '/orient' || req.url === '/orient/') {
        req.url = '/';
    }
    else {
        const match = req.url.match(/(\/(?:api|health|admin|categories|products|featured-products|services|inquiries|blogs|upload|brands)(?:[\/?].*)?)$/i);
        if (match) {
            req.url = match[1];
        }
    }
    next();
});
// CORS configuration for orientenergyco.com, admin.orientenergyco.com, and local dev
const parseEnvOrigins = (value) => value
    ? value
        .split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean)
    : [];
const allowedOrigins = Array.from(new Set([
    'https://orientenergyco.com',
    'https://www.orientenergyco.com',
    'http://orientenergyco.com',
    'http://www.orientenergyco.com',
    'https://admin.orientenergyco.com',
    'http://admin.orientenergyco.com',
    'http://localhost:3000',
    'http://localhost:3001',
    ...parseEnvOrigins(process.env.CLIENT_URL),
    ...parseEnvOrigins(process.env.ADMIN_URL),
]));
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalizedOrigin)) {
            return callback(null, true);
        }
        return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'],
    allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization'],
    optionsSuccessStatus: 204,
};
app.use((0, cors_1.default)(corsOptions));
app.options('*', (0, cors_1.default)(corsOptions));
app.use(express_1.default.json({ limit: '20mb' }));
app.use(express_1.default.urlencoded({ extended: true }));
// Health checks - works at /, /health, /api, /api/health
const healthHandler = (_req, res) => {
    res.json({
        success: true,
        message: 'Orient Energy API is running 🚀',
        timestamp: new Date().toISOString()
    });
};
app.get('/', healthHandler);
app.get('/health', healthHandler);
app.get('/api', healthHandler);
app.get('/api/health', healthHandler);
// Routes - mounted on BOTH /api/* and /* so it works with any URL configuration
app.use('/api/categories', categoryRoutes_1.default);
app.use('/categories', categoryRoutes_1.default);
app.use('/api/products', productRoutes_1.default);
app.use('/products', productRoutes_1.default);
app.use('/api/services', serviceRoutes_1.default);
app.use('/services', serviceRoutes_1.default);
app.use('/api/inquiries', inquiryRoutes_1.default);
app.use('/inquiries', inquiryRoutes_1.default);
app.use('/api/admin', adminRoutes_1.default);
app.use('/admin', adminRoutes_1.default);
app.use('/api/blogs', blogRoutes_1.default);
app.use('/blogs', blogRoutes_1.default);
app.use('/api/upload', uploadRoutes_1.default);
app.use('/upload', uploadRoutes_1.default);
app.use('/api/brands', brandRoutes_1.default);
app.use('/brands', brandRoutes_1.default);
app.use('/api/featured-products', featuredProductRoutes_1.default);
app.use('/featured-products', featuredProductRoutes_1.default);
// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        requestedUrl: req.url,
        originalUrl: req.originalUrl,
        method: req.method
    });
});
// Auto-ensure default admin credentials exist and match environment variables
const ensureAdminUser = async () => {
    try {
        const adminEmail = (process.env.ADMIN_SEED_EMAIL || process.env.ADMIN_EMAIL || 'orient@adminpanel.com').toLowerCase();
        const adminPassword = process.env.ADMIN_SEED_PASSWORD || process.env.ADMIN_PASSWORD || 'orient@admin#1234';
        const existingAdmin = await AdminUser_1.AdminUser.findOne({ email: adminEmail });
        if (!existingAdmin) {
            const hashedPassword = await bcryptjs_1.default.hash(adminPassword, 12);
            await AdminUser_1.AdminUser.create({
                name: 'Orient Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin'
            });
            console.log(`[AUTH] 🛡️ Initial Admin user auto-seeded: ${adminEmail}`);
        }
        else {
            const isMatch = await bcryptjs_1.default.compare(adminPassword, existingAdmin.password);
            if (!isMatch) {
                existingAdmin.password = await bcryptjs_1.default.hash(adminPassword, 12);
                await existingAdmin.save();
                console.log(`[AUTH] 🛡️ Admin password synchronized with environment settings.`);
            }
        }
        console.log(`[AUTH] ✅ Admin account ready: ${adminEmail} (Credentials secured)`);
    }
    catch (error) {
        console.error('[AUTH] ⚠️ Note on admin user check:', error.message);
    }
};
const ensureDefaultCategoriesAndProducts = async () => {
    try {
        const defaultCats = [
            {
                name: 'Bearings',
                slug: 'bearings',
                headline: 'Industrial Bearings, Mechanical Seals & Pillow Block Units in Saudi Arabia',
                description: 'Orient Energy Trading Company supplies high-precision industrial bearings, ball bearings, spherical roller bearings, and pillow blocks across Saudi Arabia.',
                detailedDescriptions: [
                    'Orient Energy Trading Company supplies high-precision industrial ball and roller bearings across Saudi Arabia for oil & gas refineries, petrochemical plants, power utilities, marine installations, and heavy manufacturing.',
                ],
                image: '/categories/bearings.jpg',
                productRangeTitle: 'Product Range',
                productRange: [
                    'Deep Groove Ball Bearings & Angular Contact Bearings',
                    'Spherical & Tapered Roller Bearings',
                    'Pillow Block & Flange Mounted Bearing Units',
                    'Thrust Ball Bearings & Needle Roller Bearings',
                    'High-Temperature & High-Speed Bearing Grease',
                    'Mechanical Seals, Gaskets & Shaft O-Rings',
                ],
                applicationsTitle: 'Applications',
                applications: [
                    'Refinery Pumps & Process Turbines',
                    'Mining, Quarry & Aggregate Equipment',
                    'Automotive & Industrial Fleet Machinery',
                    'Manufacturing & Production Conveyor Systems',
                    'Power Plants & Compressor Stations',
                    'Offshore Drilling Rigs & Marine Deck Winches',
                ],
                order: 14,
                featured: true,
            },
            {
                name: 'Filters',
                slug: 'filters',
                headline: 'Industrial Hydraulic, Oil, Fuel & Air Filtration Systems in Saudi Arabia',
                description: 'Orient Energy Trading Company supplies high-efficiency industrial filters, hydraulic oil filters, heavy machinery fuel and air filters, suction strainers, and replacement cartridge elements across Saudi Arabia.',
                detailedDescriptions: [
                    'Our filtration division provides high-efficiency hydraulic oil filters, heavy machinery fuel and air filters, suction strainers, and replacement cartridge elements to guarantee peak equipment uptime.',
                ],
                image: '/categories/filters.jpg',
                productRangeTitle: 'Product Range',
                productRange: [
                    'Hydraulic Oil & Lube Return Line Filter Elements',
                    'Heavy Duty Air & Fuel Filtration Systems',
                    'Industrial Duplex & Simplex Basket Strainers',
                    'High-Pressure Hydraulic Filters',
                    'Suction Strainers & Breather Caps',
                    'Replacement Cartridge Elements',
                ],
                applicationsTitle: 'Applications',
                applications: [
                    'Heavy Earth-Moving & Construction Equipment',
                    'Oil & Gas Hydraulic Power Units (HPUs)',
                    'Diesel Generator Sets & Engines',
                    'Industrial Manufacturing Lubrication Systems',
                    'Marine Propulsion & Deck Machinery',
                ],
                order: 15,
                featured: true,
            },
        ];
        for (const cat of defaultCats) {
            const exists = await Category_1.Category.findOne({ slug: cat.slug });
            if (!exists) {
                await Category_1.Category.create(cat);
                console.log(`[CATEGORIES] 🏷️ Auto-seeded missing category: ${cat.name} (${cat.slug})`);
            }
        }
        const defaultProducts = [
            {
                title: 'Deep Groove Ball Bearing 6200 Series',
                slug: 'deep-groove-ball-bearing-6200-series',
                divisionSlug: 'bearings',
                categoryName: 'Ball Bearings',
                image: '/categories/bearings.jpg',
                images: ['/categories/bearings.jpg'],
                shortDescription: 'High-speed precision deep groove radial ball bearing with low friction torque for industrial machinery.',
                fullDescription: 'Orient Energy supplies high-precision single row deep groove ball bearings engineered for high radial and axial loads at extreme rotational speeds. Sourced from world-leading manufacturers including SKF, FAG, NSK, and TIMKEN, these bearings feature vacuum-degassed chrome steel (GCr15), optimized raceway geometry, and quiet C3 internal clearance.',
                features: [
                    'High Precision Chrome Steel (GCr15) Construction',
                    'Double Rubber Seals (2RS) or Metal Shields (ZZ)',
                    'Low Friction Torque and Quiet C3 Internal Clearance',
                    'Wide Operating Temperature: -30°C to +120°C',
                    'Pre-Lubricated with High-Performance Synthetic Grease',
                ],
                specifications: [
                    { label: 'Bore Diameter', value: '10 mm - 160 mm standard ISO series' },
                    { label: 'Dynamic Load Rating', value: 'Up to 198 kN' },
                    { label: 'Operating Temperature', value: '-30°C to +120°C continuous' },
                    { label: 'Cage Material', value: 'Pressed steel / Machined brass' },
                    { label: 'Sealing Options', value: 'Open, 2RS Dual Rubber Seals, ZZ Metal Shields' },
                ],
                innerSections: [
                    {
                        title: 'Precision Radial Raceways and High Speed Capability',
                        content: 'Engineered with uninterrupted deep raceway grooves that deliver superior dynamic load ratings and minimal rolling resistance. Essential for industrial electric motors, centrifugal process pumps, and heavy gearboxes operating across Saudi industrial facilities.',
                        image: '/categories/bearings.jpg',
                    },
                ],
                whatsappMessage: 'Hello Orient Energy, I am interested in inquiring about Deep Groove Ball Bearing 6200 Series.',
                inStock: true,
                isFeatured: true,
            },
            {
                title: 'Heavy Duty Pillow Block Bearing UCP Series',
                slug: 'heavy-duty-pillow-block-bearing-ucp-series',
                divisionSlug: 'bearings',
                categoryName: 'Pillow Blocks',
                image: '/categories/bearings.jpg',
                images: ['/categories/bearings.jpg'],
                shortDescription: 'Cast iron self-aligning pillow block mounted bearing unit with grease fitting for conveyor and drives.',
                fullDescription: 'Heavy-duty self-aligning pillow block bearing unit featuring an ASTM Class 30 gray cast iron housing (HT200) and a precision spherical chrome steel insert bearing. Features dual set screw shaft locking and a brass grease zerk fitting for convenient on-site relubrication in harsh quarry, mining, and manufacturing environments.',
                features: [
                    'Heavy Cast Iron Rigid Housing (HT200)',
                    'Self-Aligning Spherical Insert Bearing with Dual Set Screws',
                    'Brass Grease Zerk Nipple for Easy Relubrication',
                    'Dual Contact Rubber Flinger Dust Seals',
                    'High Shock and Vibration Resistance',
                ],
                specifications: [
                    { label: 'Shaft Diameter', value: '20 mm to 90 mm (Metric) / 3/4" to 3-1/2" (Inch)' },
                    { label: 'Housing Material', value: 'Cast Iron HT200 with anti-rust gray primer' },
                    { label: 'Locking Mechanism', value: 'Dual set screws at 120 offset' },
                    { label: 'Grease Fitting', value: 'Standard 1/4"-28 UNF brass zerk nipple' },
                ],
                innerSections: [
                    {
                        title: 'Self-Aligning Mounting and Flinger Dust Protection',
                        content: 'Accommodates up to ±2 degrees of initial mounting angular misalignment without binding. Heavy-duty cast iron foot pads absorb shock loads from belt-driven conveyors, aggregate sorting screens, and plant overhaul machinery.',
                        image: '/categories/bearings.jpg',
                    },
                ],
                whatsappMessage: 'Hello Orient Energy, I am interested in inquiring about Heavy Duty Pillow Block Bearing UCP Series.',
                inStock: true,
                isFeatured: true,
            },
            {
                title: 'High-Pressure Hydraulic Return Line Filter Element',
                slug: 'high-pressure-hydraulic-return-line-filter-element',
                divisionSlug: 'filters',
                categoryName: 'Hydraulic Filters',
                image: '/categories/filters.jpg',
                images: ['/categories/filters.jpg'],
                shortDescription: 'Microglass fiber hydraulic filter element for high-pressure fluid cleanliness in industrial systems.',
                fullDescription: 'High dirt-holding capacity inorganic microglass filter cartridge engineered to capture particulate contamination down to 3, 5, 10, or 25 microns absolute. Extensively multi-pass tested per ISO 16889 to protect proportional servo valves and hydrostatic pumps from abrasive wear.',
                features: [
                    'Multi-Layer Inorganic Microglass Depth Media',
                    'Beta Ratio Beta >= 1000 per ISO 16889 Multi-Pass Testing',
                    'Collapse Pressure Rating up to 210 Bar',
                    'Compatible with Petroleum Oils, Water Glycols and Synthetic Fluids',
                    'Zinc-Plated Steel End Caps with Buna-N O-Ring Seals',
                ],
                specifications: [
                    { label: 'Micron Rating', value: '3, 5, 10, or 25 micron absolute' },
                    { label: 'Beta Ratio', value: 'Beta >= 1000 per ISO 16889' },
                    { label: 'Collapse Pressure Rating', value: 'Up to 210 Bar' },
                    { label: 'Flow Direction', value: 'Outside-to-inside radial flow' },
                ],
                innerSections: [
                    {
                        title: 'Contamination Control for Severe Hydraulic Power Units',
                        content: 'Provides maximum fluid cleanliness in high-pressure oil & gas HPUs, offshore drilling rig iron roughnecks, and plastic injection molding machinery, preventing expensive downtime.',
                        image: '/categories/filters.jpg',
                    },
                ],
                whatsappMessage: 'Hello Orient Energy, I am interested in inquiring about High-Pressure Hydraulic Return Line Filter Element.',
                inStock: true,
                isFeatured: true,
            },
            {
                title: 'Heavy Industrial Machinery Air & Fuel Filter Assembly',
                slug: 'heavy-industrial-machinery-air-fuel-filter-assembly',
                divisionSlug: 'filters',
                categoryName: 'Air & Fuel Filters',
                image: '/categories/filters.jpg',
                images: ['/categories/filters.jpg'],
                shortDescription: 'Dual-stage intake air and diesel fuel water separator assembly for heavy industrial engines.',
                fullDescription: 'Heavy-duty filtration assembly designed for diesel generator sets, heavy earth-moving equipment, and marine propulsion engines. Combines radial seal air filtration with high-efficiency water-separating diesel fuel filtration to ensure clean combustion in dusty desert operations.',
                features: [
                    'Radial Seal Polyurethane Air End Caps',
                    'Hydrophobic Water Separating Cellulose Media (>= 98% Water Stripping)',
                    'High Particle Separation Efficiency >= 99.9%',
                    'Corrosion-Resistant Coated Steel Housing with Self-Venting Drain',
                    'Spin-On Design for Fast Maintenance Turnarounds',
                ],
                specifications: [
                    { label: 'Air Flow Capacity', value: 'Up to 1200 CFM' },
                    { label: 'Water Separation Efficiency', value: '>= 98% per SAE J1488' },
                    { label: 'Operating Temperature', value: '-40C to +110C' },
                    { label: 'Bowl Material', value: 'Clear impact-resistant polycarbonate with drain valve' },
                ],
                innerSections: [
                    {
                        title: 'Desert Dust and Moisture Protection for Heavy Engines',
                        content: 'Specially engineered for extreme Middle East operating conditions where fine silica sand and fuel storage condensation threaten diesel fuel injectors and cylinder liners.',
                        image: '/categories/filters.jpg',
                    },
                ],
                whatsappMessage: 'Hello Orient Energy, I am interested in inquiring about Heavy Industrial Machinery Air & Fuel Filter Assembly.',
                inStock: true,
                isFeatured: true,
            },
        ];
        for (const prod of defaultProducts) {
            const exists = await Product_1.Product.findOne({ slug: prod.slug });
            if (!exists) {
                const cat = await Category_1.Category.findOne({ slug: prod.divisionSlug });
                await Product_1.Product.create({
                    ...prod,
                    category: cat ? cat._id : undefined,
                });
                console.log(`[PRODUCTS] 📦 Auto-seeded missing product: ${prod.title} (${prod.slug})`);
            }
        }
    }
    catch (error) {
        console.error('[CATEGORIES/PRODUCTS] ⚠️ Auto-seed note:', error.message);
    }
};
const ensureDefaultFeaturedProducts = async () => {
    try {
        const existingCount = await FeaturedProduct_1.FeaturedProduct.countDocuments();
        if (existingCount > 0)
            return;
        const defaults = [
            {
                title: 'Ringers Heavy Duty Impact Safety Gloves',
                slug: 'ringers-heavy-duty-impact-safety-gloves',
                sku: 'OETC-FP-RINGERS',
                categoryName: 'PPE & Safety Equipment',
                image: '/products/ringers-impact-gloves.jpg',
                images: ['/products/ringers-impact-gloves.jpg'],
                shortDescription: 'Heavy-duty impact and cut-resistant industrial safety gloves engineered for oil & gas, drilling rigs, and mechanical maintenance.',
                fullDescription: 'Ringers Heavy Duty Impact Safety Gloves deliver superior TPR (Thermoplastic Rubber) impact protection across knuckles, fingers, and thumb pinch zones. Designed for harsh Saudi Arabian oilfield, petrochemical, and offshore marine operations with high-visibility coloring and oil-resistant palm grip.',
                features: [
                    'ANSI/ISEA 138 Level 2 Impact Protection on Knuckles & Fingers',
                    'High-Visibility Yellow & Black Design for Rig Safety',
                    'Oil & Fluid Resistant Synthetic Leather Palm',
                    'Reinforced Thumb Crotch & Extended Neoprene Cuff',
                ],
                order: 1,
                seoTitle: 'Ringers Heavy Duty Impact Safety Gloves | PPE Supplier Saudi Arabia — Orient Energy',
                metaDescription: 'Buy Ringers Heavy Duty Impact Safety Gloves in Saudi Arabia from Orient Energy Trading Company. ANSI-rated oilfield impact protection for drilling & industrial teams.',
                focusKeyword: 'Ringers Heavy Duty Impact Safety Gloves Saudi Arabia',
                secondaryKeywords: ['impact safety gloves', 'oilfield PPE Saudi Arabia', 'Ringers gloves Dammam', 'Orient Energy PPE'],
                imageAlt: 'Ringers Heavy Duty Impact Safety Gloves — Orient Energy Trading Company',
                imageTitle: 'Ringers Heavy Duty Impact Safety Gloves',
                canonicalUrl: 'https://orientenergyco.com/featured-product/ringers-heavy-duty-impact-safety-gloves',
            },
            {
                title: 'DuPont Tyvek Protective Chemical Coveralls',
                slug: 'dupont-tyvek-protective-chemical-coveralls',
                sku: 'OETC-FP-TYVEK',
                categoryName: 'PPE & Safety Equipment',
                image: '/products/tyvek-protective-coverall.jpg',
                images: ['/products/tyvek-protective-coverall.jpg'],
                shortDescription: 'Lightweight, breathable DuPont Tyvek chemical and particulate barrier coveralls for refinery, painting, and hazardous maintenance.',
                fullDescription: 'DuPont Tyvek Protective Chemical Coveralls provide an inherent barrier against hazardous fine particles, liquid chemical splashes, and industrial aerosols. Ideal for petrochemical turnarounds, tank cleaning, and industrial coating operations across Saudi Arabia.',
                features: [
                    'Type 5 & Type 6 Certified Chemical & Particulate Barrier',
                    'Breathable Flash-Spun High-Density Polyethylene Fabric',
                    'Elasticated Hood, Wrists, Waist & Ankles for Secure Seal',
                    'Low-Linting & Antistatic Treated Surface (EN 1149-5)',
                ],
                order: 2,
                seoTitle: 'DuPont Tyvek Protective Chemical Coveralls | Industrial PPE Saudi Arabia — Orient Energy',
                metaDescription: 'Procure genuine DuPont Tyvek Protective Chemical Coveralls from Orient Energy in Saudi Arabia. Type 5/6 certified coveralls for oil & gas and industrial maintenance.',
                focusKeyword: 'DuPont Tyvek Protective Chemical Coveralls Saudi Arabia',
                secondaryKeywords: ['Tyvek coveralls', 'chemical protective suit', 'industrial PPE supplier Al Khobar'],
                imageAlt: 'DuPont Tyvek Protective Chemical Coveralls — Orient Energy',
                imageTitle: 'DuPont Tyvek Protective Chemical Coveralls',
                canonicalUrl: 'https://orientenergyco.com/featured-product/dupont-tyvek-protective-chemical-coveralls',
            },
            {
                title: 'Aluminium Camlock Type E',
                slug: 'aluminium-camlock-type-e',
                sku: 'OETC-FP-CAMLOCK-E',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/camlock-type-e.png',
                images: ['/uploads/camlock-type-e.png'],
                shortDescription: 'Precision die-cast aluminium Type E camlock quick coupling (male adapter x hose shank) for industrial fluid transfer.',
                fullDescription: 'Aluminium Camlock Type E couplings feature a male cam-and-groove adapter on one end and a serrated hose barb shank on the other. Engineered per A-A-59326 (MIL-C-27487) for fast, leak-free hose connections in fuel, water, chemical, and oilfield transfer lines.',
                features: [
                    'Gravity-Cast & CNC-Machined Aluminium Alloy Body',
                    'Male Adapter x Serrated Hose Shank Configuration',
                    'Interchangeable per A-A-59326 / MIL-C-27487 Standards',
                    'Available Sizes: 1/2" to 6" Industrial Bore',
                ],
                order: 3,
                seoTitle: 'Aluminium Camlock Type E Coupling | Pipe Fittings Saudi Arabia — Orient Energy',
                metaDescription: 'Supply of Aluminium Camlock Type E male adapter x hose shank couplings in Saudi Arabia by Orient Energy. Certified quick-disconnect couplings for industrial hoses.',
                focusKeyword: 'Aluminium Camlock Type E Saudi Arabia',
                secondaryKeywords: ['camlock coupling type E', 'hose shank adapter', 'aluminium camlock Saudi Arabia'],
                imageAlt: 'Aluminium Camlock Type E Coupling — Orient Energy',
                imageTitle: 'Aluminium Camlock Type E',
                canonicalUrl: 'https://orientenergyco.com/featured-product/aluminium-camlock-type-e',
            },
            {
                title: 'Aluminium Camlock Type D',
                slug: 'aluminium-camlock-type-d',
                sku: 'OETC-FP-CAMLOCK-D',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/camlock-type-d.png',
                images: ['/uploads/camlock-type-d.png'],
                shortDescription: 'Heavy-duty aluminium Type D camlock coupling (female coupler x female NPT/BSP thread) with stainless steel cam arms.',
                fullDescription: 'Aluminium Camlock Type D features a female quick-disconnect coupler with dual locking cam levers and a female threaded port. Built for reliable, tool-free connection to male pipes, manifolds, and pump outlets in industrial fluid handling.',
                features: [
                    'Female Coupler x Female NPT/BSP Threaded Port',
                    'Corrosion-Resistant Stainless Steel Cam Arms & Safety Pins',
                    'Buna-N (NBR) Oil-Resistant Gasket Standard',
                    'Working Pressure up to 250 PSI (Size Dependent)',
                ],
                order: 4,
                seoTitle: 'Aluminium Camlock Type D Coupler | Industrial Fittings Saudi Arabia — Orient Energy',
                metaDescription: 'Order Aluminium Camlock Type D female coupler x female thread fittings from Orient Energy Trading Company in Saudi Arabia.',
                focusKeyword: 'Aluminium Camlock Type D Saudi Arabia',
                secondaryKeywords: ['camlock type D', 'female camlock coupler', 'pipe fittings Dammam'],
                imageAlt: 'Aluminium Camlock Type D Coupling — Orient Energy',
                imageTitle: 'Aluminium Camlock Type D',
                canonicalUrl: 'https://orientenergyco.com/featured-product/aluminium-camlock-type-d',
            },
            {
                title: 'Aluminium Camlock Type B',
                slug: 'aluminium-camlock-type-b',
                sku: 'OETC-FP-CAMLOCK-B',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/camlock-type-b.png',
                images: ['/uploads/camlock-type-b.png'],
                shortDescription: 'Aluminium Type B camlock coupling (female coupler x male NPT/BSP thread) for quick manifold and tank connections.',
                fullDescription: 'Aluminium Camlock Type B combines a female cam-and-groove coupler with a male threaded end, allowing direct installation onto female-threaded valves, tanks, and pump ports for rapid hose hookup.',
                features: [
                    'Female Coupler x Male NPT/BSP Threaded End',
                    'Lightweight High-Strength Aluminium Alloy Construction',
                    'Positive Locking Cam Arms with Pull Rings',
                    'Compliant with A-A-59326 Interchangeability Standards',
                ],
                order: 5,
                seoTitle: 'Aluminium Camlock Type B Coupler | Quick Couplings Saudi Arabia — Orient Energy',
                metaDescription: 'Buy Aluminium Camlock Type B female coupler x male thread couplings from Orient Energy in Saudi Arabia for oilfield and industrial fluid systems.',
                focusKeyword: 'Aluminium Camlock Type B Saudi Arabia',
                secondaryKeywords: ['camlock type B', 'cam and groove coupler', 'industrial hose couplings'],
                imageAlt: 'Aluminium Camlock Type B Coupling — Orient Energy',
                imageTitle: 'Aluminium Camlock Type B',
                canonicalUrl: 'https://orientenergyco.com/featured-product/aluminium-camlock-type-b',
            },
            {
                title: 'Aluminium Camlock Type A',
                slug: 'aluminium-camlock-type-a',
                sku: 'OETC-FP-CAMLOCK-A',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/camlock-type-a.png',
                images: ['/uploads/camlock-type-a.png'],
                shortDescription: 'Aluminium Type A camlock adapter (male adapter x female NPT/BSP thread) for industrial piping and hose assemblies.',
                fullDescription: 'Aluminium Camlock Type A features a precision-machined male adapter groove paired with a female threaded port. Widely used on tank outlets, process manifolds, and loading arms across Saudi industrial sites.',
                features: [
                    'Male Camlock Adapter x Female NPT/BSP Thread',
                    'Precision Machined Groove for Leak-Free Sealing',
                    'High Resistance to Corrosion & Mechanical Wear',
                    'Available in 1/2" through 6" Nominal Sizes',
                ],
                order: 6,
                seoTitle: 'Aluminium Camlock Type A Adapter | Pipe Fittings Saudi Arabia — Orient Energy',
                metaDescription: 'Procure Aluminium Camlock Type A male adapter x female thread fittings from Orient Energy Trading Company across Saudi Arabia.',
                focusKeyword: 'Aluminium Camlock Type A Saudi Arabia',
                secondaryKeywords: ['camlock type A', 'male camlock adapter', 'industrial pipe fittings'],
                imageAlt: 'Aluminium Camlock Type A Coupling — Orient Energy',
                imageTitle: 'Aluminium Camlock Type A',
                canonicalUrl: 'https://orientenergyco.com/featured-product/aluminium-camlock-type-a',
            },
            {
                title: 'Aluminum Camlock Couplings',
                slug: 'aluminum-camlock-couplings',
                sku: 'OETC-FP-CAMLOCK-SET',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/aluminumcamlock.webp',
                images: ['/uploads/aluminumcamlock.webp'],
                shortDescription: 'Complete range of Aluminum Camlock Couplings (Types A, B, C, D, E, F, DC, DP) for industrial hose and pipeline transfer.',
                fullDescription: 'Orient Energy supplies a complete lineup of Aluminum Camlock Quick-Disconnect Couplings (Types A through F, Dust Caps & Dust Plugs) manufactured for petrochemical, water treatment, fuel delivery, and oilfield mud transfer.',
                features: [
                    'Full Range: Types A, B, C, D, E, F, DC & DP',
                    'Stainless Steel Cam Levers, Rings & Locking Pins',
                    'Available with NBR, EPDM, or Viton Seal Gaskets',
                    'Zero-Tool Quick Connect & Disconnect Operation',
                ],
                order: 7,
                seoTitle: 'Aluminum Camlock Couplings Full Range | Saudi Arabia — Orient Energy',
                metaDescription: 'Complete range of Aluminum Camlock Couplings Types A-F, DC & DP supplied by Orient Energy Trading Company in Saudi Arabia.',
                focusKeyword: 'Aluminum Camlock Couplings Saudi Arabia',
                secondaryKeywords: ['camlock couplings', 'quick disconnect hose fittings', 'Orient Energy fittings'],
                imageAlt: 'Aluminum Camlock Couplings — Orient Energy Trading Company',
                imageTitle: 'Aluminum Camlock Couplings',
                canonicalUrl: 'https://orientenergyco.com/featured-product/aluminum-camlock-couplings',
            },
            {
                title: 'Industrial Butterfly Valve',
                slug: 'butterfly-valve',
                sku: 'OETC-FP-BFVALVE',
                categoryName: 'Pipe Fittings and Flanges',
                image: '/uploads/butterflyvalve.jpg',
                images: ['/uploads/butterflyvalve.jpg'],
                shortDescription: 'Wafer & lug type industrial butterfly valve with stainless steel disc and resilient EPDM/PTFE seat for flow isolation.',
                fullDescription: 'High-performance Industrial Butterfly Valve engineered for bidirectional bubble-tight shut-off in water treatment, HVAC, oil & gas utility, and process piping systems. Features epoxy-coated ductile iron body and precision-machined CF8M stainless steel disc.',
                features: [
                    'Ductile Iron Body with Fusion-Bonded Epoxy Coating',
                    'ASTM A351 CF8M (316SS) Corrosion-Resistant Disc',
                    'EPDM / PTFE Resilient Seat for Bubble-Tight Shut-Off',
                    'ISO 5211 Top Flange for Lever, Gear, or Actuator Mounting',
                ],
                order: 8,
                seoTitle: 'Industrial Butterfly Valve | Wafer & Lug Valves Saudi Arabia — Orient Energy',
                metaDescription: 'Order Industrial Butterfly Valves (SS316 Disc, EPDM/PTFE Seat) from Orient Energy Trading Company in Saudi Arabia for process & utility piping.',
                focusKeyword: 'Industrial Butterfly Valve Saudi Arabia',
                secondaryKeywords: ['wafer butterfly valve', 'SS316 disc butterfly valve', 'industrial valves Al Khobar'],
                imageAlt: 'Industrial Butterfly Valve — Orient Energy Trading Company',
                imageTitle: 'Industrial Butterfly Valve',
                canonicalUrl: 'https://orientenergyco.com/featured-product/butterfly-valve',
            },
        ];
        await FeaturedProduct_1.FeaturedProduct.insertMany(defaults);
        console.log(`[FEATURED PRODUCTS] ⭐ Auto-seeded ${defaults.length} default featured products.`);
    }
    catch (error) {
        console.error('[FEATURED PRODUCTS] ⚠️ Auto-seed note:', error.message);
    }
};
// Start listening immediately
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    (0, db_1.default)()
        .then(async () => {
        await ensureAdminUser();
        await ensureDefaultCategoriesAndProducts();
        await ensureDefaultFeaturedProducts();
    })
        .catch((err) => {
        console.error('MongoDB connection error:', err);
    });
});
exports.default = app;
