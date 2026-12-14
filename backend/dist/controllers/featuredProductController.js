"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteFeaturedProduct = exports.updateFeaturedProduct = exports.createFeaturedProduct = exports.getFeaturedProductBySlug = exports.getFeaturedProducts = void 0;
const FeaturedProduct_1 = require("../models/FeaturedProduct");
const toSlug = (text) => text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
const getFeaturedProducts = async (req, res) => {
    try {
        const includeAll = req.query.all === 'true';
        const query = includeAll ? {} : { isActive: { $ne: false } };
        const baseQuery = FeaturedProduct_1.FeaturedProduct.find(query).sort({ order: 1, createdAt: -1 });
        if (!includeAll) {
            baseQuery.select('title slug categoryName image imageAlt order');
            res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
        }
        const products = await baseQuery.lean();
        res.json({ success: true, data: products });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getFeaturedProducts = getFeaturedProducts;
const getFeaturedProductBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        const product = await FeaturedProduct_1.FeaturedProduct.findOne({ slug: slug.toLowerCase() }).lean();
        if (!product) {
            return res.status(404).json({ success: false, message: 'Featured product not found' });
        }
        const relatedProducts = await FeaturedProduct_1.FeaturedProduct.find({
            _id: { $ne: product._id },
            isActive: { $ne: false },
        })
            .sort({ order: 1, createdAt: -1 })
            .limit(4)
            .select('title slug image images categoryName shortDescription imageAlt')
            .lean();
        res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=60');
        res.json({
            success: true,
            data: {
                ...product,
                relatedProducts,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getFeaturedProductBySlug = getFeaturedProductBySlug;
const createFeaturedProduct = async (req, res) => {
    try {
        const { title, slug } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ success: false, message: 'Title is required' });
        }
        const cleanSlug = (slug && slug.trim() ? toSlug(slug) : toSlug(title)) || `featured-${Date.now()}`;
        const existing = await FeaturedProduct_1.FeaturedProduct.findOne({ slug: cleanSlug });
        if (existing) {
            return res.status(400).json({ success: false, message: 'A featured product with this slug already exists' });
        }
        const images = Array.isArray(req.body.images)
            ? req.body.images.filter(Boolean)
            : req.body.image
                ? [req.body.image]
                : [];
        const primaryImage = req.body.image || images[0] || '/categories/all-fittings.jpeg';
        const secKeywords = Array.isArray(req.body.secondaryKeywords)
            ? req.body.secondaryKeywords
            : typeof req.body.secondaryKeywords === 'string'
                ? req.body.secondaryKeywords.split(',').map((s) => s.trim()).filter(Boolean)
                : [];
        const item = new FeaturedProduct_1.FeaturedProduct({
            title: title.trim(),
            slug: cleanSlug,
            sku: req.body.sku?.trim() || `OETC-FP-${cleanSlug.toUpperCase().slice(0, 8)}`,
            categoryName: req.body.categoryName?.trim() || 'Industrial Equipment',
            shortDescription: req.body.shortDescription || '',
            fullDescription: req.body.fullDescription || '',
            features: Array.isArray(req.body.features) ? req.body.features : [],
            specifications: Array.isArray(req.body.specifications) ? req.body.specifications : [],
            image: primaryImage,
            images: images.length > 0 ? images : [primaryImage],
            whatsappMessage: req.body.whatsappMessage ||
                `Hello Orient Energy Trading Co., I would like to request a quote for: ${title.trim()}.`,
            inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
            isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
            order: Number(req.body.order) || 0,
            seoTitle: req.body.seoTitle?.trim() || '',
            metaDescription: req.body.metaDescription?.trim() || '',
            focusKeyword: req.body.focusKeyword?.trim() || '',
            secondaryKeywords: secKeywords,
            imageAlt: req.body.imageAlt?.trim() || title.trim(),
            imageTitle: req.body.imageTitle?.trim() || title.trim(),
            brand: req.body.brand?.trim() || 'Orient Energy',
            canonicalUrl: req.body.canonicalUrl?.trim() || '',
        });
        await item.save();
        res.status(201).json({ success: true, data: item });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.createFeaturedProduct = createFeaturedProduct;
const updateFeaturedProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };
        if (updateData.slug) {
            updateData.slug = toSlug(updateData.slug);
        }
        else if (updateData.title && !updateData.slug) {
            updateData.slug = toSlug(updateData.title);
        }
        if (typeof updateData.secondaryKeywords === 'string') {
            updateData.secondaryKeywords = updateData.secondaryKeywords
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
        }
        if (updateData.image && (!updateData.images || updateData.images.length === 0)) {
            updateData.images = [updateData.image];
        }
        else if (Array.isArray(updateData.images) && updateData.images.length > 0 && !updateData.image) {
            updateData.image = updateData.images[0];
        }
        const isObjectId = Boolean(id && id.match(/^[0-9a-fA-F]{24}$/));
        const item = isObjectId
            ? await FeaturedProduct_1.FeaturedProduct.findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
            : await FeaturedProduct_1.FeaturedProduct.findOneAndUpdate({ slug: id.toLowerCase() }, updateData, { new: true, runValidators: true });
        if (!item) {
            return res.status(404).json({ success: false, message: 'Featured product not found' });
        }
        res.json({ success: true, data: item });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.updateFeaturedProduct = updateFeaturedProduct;
const deleteFeaturedProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const isObjectId = Boolean(id && id.match(/^[0-9a-fA-F]{24}$/));
        const item = isObjectId
            ? await FeaturedProduct_1.FeaturedProduct.findByIdAndDelete(id)
            : await FeaturedProduct_1.FeaturedProduct.findOneAndDelete({ slug: id.toLowerCase() });
        if (!item) {
            return res.status(404).json({ success: false, message: 'Featured product not found' });
        }
        res.json({ success: true, message: 'Featured product deleted', data: item });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.deleteFeaturedProduct = deleteFeaturedProduct;
