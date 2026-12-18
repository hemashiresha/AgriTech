import React from 'react';
import { ShoppingCart, Tag, MapPin, User, Eye, PackageCheck } from 'lucide-react';
import {
  FALLBACK_PRODUCT_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import Badge from './Badge';
import Button from './Button';

const ProductCard = ({
  product,
  onAddToCart,
  onViewDetails,
  showBuyActions = true,
  adding = false,
}) => {
  const offer = product.activeOffer;
  const effectivePrice =
    product.effectivePrice !== undefined
      ? product.effectivePrice
      : offer
      ? Math.round(product.price * (1 - offer.discountPercent / 100) * 100) / 100
      : product.price;

  const isOutOfStock = !product.isAvailable || product.quantity <= 0;

  return (
    <div className="agri-card flex flex-col overflow-hidden group">
      <div
        className="relative h-48 bg-[#f3efe4] overflow-hidden cursor-pointer"
        onClick={() => onViewDetails && onViewDetails(product)}
      >
        <img
          src={resolveImageUrl(product.image, FALLBACK_PRODUCT_IMAGE)}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-agri-800 shadow-sm">
            {product.category}
          </span>
          {offer && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500 text-white shadow-sm">
              <Tag size={11} />
              {offer.offerType} -{offer.discountPercent}%
            </span>
          )}
        </div>

        {isOutOfStock && (
          <div className="absolute inset-0 bg-[#1c2b22]/55 flex items-center justify-center">
            <span className="px-3 py-1 rounded-full bg-white text-red-700 text-xs font-bold">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails && onViewDetails(product)}
              className="text-base font-bold text-[#1c2b22] group-hover:text-agri-700 transition-colors cursor-pointer line-clamp-1"
            >
              {product.name}
            </h3>
          </div>

          <p className="text-xs text-[#4b6355] mt-1 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          <div className="mt-3 pt-3 border-t border-[#efeade] space-y-1.5 text-xs text-[#4b6355]">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#1c2b22] truncate">
                <User size={13} className="text-agri-600 shrink-0" />
                {product.farmer?.businessName || product.farmer?.name || 'Verified Farmer'}
              </span>
              <Badge variant={isOutOfStock ? 'danger' : 'primary'}>
                <PackageCheck size={11} />
                {product.quantity} {product.unit}
              </Badge>
            </div>

            {(product.origin || product.farmer?.location) && (
              <div className="flex items-center gap-1.5 text-[#648270]">
                <MapPin size={12} className="shrink-0" />
                <span className="truncate">
                  {product.origin || product.farmer?.location}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-xl font-extrabold text-agri-800">
                {formatCurrency(effectivePrice)}
              </span>
              <span className="text-xs text-[#5b7766] font-medium">
                {' '}
                / {product.unit}
              </span>
              {offer && (
                <span className="ml-2 text-xs text-gray-400 line-through">
                  {formatCurrency(product.price)}
                </span>
              )}
            </div>
            {product.grade && (
              <span className="text-[11px] font-semibold text-earth-700 bg-[#f3efe4] px-2 py-0.5 rounded-md">
                {product.grade}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onViewDetails && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onViewDetails(product)}
                className={showBuyActions ? 'px-3' : 'w-full'}
              >
                <Eye size={14} />
                <span>Details</span>
              </Button>
            )}
            {showBuyActions && onAddToCart && (
              <Button
                size="sm"
                className="flex-1"
                disabled={isOutOfStock || adding}
                onClick={() => onAddToCart(product)}
              >
                <ShoppingCart size={14} />
                <span>{isOutOfStock ? 'Unavailable' : 'Add to Cart'}</span>
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
