"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const featuredProductController_1 = require("../controllers/featuredProductController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Public
router.get('/', featuredProductController_1.getFeaturedProducts);
router.get('/:slug', featuredProductController_1.getFeaturedProductBySlug);
// Protected
router.post('/', auth_1.protect, featuredProductController_1.createFeaturedProduct);
router.put('/:id', auth_1.protect, featuredProductController_1.updateFeaturedProduct);
router.delete('/:id', auth_1.protect, featuredProductController_1.deleteFeaturedProduct);
exports.default = router;
