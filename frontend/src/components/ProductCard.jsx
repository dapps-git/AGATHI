import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, ShoppingCart } from 'lucide-react';
import { CartContext } from '../context/CartContext';

const getProductImageClass = (name = '') => {
  const n = name.toLowerCase();
  if (n.includes('choornam')) return 'product-card-img product-card-img--cover';
  if (n.includes('hair pack') || n.includes('face glow')) return 'product-card-img product-card-img--compact';
  if (n.includes('200 ml') || n.includes('200ml') || n.includes('body massage') || n.includes('face pack') || n.includes('ubtan')) {
    return 'product-card-img product-card-img--zoom';
  }
  return 'product-card-img';
};

const ProductCard = ({ product, onBuyNow }) => {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);

  const handleViewDetails = (e) => {
    e.stopPropagation();
    navigate(`/product/${product._id}`, { state: { product } });
  };

  const mainImage = (product.images && product.images[0]) || '/images/product-pouch.webp';

  return (
    <div className="product-card" onClick={handleViewDetails} style={{ cursor: 'pointer' }}>
      <div className="product-img-wrapper">
        <img
          src={mainImage}
          alt={product.name}
          decoding="async"
          className={getProductImageClass(product.name)}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/images/product-pouch.webp';
          }}
        />
      </div>

      <div className="product-card-content">
        <h3 className="product-card-title" title={product.name}>
          {product.name}
        </h3>

        <div className="product-price" style={{ fontWeight: '500' }}>
          {product.mrp && Number(product.mrp) > Number(product.price) && (
            <span className="price-mrp-strike">₹{Number(product.mrp)}</span>
          )}
          <span className="price-selling">₹{Number(product.price)}</span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const imgEl = e.currentTarget.closest('.product-card')?.querySelector('img') || e.currentTarget;
              addToCart(product, 1, false, imgEl);
            }}
            className="btn btn-outline product-btn-details"
            title="Add to cart"
          >
            <ShoppingCart size={14} />
            <span className="product-btn-text">Add to cart</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBuyNow(product);
            }}
            className="btn btn-primary product-btn-buy"
            title="Buy it now"
          >
            <span>Buy it now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;

