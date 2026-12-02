import React, { useState, useEffect } from 'react';
import { Star, BadgeCheck, Camera, X, Loader2 } from 'lucide-react';
import API from '../utils/api';

/** Compress an image File client-side into a WebP data URL (max 900px, quality 0.78) */
const compressImageToWebP = (file, maxDim = 900, quality = 0.78) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const webpDataUrl = canvas.toDataURL('image/webp', quality);
        resolve(webpDataUrl);
      };
      img.onerror = reject;
      img.src = ev.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const ProductReviews = ({ productId }) => {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [images, setImages] = useState([]);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    if (!productId) return;
    let isMounted = true;
    const fetchReviews = async () => {
      setLoading(true);
      try {
        const { data } = await API.get(`/product-reviews/${productId}`);
        if (isMounted && data) {
          setReviews(Array.isArray(data.reviews) ? data.reviews : []);
          setAverageRating(data.averageRating || 0);
          setTotalReviews(data.totalReviews || 0);
        }
      } catch (err) {
        console.error('Failed to load product reviews:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchReviews();
    return () => {
      isMounted = false;
    };
  }, [productId]);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, 3 - images.length);
    if (files.length === 0) return;

    setCompressing(true);
    setFormError('');
    try {
      const compressed = await Promise.all(files.map((f) => compressImageToWebP(f)));
      setImages((prev) => [...prev, ...compressed].slice(0, 3));
    } catch {
      setFormError('Could not process one of the selected images.');
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!comment.trim()) {
      setFormError('Please write your review before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const { data: created } = await API.post(`/product-reviews/${productId}`, {
        name: name.trim() || undefined,
        rating,
        comment: comment.trim(),
        images,
      });

      const updatedList = [created, ...reviews];
      setReviews(updatedList);
      setTotalReviews(updatedList.length);
      const avg =
        updatedList.reduce((sum, r) => sum + Number(r.rating || 5), 0) / updatedList.length;
      setAverageRating(Number(avg.toFixed(1)));

      setName('');
      setComment('');
      setRating(5);
      setImages([]);
      setShowForm(false);
      setFormSuccess('Thank you! Your review has been posted.');
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to submit review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const allReviewPhotos = reviews.flatMap((r) => (Array.isArray(r.images) ? r.images : []));

  return (
    <section className="product-reviews-section" aria-label="Customer Reviews">
      <div className="container" style={{ maxWidth: '1050px' }}>
        <div className="pr-header-block">
          <h2 className="pr-heading">Customer Reviews</h2>
          <div className="pr-summary-row">
            <span className="pr-avg-score">
              {totalReviews > 0 ? averageRating.toFixed(1) : '5.0'}
            </span>
            <span className="pr-count-text">
              {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
            </span>
            <span className="pr-verified-pill">
              <BadgeCheck size={14} /> Verified
            </span>
          </div>

          <button
            type="button"
            className="pr-write-btn"
            onClick={() => {
              setShowForm((prev) => !prev);
              setFormSuccess('');
              setFormError('');
            }}
          >
            {showForm ? 'Close Review Form' : 'Write a review'}
          </button>

          {formSuccess && <div className="pr-success-msg">{formSuccess}</div>}
        </div>

        {/* Write a Review Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="pr-form-card">
            {formError && <div className="pr-error-msg">{formError}</div>}

            <div className="pr-form-group">
              <label className="pr-label">Your Rating *</label>
              <div className="pr-star-picker">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="pr-star-btn"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={24}
                      fill={(hoverRating || rating) >= star ? '#0f766e' : 'none'}
                      stroke={(hoverRating || rating) >= star ? '#0f766e' : '#94a3b8'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="pr-form-group">
              <label className="pr-label" htmlFor="pr-name-input">
                Your Name <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span>
              </label>
              <input
                id="pr-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name or leave blank for Anonymous"
                className="pr-input"
                maxLength={80}
              />
            </div>

            <div className="pr-form-group">
              <label className="pr-label" htmlFor="pr-comment-input">
                Your Review *
              </label>
              <textarea
                id="pr-comment-input"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this product..."
                className="pr-textarea"
                maxLength={2000}
                required
              />
            </div>

            <div className="pr-form-group">
              <label className="pr-label">
                Add Photos <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional, auto-compressed to WebP)</span>
              </label>
              <div className="pr-upload-row">
                {images.length < 3 && (
                  <label className="pr-upload-trigger">
                    {compressing ? <Loader2 size={16} className="spin" /> : <Camera size={16} />}
                    <span>{compressing ? 'Compressing...' : 'Upload Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      disabled={compressing}
                      style={{ display: 'none' }}
                    />
                  </label>
                )}
                {images.map((img, idx) => (
                  <div key={idx} className="pr-preview-thumb-wrap">
                    <img src={img} alt="Preview" className="pr-preview-thumb" />
                    <button
                      type="button"
                      className="pr-remove-img-btn"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove image"
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <button type="submit" className="pr-submit-btn" disabled={submitting || compressing}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}

        {/* Customer Photo Gallery Strip */}
        {allReviewPhotos.length > 0 && (
          <div className="pr-photo-strip">
            {allReviewPhotos.slice(0, 8).map((src, idx) => (
              <button
                key={idx}
                type="button"
                className="pr-strip-thumb-btn"
                onClick={() => setLightboxImg(src)}
              >
                <img src={src} alt={`Customer photo ${idx + 1}`} className="pr-strip-thumb" />
              </button>
            ))}
          </div>
        )}

        {/* Reviews List */}
        {loading ? (
          <div className="pr-empty-state">Loading customer reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="pr-empty-state">
            No reviews yet for this product. Be the first to share your experience!
          </div>
        ) : (
          <div className="pr-reviews-list">
            {reviews.map((rev) => {
              const displayName = rev.name || 'Anonymous';
              const initial = displayName.charAt(0).toUpperCase();
              const dateStr = rev.createdAt
                ? new Date(rev.createdAt).toLocaleDateString('en-GB')
                : '';

              return (
                <article key={rev._id} className="pr-review-card">
                  <div className="pr-stars-row" aria-label={`${rev.rating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={16}
                        fill={rev.rating >= star ? '#0f766e' : 'none'}
                        stroke={rev.rating >= star ? '#0f766e' : '#cbd5e1'}
                      />
                    ))}
                  </div>

                  <div className="pr-author-row">
                    <div className="pr-avatar-circle">{initial}</div>
                    <div>
                      <div className="pr-author-name-line">
                        <span className="pr-author-name">{displayName}</span>
                        {rev.verified !== false && (
                          <span className="pr-author-verified">Verified</span>
                        )}
                      </div>
                      {dateStr && <div className="pr-review-date">{dateStr}</div>}
                    </div>
                  </div>

                  <p className="pr-review-comment">{rev.comment}</p>

                  {Array.isArray(rev.images) && rev.images.length > 0 && (
                    <div className="pr-card-images">
                      {rev.images.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          className="pr-card-img-btn"
                          onClick={() => setLightboxImg(img)}
                        >
                          <img src={img} alt="Customer review attachment" className="pr-card-img" />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {lightboxImg && (
        <div className="lightbox-overlay" onClick={() => setLightboxImg(null)}>
          <div className="lightbox-container" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setLightboxImg(null)}
              aria-label="Close photo"
            >
              <X size={28} />
            </button>
            <img src={lightboxImg} alt="Review Zoomed" className="lightbox-img" />
          </div>
        </div>
      )}
    </section>
  );
};

export default ProductReviews;

