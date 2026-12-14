'use client';

import { useState, useEffect, useCallback } from 'react';

export interface FeaturedProductItem {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  sku?: string;
  categoryName?: string;
  shortDescription?: string;
  fullDescription?: string;
  features?: string[];
  image: string;
  images?: string[];
  whatsappMessage?: string;
  inStock: boolean;
  isActive: boolean;
  order: number;
  seoTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  secondaryKeywords?: string[] | string;
  imageAlt?: string;
  imageTitle?: string;
  brand?: string;
  canonicalUrl?: string;
}

interface Props {
  apiBase: string;
  onToast: (msg: string) => void;
  onCountChange?: (count: number) => void;
}

const toSlug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export default function FeaturedShowcaseManager({ apiBase, onToast, onCountChange }: Props) {
  const [items, setItems] = useState<FeaturedProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<FeaturedProductItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'visible' | 'hidden'>('all');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    sku: '',
    categoryName: 'Industrial Equipment',
    image: '',
    images: [] as string[],
    shortDescription: '',
    fullDescription: '',
    featuresText: '',
    whatsappMessage: '',
    inStock: true,
    isActive: true,
    order: 1,
    brand: 'Orient Energy',
    seoTitle: '',
    metaDescription: '',
    focusKeyword: '',
    secondaryKeywords: '',
    imageAlt: '',
    imageTitle: '',
    canonicalUrl: '',
  });

  const getAuthHeaders = () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    return headers;
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiBase}/featured-products?all=true`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setItems(json.data);
          onCountChange?.(json.data.length);
        }
      }
    } catch {
      onToast('Could not load featured products from API');
    } finally {
      setLoading(false);
    }
  }, [apiBase, onCountChange, onToast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      title: '',
      slug: '',
      sku: '',
      categoryName: 'Industrial Equipment',
      image: '',
      images: [],
      shortDescription: '',
      fullDescription: '',
      featuresText: '',
      whatsappMessage: '',
      inStock: true,
      isActive: true,
      order: items.length + 1,
      brand: 'Orient Energy',
      seoTitle: '',
      metaDescription: '',
      focusKeyword: '',
      secondaryKeywords: '',
      imageAlt: '',
      imageTitle: '',
      canonicalUrl: '',
    });
    setShowModal(true);
  };

  const openEditModal = (item: FeaturedProductItem) => {
    setEditingItem(item);
    const secKw = Array.isArray(item.secondaryKeywords)
      ? item.secondaryKeywords.join(', ')
      : item.secondaryKeywords || '';
    setForm({
      title: item.title || '',
      slug: item.slug || '',
      sku: item.sku || '',
      categoryName: item.categoryName || 'Industrial Equipment',
      image: item.image || '',
      images: Array.isArray(item.images) ? item.images : item.image ? [item.image] : [],
      shortDescription: item.shortDescription || '',
      fullDescription: item.fullDescription || '',
      featuresText: (item.features || []).join('\n'),
      whatsappMessage: item.whatsappMessage || '',
      inStock: item.inStock !== false,
      isActive: item.isActive !== false,
      order: item.order || 0,
      brand: item.brand || 'Orient Energy',
      seoTitle: item.seoTitle || '',
      metaDescription: item.metaDescription || '',
      focusKeyword: item.focusKeyword || '',
      secondaryKeywords: secKw,
      imageAlt: item.imageAlt || '',
      imageTitle: item.imageTitle || '',
      canonicalUrl: item.canonicalUrl || '',
    });
    setShowModal(true);
  };

  const handleAutoFillSeo = () => {
    const cleanTitle = form.title.trim();
    if (!cleanTitle) {
      onToast('Enter a Product Title first');
      return;
    }
    const cleanSlug = toSlug(form.slug.trim() || cleanTitle);
    const cat = form.categoryName.trim() || 'Industrial Equipment';
    setForm((prev) => ({
      ...prev,
      slug: prev.slug.trim() || cleanSlug,
      sku: prev.sku.trim() || `OETC-FP-${cleanSlug.toUpperCase().slice(0, 8)}`,
      seoTitle: `${cleanTitle} | ${cat} — Orient Energy Saudi Arabia`,
      metaDescription:
        prev.shortDescription.trim() ||
        `Buy ${cleanTitle} from Orient Energy Trading Company in Saudi Arabia. Certified ${cat.toLowerCase()} with fast delivery across Dammam, Riyadh, and Jubail.`,
      focusKeyword: `${cleanTitle} Saudi Arabia`,
      secondaryKeywords: `${cleanTitle} supplier, ${cat}, Orient Energy, industrial supply Saudi Arabia`,
      imageAlt: `${cleanTitle} - Orient Energy Trading Company`,
      imageTitle: cleanTitle,
      canonicalUrl: `https://orientenergyco.com/featured-product/${cleanSlug}`,
    }));
    onToast('SEO fields auto-generated!');
  };

  const compressImageToDataUrl = (file: File, maxWidth = 1400, quality = 0.85): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          try {
            const webpData = canvas.toDataURL('image/webp', quality);
            if (webpData.startsWith('data:image/webp')) {
              resolve(webpData);
              return;
            }
          } catch {
            // Fall back to JPEG below
          }
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => resolve(result);
        img.src = result;
      };
      reader.readAsDataURL(file);
    });

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const base64 = await compressImageToDataUrl(file);
      const token = typeof window !== 'undefined' ? localStorage.getItem('orient_admin_token') : null;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${apiBase}/upload`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          image: base64,
          name: file.name,
          convertToWebp: true,
        }),
      });
      const json = await res.json();
      const uploadedUrl = json.url || json.data?.url || json.imageUrl;
      if (res.ok && uploadedUrl) {
        setForm((prev) => ({
          ...prev,
          image: uploadedUrl,
          images: prev.images.includes(uploadedUrl) ? prev.images : [uploadedUrl, ...prev.images],
        }));
        onToast('Image uploaded!');
      } else {
        onToast(json.message || 'Image upload failed');
      }
    } catch {
      onToast('Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onToast('Product title is required');
      return;
    }

    setSaving(true);
    const cleanSlug = toSlug(form.slug.trim() || form.title.trim());
    const features = form.featuresText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    const mainImg = form.image.trim() || form.images[0] || '/categories/all-fittings.jpeg';
    const gallery = form.images.length > 0 ? form.images : [mainImg];

    const payload = {
      title: form.title.trim(),
      slug: cleanSlug,
      sku: form.sku.trim() || `OETC-FP-${cleanSlug.toUpperCase().slice(0, 8)}`,
      categoryName: form.categoryName.trim() || 'Industrial Equipment',
      image: mainImg,
      images: gallery,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      features,
      whatsappMessage:
        form.whatsappMessage.trim() ||
        `Hello Orient Energy Trading Co., I would like to request a quote for: ${form.title.trim()}.`,
      inStock: form.inStock,
      isActive: form.isActive,
      order: Number(form.order) || 0,
      brand: form.brand.trim() || 'Orient Energy',
      seoTitle: form.seoTitle.trim(),
      metaDescription: form.metaDescription.trim(),
      focusKeyword: form.focusKeyword.trim(),
      secondaryKeywords: form.secondaryKeywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      imageAlt: form.imageAlt.trim() || form.title.trim(),
      imageTitle: form.imageTitle.trim() || form.title.trim(),
      canonicalUrl:
        form.canonicalUrl.trim() || `https://orientenergyco.com/featured-product/${cleanSlug}`,
    };

    try {
      const targetId = editingItem?._id || editingItem?.id || editingItem?.slug;
      const url = editingItem
        ? `${apiBase}/featured-products/${targetId}`
        : `${apiBase}/featured-products`;
      const res = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        onToast(json.message || 'Failed to save featured product');
        return;
      }

      onToast(editingItem ? 'Featured product updated!' : 'Featured product created!');
      setShowModal(false);
      await fetchItems();
    } catch {
      onToast('Network error while saving featured product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: FeaturedProductItem) => {
    if (typeof window !== 'undefined' && !window.confirm(`Delete "${item.title}"?`)) return;
    try {
      const targetId = item._id || item.id || item.slug;
      const res = await fetch(`${apiBase}/featured-products/${targetId}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        onToast(`Deleted "${item.title}"`);
        await fetchItems();
      } else {
        onToast('Failed to delete featured product');
      }
    } catch {
      onToast('Error deleting featured product');
    }
  };

  const previewSlug = toSlug(form.slug.trim() || form.title.trim() || 'your-product-slug');

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>, rawSrc?: string) => {
    const img = e.currentTarget;
    const step = img.dataset.fallbackStep || '0';
    if (step === '0' && rawSrc && rawSrc.startsWith('/')) {
      img.dataset.fallbackStep = '1';
      if (rawSrc.startsWith('/uploads/')) {
        img.src = `${apiBase.replace(/\/api$/, '')}${rawSrc}`;
      } else {
        img.src = `https://orientenergyco.com${rawSrc}`;
      }
      return;
    }
    if (step === '1' && rawSrc && rawSrc.startsWith('/uploads/')) {
      img.dataset.fallbackStep = '2';
      img.src = `https://orientenergyco.com${rawSrc}`;
      return;
    }
    if (step !== 'done') {
      img.dataset.fallbackStep = 'done';
      img.src = '/categories/all-fittings.jpeg';
    }
  };

  const visibleCount = items.filter((i) => i.isActive !== false).length;
  const seoReadyCount = items.filter((i) => Boolean(i.seoTitle && i.metaDescription)).length;

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.categoryName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.slug || '').toLowerCase().includes(searchQuery.toLowerCase());
    const isVisible = item.isActive !== false;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'visible' && isVisible) ||
      (statusFilter === 'hidden' && !isVisible);
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="products-view">
      <div
        className="page-heading flex-between"
        style={{ alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}
      >
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Featured Industrial Products ({items.length})
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '6px 0 0' }}>
            Separate showcase manager for the homepage &ldquo;Featured Industrial Products&rdquo;
            section. Each item creates its own SEO-optimized inner page at{' '}
            <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '0.82rem', color: '#0f172a' }}>
              /featured-product/[slug]
            </code>
            .
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="btn-primary-action"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '11px 22px',
            background: 'linear-gradient(135deg, #10b981, #059669)',
          }}
        >
          <span style={{ fontSize: '1.1rem', fontWeight: 800 }}>+</span> Add Featured Product
        </button>
      </div>

      {/* Quick Summary & Filter Bar */}
      <div className="fp-toolbar">
        <div className="fp-stats">
          <div className="fp-stat-pill">
            <span className="fp-stat-label">Total</span>
            <span className="fp-stat-value">{items.length}</span>
          </div>
          <div className="fp-stat-pill fp-stat-green">
            <span className="fp-stat-label">Visible</span>
            <span className="fp-stat-value">{visibleCount}</span>
          </div>
          <div className="fp-stat-pill fp-stat-blue">
            <span className="fp-stat-label">SEO Ready</span>
            <span className="fp-stat-value">{seoReadyCount}/{items.length}</span>
          </div>
        </div>

        <div className="fp-filters">
          <input
            type="text"
            placeholder="Search by title, slug, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field fp-search-input"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'visible' | 'hidden')}
            className="input-field fp-select-input"
          >
            <option value="all">All Status</option>
            <option value="visible">Visible Only</option>
            <option value="hidden">Hidden Only</option>
          </select>
        </div>
      </div>

      <div className="panel-box" style={{ marginTop: '14px' }}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: '74px' }}>Order</th>
                <th>Product</th>
                <th>Category Label</th>
                <th>Status</th>
                <th>SEO Inner Page</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                    Loading featured products...
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '44px 20px', color: '#64748b' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a', marginBottom: '6px' }}>
                      {items.length === 0 ? 'No featured products created yet' : 'No matching featured products'}
                    </div>
                    <div style={{ fontSize: '0.86rem', marginBottom: '16px' }}>
                      {items.length === 0
                        ? 'Click "+ Add Featured Product" to add products with dedicated SEO title, meta description, keywords, and inner page.'
                        : 'Try clearing your search or status filter.'}
                    </div>
                    {items.length === 0 && (
                      <button type="button" onClick={openAddModal} className="btn-primary-action">
                        + Add First Featured Product
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const hasSeo = Boolean(item.seoTitle && item.metaDescription);
                  return (
                    <tr key={item._id || item.slug}>
                      <td>
                        <span
                          style={{
                            fontWeight: 700,
                            color: '#0f172a',
                            background: '#f1f5f9',
                            padding: '5px 10px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            border: '1px solid #e2e8f0',
                            display: 'inline-block',
                          }}
                        >
                          #{item.order || 1}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={item.image || '/categories/all-fittings.jpeg'}
                            alt={item.imageAlt || item.title}
                            onError={(e) => handleImgError(e, item.image)}
                            style={{
                              width: '52px',
                              height: '52px',
                              objectFit: 'contain',
                              borderRadius: '8px',
                              border: '1px solid #e2e8f0',
                              background: '#f8fafc',
                              padding: '4px',
                              flexShrink: 0,
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem' }}>
                              {item.title}
                            </div>
                            <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '2px' }}>
                              /featured-product/{item.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '0.78rem',
                            color: '#334155',
                            fontWeight: 600,
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                          }}
                        >
                          {item.categoryName || 'Industrial Equipment'}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: item.isActive !== false ? '#ecfdf5' : '#f1f5f9',
                            color: item.isActive !== false ? '#047857' : '#64748b',
                          }}
                        >
                          {item.isActive !== false ? 'Visible' : 'Hidden'}
                        </span>
                      </td>
                      <td>
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '4px 10px',
                            borderRadius: '999px',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                            background: hasSeo ? '#eff6ff' : '#fef3c7',
                            color: hasSeo ? '#1d4ed8' : '#b45309',
                          }}
                        >
                          {hasSeo ? '✓ SEO Ready' : '⚠ Basic SEO'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="btn-edit-action"
                          >
                            Edit &amp; SEO
                          </button>
                          <a
                            href={`https://orientenergyco.com/featured-product/${item.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-edit-action"
                            style={{ textDecoration: 'none', color: '#2563eb' }}
                          >
                            View Page ↗
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(item)}
                            className="btn-delete-action"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SEPARATE FEATURED PRODUCT MODAL */}
      {showModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '14px',
              width: '100%',
              maxWidth: '860px',
              maxHeight: '92vh',
              overflowY: 'auto',
              padding: '28px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.25)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  {editingItem ? 'Edit Featured Product & SEO' : 'Add New Featured Product'}
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                  Inner page URL: <code>https://orientenergyco.com/featured-product/{previewSlug}</code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{
                  border: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  fontSize: '1.1rem',
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
                <div>
                  <label className="field-label">Product Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ringers Heavy Duty Impact Safety Gloves"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="field-label">URL Slug (auto if blank)</label>
                  <input
                    type="text"
                    placeholder="ringers-impact-gloves"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                    className="input-field"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 0.7fr', gap: '14px' }}>
                <div>
                  <label className="field-label">Category / Badge Label</label>
                  <input
                    type="text"
                    placeholder="e.g. PPE & Safety Equipment"
                    value={form.categoryName}
                    onChange={(e) => setForm({ ...form, categoryName: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="field-label">Brand</label>
                  <input
                    type="text"
                    placeholder="Orient Energy"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="field-label">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) || 0 })}
                    className="input-field"
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px' }}>
                <label className="field-label">Product Image *</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {form.image && (
                    <img
                      src={form.image}
                      alt="Preview"
                      onError={(e) => handleImgError(e, form.image)}
                      style={{ width: '64px', height: '64px', objectFit: 'contain', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px' }}
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Paste image URL or upload file..."
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    className="input-field"
                    style={{ flex: 1, minWidth: '220px' }}
                  />
                  <label
                    style={{
                      padding: '9px 16px',
                      background: '#0f172a',
                      color: '#fff',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                    }}
                  >
                    {uploading ? 'Uploading...' : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="field-label">Short Description</label>
                <textarea
                  rows={2}
                  placeholder="Concise summary displayed on the product header..."
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="field-label">Full Inner Page Description</label>
                <textarea
                  rows={4}
                  placeholder="Detailed technical description for the SEO inner page..."
                  value={form.fullDescription}
                  onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="field-label">Key Specifications &amp; Features (one per line)</label>
                <textarea
                  rows={3}
                  placeholder={`ANSI/ISEA 138 Level 2 Impact Protection\nOil & Fluid Resistant Grip\nAvailable in Sizes S to XXL`}
                  value={form.featuresText}
                  onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                  className="input-field"
                />
              </div>

              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Show on Homepage Featured Section
                </label>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.86rem', fontWeight: 600 }}>
                  <input
                    type="checkbox"
                    checked={form.inStock}
                    onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                  />
                  In Stock &amp; Ready to Supply
                </label>
              </div>

              {/* SEO SECTION */}
              <div style={{ border: '1px solid #bfdbfe', background: '#eff6ff', borderRadius: '10px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <strong style={{ color: '#1e3a8a', fontSize: '0.95rem' }}>
                    🔍 SEO Optimization (Inner Page Meta &amp; Google Snippet)
                  </strong>
                  <button
                    type="button"
                    onClick={handleAutoFillSeo}
                    style={{
                      padding: '6px 14px',
                      background: '#2563eb',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '6px',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    ✨ Auto-Fill SEO
                  </button>
                </div>

                {/* Live Google Snippet Preview */}
                <div style={{ background: '#fff', border: '1px solid #dbeafe', borderRadius: '8px', padding: '12px 14px', marginBottom: '14px', fontFamily: 'Arial, sans-serif' }}>
                  <div style={{ fontSize: '12px', color: '#4d5156' }}>
                    https://orientenergyco.com/featured-product/{previewSlug}
                  </div>
                  <div style={{ fontSize: '17px', color: '#1a0dab', margin: '2px 0' }}>
                    {form.seoTitle || (form.title ? `${form.title} | Orient Energy Saudi Arabia` : 'Product SEO Title Preview')}
                  </div>
                  <div style={{ fontSize: '13px', color: '#4d5156' }}>
                    {form.metaDescription || form.shortDescription || 'Meta description preview will appear here for Google search results.'}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="field-label">SEO Title</label>
                    <input
                      type="text"
                      placeholder="SEO Page Title (50-60 chars)"
                      value={form.seoTitle}
                      onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="field-label">Focus Keyword</label>
                    <input
                      type="text"
                      placeholder="e.g. Ringers safety gloves Saudi Arabia"
                      value={form.focusKeyword}
                      onChange={(e) => setForm({ ...form, focusKeyword: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div style={{ marginTop: '10px' }}>
                  <label className="field-label">Meta Description</label>
                  <textarea
                    rows={2}
                    placeholder="SEO Meta Description (140-160 chars)"
                    value={form.metaDescription}
                    onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                    className="input-field"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '10px' }}>
                  <div>
                    <label className="field-label">Secondary Keywords (comma-separated)</label>
                    <input
                      type="text"
                      placeholder="impact gloves, PPE Saudi Arabia, industrial gloves"
                      value={form.secondaryKeywords}
                      onChange={(e) => setForm({ ...form, secondaryKeywords: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="field-label">Image Alt Text</label>
                    <input
                      type="text"
                      placeholder="Descriptive alt text for Google Images"
                      value={form.imageAlt}
                      onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '10px' }}>
                  <div>
                    <label className="field-label">SKU</label>
                    <input
                      type="text"
                      placeholder="OETC-FP-001"
                      value={form.sku}
                      onChange={(e) => setForm({ ...form, sku: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="field-label">Canonical URL</label>
                    <input
                      type="url"
                      placeholder={`https://orientenergyco.com/featured-product/${previewSlug}`}
                      value={form.canonicalUrl}
                      onChange={(e) => setForm({ ...form, canonicalUrl: e.target.value })}
                      className="input-field"
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-edit-action"
                  style={{ padding: '10px 20px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary-action"
                  style={{ padding: '10px 24px', background: '#059669' }}
                >
                  {saving ? 'Saving...' : editingItem ? 'Update Featured Product' : 'Create Featured Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .products-view {
          width: 100%;
        }
        .flex-between {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .fp-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          margin-top: 18px;
          flex-wrap: wrap;
        }
        .fp-stats {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }
        .fp-stat-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          padding: 7px 14px;
          border-radius: 10px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
        }
        .fp-stat-label {
          font-size: 0.78rem;
          font-weight: 600;
          color: #64748b;
        }
        .fp-stat-value {
          font-size: 0.86rem;
          font-weight: 800;
          color: #0f172a;
        }
        .fp-stat-green {
          background: #f0fdf4;
          border-color: #bbf7d0;
        }
        .fp-stat-green .fp-stat-value {
          color: #15803d;
        }
        .fp-stat-blue {
          background: #eff6ff;
          border-color: #bfdbfe;
        }
        .fp-stat-blue .fp-stat-value {
          color: #1d4ed8;
        }
        .fp-filters {
          display: flex;
          gap: 10px;
          align-items: center;
          flex-wrap: wrap;
        }
        .fp-search-input {
          width: 260px !important;
        }
        .fp-select-input {
          width: 155px !important;
        }
        .panel-box {
          background: #ffffff;
          border-radius: 14px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
          overflow: hidden;
        }
        .table-wrapper {
          width: 100%;
          overflow-x: auto;
        }
        .data-table {
          width: 100%;
          border-collapse: collapse;
        }
        .data-table th {
          text-align: left;
          padding: 13px 16px;
          font-size: 0.76rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #475569;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .data-table td {
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          font-size: 0.86rem;
        }
        .data-table tbody tr:last-child td {
          border-bottom: none;
        }
        .data-table tbody tr:hover {
          background: #f8fafc;
        }
        .btn-primary-action {
          background: #0b7a3d;
          color: #ffffff;
          border: none;
          border-radius: 9px;
          padding: 9px 18px;
          font-size: 0.85rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.18s ease;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.22);
        }
        .btn-primary-action:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.32);
        }
        .btn-primary-action:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }
        .btn-edit-action {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 6px 12px;
          font-size: 0.78rem;
          font-weight: 600;
          color: #334155;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .btn-edit-action:hover {
          background: #f1f5f9;
          border-color: #94a3b8;
        }
        .btn-delete-action {
          display: inline-flex;
          align-items: center;
          padding: 6px 12px;
          font-size: 0.78rem;
          font-weight: 600;
          color: #dc2626;
          background: #fef2f2;
          border: 1px solid #fecaca;
          border-radius: 7px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .btn-delete-action:hover {
          background: #fee2e2;
          border-color: #fca5a5;
        }
        .field-label {
          display: block;
          font-size: 0.8rem;
          font-weight: 700;
          color: #334155;
          margin-bottom: 5px;
        }
      `}</style>
    </div>
  );
}

