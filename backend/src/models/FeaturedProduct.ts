import mongoose, { Document, Schema } from 'mongoose';

export interface IFeaturedSpecification {
  label: string;
  value: string;
}

export interface IFeaturedProduct extends Document {
  title: string;
  slug: string;
  sku?: string;
  categoryName?: string;
  shortDescription: string;
  fullDescription: string;
  features: string[];
  specifications: IFeaturedSpecification[];
  image: string;
  images: string[];
  whatsappMessage?: string;
  inStock: boolean;
  isActive: boolean;
  order: number;
  // SEO fields
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  imageAlt?: string;
  imageTitle?: string;
  brand?: string;
  canonicalUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const FeaturedProductSchema: Schema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    sku: { type: String, default: '' },
    categoryName: { type: String, default: 'Industrial Equipment' },
    shortDescription: { type: String, default: '' },
    fullDescription: { type: String, default: '' },
    features: [{ type: String }],
    specifications: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    image: { type: String, default: '' },
    images: [{ type: String }],
    whatsappMessage: { type: String, default: '' },
    inStock: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    // SEO fields
    seoTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    focusKeyword: { type: String, default: '' },
    secondaryKeywords: [{ type: String }],
    imageAlt: { type: String, default: '' },
    imageTitle: { type: String, default: '' },
    brand: { type: String, default: 'Orient Energy' },
    canonicalUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

FeaturedProductSchema.index({ isActive: 1, order: 1, createdAt: -1 });

export const FeaturedProduct = mongoose.model<IFeaturedProduct>('FeaturedProduct', FeaturedProductSchema);

