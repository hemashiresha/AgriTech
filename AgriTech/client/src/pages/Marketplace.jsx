import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import {
  PRODUCT_CATEGORIES,
  productService,
  offerService,
} from '../services/agriService';
import {
  FALLBACK_PRODUCT_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  Tag,
  ShoppingCart,
  User,
  Phone,
  MapPin,
  Filter,
  Sparkles,
} from 'lucide-react';

const Marketplace = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [sort, setSort] = useState('newest');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  const fetchMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, offerRes] = await Promise.all([
        productService.getAll({
          search: search || undefined,
          category: category !== 'All' ? category : undefined,
          onlyOffers: onlyOffers ? 'true' : undefined,
          sort,
          minPrice: minPrice || undefined,
          maxPrice: maxPrice || undefined,
        }),
        offerService.getActive(),
      ]);
      setProducts(prodRes.data.data || []);
      setOffers(offerRes.data.data || []);
    } catch {
      toast.error('Failed to load marketplace products');
    } finally {
      setLoading(false);
    }
  }, [search, category, onlyOffers, sort, minPrice, maxPrice, toast]);

  useEffect(() => {
    fetchMarketplace();
  }, [fetchMarketplace]);

  const handleAdd = async (product, qty = 1) => {
    if (!user) {
      toast.info('Please sign in to add items to your cart');
      navigate('/login');
      return;
    }
    const ok = await addToCart(product._id, qty);
    if (ok && selectedProduct?._id === product._id) {
      setSelectedProduct(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2]">
      <Navbar />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-agri-800 to-agri-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-200 bg-white/10 px-3 py-1 rounded-full">
              <Sparkles size={13} /> Direct Farm Harvests
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
              Agricultural Marketplace
            </h1>
            <p className="text-agri-100 text-sm sm:text-base mt-1 max-w-2xl">
              Fresh fruits, vegetables, grains, rice, pulses, and organic products direct
              from verified local farms.
            </p>
          </div>

          {offers.length > 0 && (
            <button
              onClick={() => setOnlyOffers(!onlyOffers)}
              className={`px-4 py-3 rounded-2xl border text-left transition-all ${
                onlyOffers
                  ? 'bg-amber-500 border-amber-400 text-white'
                  : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Tag size={14} />
                <span>{offers.length} Active Daily &amp; Weekly Offers</span>
              </div>
              <p className="text-xs text-white/90 mt-0.5">
                {onlyOffers ? 'Showing discounted produce (Click to show all)' : 'Click to filter discounted produce'}
              </p>
            </button>
          )}
        </div>
      </div>

      {/* Filters & Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          {['All', ...PRODUCT_CATEGORIES].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                category === cat
                  ? 'bg-agri-600 text-white shadow-sm'
                  : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Price Filters */}
        <div className="agri-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tomatoes, mangoes, wheat, organic..."
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="number"
              min="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min ₹"
              className="w-full bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-agri-500"
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max ₹"
              className="w-full bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-agri-500"
            />
          </div>
          <div className="md:col-span-3 flex items-center gap-2">
            <Filter size={16} className="text-[#5b7766] shrink-0" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-agri-500"
            >
              <option value="newest">Newest Harvests</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_desc">Highest Stock</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-16">
            <Loader size="lg" text="Loading fresh agricultural products..." />
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching products found"
            description="Try clearing your search or selecting another agricultural category."
            actionText="Reset Filters"
            onAction={() => {
              setSearch('');
              setCategory('All');
              setMinPrice('');
              setMaxPrice('');
              setOnlyOffers(false);
            }}
          />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                onAddToCart={(p) => handleAdd(p, 1)}
                onViewDetails={(p) => {
                  setDetailQty(1);
                  setSelectedProduct(p);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Product Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name || 'Product Details'}
        size="lg"
      >
        {selectedProduct && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl overflow-hidden bg-[#f3efe4] border border-[#e6e1d3] h-64 md:h-auto">
              <img
                src={resolveImageUrl(selectedProduct.image, FALLBACK_PRODUCT_IMAGE)}
                alt={selectedProduct.name}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                }}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">{selectedProduct.category}</Badge>
                <Badge variant="secondary">{selectedProduct.grade}</Badge>
                {selectedProduct.activeOffer && (
                  <Badge variant="warning">
                    {selectedProduct.activeOffer.offerType} Offer: {selectedProduct.activeOffer.discountPercent}% OFF
                  </Badge>
                )}
              </div>

              <p className="text-sm text-[#4b6355] leading-relaxed">
                {selectedProduct.description}
              </p>

              <div className="p-3.5 rounded-xl bg-[#faf8f2] border border-[#e6e1d3]">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold text-agri-800">
                    {formatCurrency(selectedProduct.effectivePrice ?? selectedProduct.price)}
                  </span>
                  <span className="text-sm text-[#5b7766]">/ {selectedProduct.unit}</span>
                  {selectedProduct.activeOffer && (
                    <span className="text-sm text-gray-400 line-through">
                      {formatCurrency(selectedProduct.price)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-agri-700 font-semibold mt-1">
                  Available Stock: {selectedProduct.quantity} {selectedProduct.unit}
                </p>
              </div>

              <div className="space-y-1.5 text-xs text-[#4b6355] border-t border-[#efeade] pt-3">
                <p className="font-bold text-[#1c2b22] uppercase tracking-wider">
                  Farmer Information
                </p>
                <p className="flex items-center gap-2">
                  <User size={14} className="text-agri-600" />
                  <span>
                    {selectedProduct.farmer?.businessName || selectedProduct.farmer?.name}
                  </span>
                </p>
                {selectedProduct.farmer?.phone && (
                  <p className="flex items-center gap-2">
                    <Phone size={14} className="text-agri-600" />
                    <span>{selectedProduct.farmer.phone}</span>
                  </p>
                )}
                {(selectedProduct.origin || selectedProduct.farmer?.location) && (
                  <p className="flex items-center gap-2">
                    <MapPin size={14} className="text-agri-600" />
                    <span>{selectedProduct.origin || selectedProduct.farmer?.location}</span>
                  </p>
                )}
              </div>

              {selectedProduct.isAvailable && selectedProduct.quantity > 0 && (
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-24">
                    <input
                      type="number"
                      min="1"
                      max={selectedProduct.quantity}
                      value={detailQty}
                      onChange={(e) =>
                        setDetailQty(Math.max(1, Math.min(selectedProduct.quantity, Number(e.target.value) || 1)))
                      }
                      className="w-full border border-[#dcd5c3] rounded-xl px-3 py-2 text-sm font-bold text-center"
                    />
                  </div>
                  <Button
                    className="flex-1"
                    onClick={() => handleAdd(selectedProduct, detailQty)}
                  >
                    <ShoppingCart size={16} />
                    <span>Add {detailQty} {selectedProduct.unit} to Cart</span>
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
};

export default Marketplace;
