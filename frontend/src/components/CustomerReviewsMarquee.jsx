import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import API from '../utils/api';
import reviewImages from '../utils/reviewImages';
import { getDynamicReviews, isBrokenReviewUrl } from '../utils/reviewStorage';

const getReviewImgSrc = (img) => {
  if (!img) return '/images/product-pouch.webp';
  const url = typeof img === 'object' && img.url ? img.url : img;
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('/')) return url;
  return `/review/${url}`;
};

const CustomerReviewsMarquee = ({
  title = 'What Our Customers Say',
  subtitle = 'Real results reported by real people from across Kerala.',
  compact = false,
}) => {
  const navigate = useNavigate();
  const [customerReviewImages, setCustomerReviewImages] = useState(() =>
    reviewImages.filter((u) => !isBrokenReviewUrl(u))
  );
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchReviewImages = async () => {
      let localDynUrls = [];
      try {
        const stored = await getDynamicReviews();
        localDynUrls = stored.map((i) => i.url).filter((u) => u && !isBrokenReviewUrl(u));
      } catch (e) {}

      try {
        const { data } = await API.get('/review-images');
        const apiItems = data && Array.isArray(data) ? data : [];

        const isDyn = (item) => {
          if (!item) return false;
          const url = typeof item === 'object' ? item.url : item;
          if (isBrokenReviewUrl(url)) return false;
          if (typeof item === 'string') return item.startsWith('data:') || item.startsWith('http');
          if (item.isDefault === false) return true;
          if (item.url?.startsWith('data:') || item.url?.startsWith('http')) return true;
          return false;
        };

        const dynFromApi = apiItems
          .filter(isDyn)
          .map((i) => (typeof i === 'object' && i.url ? i.url : i))
          .filter((u) => !isBrokenReviewUrl(u));
        const defaultFromApi = apiItems
          .filter((i) => !isDyn(i))
          .map((i) => (typeof i === 'object' && i.url ? i.url : i))
          .filter((u) => !isBrokenReviewUrl(u));

        const seen = new Set();
        const combined = [];

        for (const url of [...localDynUrls, ...dynFromApi]) {
          if (url && !seen.has(url) && !isBrokenReviewUrl(url)) {
            seen.add(url);
            combined.push(url);
          }
        }

        const staticList = defaultFromApi.length > 0 ? defaultFromApi : reviewImages;
        for (const item of staticList) {
          const url = typeof item === 'object' && item.url ? item.url : item;
          const cleanKey = url.replace(/^\/review\//, '');
          if (!seen.has(cleanKey) && !seen.has(url) && !isBrokenReviewUrl(url)) {
            seen.add(cleanKey);
            seen.add(url);
            combined.push(url);
          }
        }

        if (isMounted && combined.length > 0) {
          setCustomerReviewImages(combined);
        }
      } catch (err) {
        if (isMounted && localDynUrls.length > 0) {
          const seen = new Set();
          const combined = [];
          for (const url of localDynUrls) {
            if (url && !seen.has(url) && !isBrokenReviewUrl(url)) {
              seen.add(url);
              combined.push(url);
            }
          }
          for (const url of reviewImages) {
            const cleanKey = url.replace(/^\/review\//, '');
            if (!seen.has(cleanKey) && !seen.has(url) && !isBrokenReviewUrl(url)) {
              seen.add(cleanKey);
              seen.add(url);
              combined.push(url);
            }
          }
          if (combined.length > 0) {
            setCustomerReviewImages(combined);
          }
        }
      }
    };
    fetchReviewImages();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <section
        className="reviews section-padding"
        style={{ padding: compact ? '20px 0 8px' : '22px 0' }}
      >
        <div className="container" style={{ maxWidth: '100%', padding: '0' }}>
          <div className="text-center" style={{ padding: '0 24px' }}>
            <h2 className="section-title">{title}</h2>
            <p className="section-subtitle">{subtitle}</p>
          </div>

          <div className="reviews-marquee-container">
            <div className="reviews-marquee-track">
              {customerReviewImages.slice(0, 18).map((img, i) => (
                <img
                  key={i}
                  src={getReviewImgSrc(img)}
                  alt="Customer Review screenshot"
                  className="marquee-img"
                  onClick={() => setSelectedImage(img)}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ))}
              {customerReviewImages.slice(0, 18).map((img, i) => (
                <img
                  key={`dup-${i}`}
                  src={getReviewImgSrc(img)}
                  alt="Customer Review screenshot"
                  className="marquee-img"
                  onClick={() => setSelectedImage(img)}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <button onClick={() => navigate('/results')} className="view-all-results-link">
              View All 10,000+ Customer Results &rarr;
            </button>
          </div>
        </div>
      </section>

      {selectedImage && (
        <div className="lightbox-overlay" onClick={() => setSelectedImage(null)}>
          <div className="lightbox-container" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setSelectedImage(null)}
              aria-label="Close image zoom"
            >
              <X size={28} />
            </button>
            <img
              src={getReviewImgSrc(selectedImage)}
              alt="Customer Result Zoomed"
              className="lightbox-img"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default CustomerReviewsMarquee;

