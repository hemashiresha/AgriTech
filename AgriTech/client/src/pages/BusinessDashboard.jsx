import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import OrderTracker from '../components/OrderTracker';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import {
  PRODUCT_CATEGORIES,
  productService,
  orderService,
  offerService,
} from '../services/agriService';
import { formatCurrency } from '../assets/images';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  Store,
  Citrus,
  HeartHandshake,
  ShoppingCart,
  ShoppingBag,
  Tag,
  PackageCheck,
  MessageSquareWarning,
} from 'lucide-react';

const BUSINESS_META = {
  'Agricultural Shop': {
    icon: Store,
    badge: 'Wholesale & Retail Agro Hub',
    headline: 'Agricultural Shop Procurement Dashboard',
    subtitle:
      'Source wholesale rice, wheat grains, pulses, vegetables, and farm staples directly from growers.',
    defaultFocus: 'Grains, Pulses, Rice & Wholesale Staples',
  },
  'Juice Business': {
    icon: Citrus,
    badge: 'Fresh Orchard & Cold-Press Hub',
    headline: 'Juice Business Sourcing Dashboard',
    subtitle:
      'Procure orchard-fresh fruits, pomegranates, mangoes, leafy greens, and organic jaggery at farm-gate prices.',
    defaultFocus: 'Juice-Grade Fruits, Leafy Greens & Sweeteners',
  },
  Goshala: {
    icon: HeartHandshake,
    badge: 'Gau Seva & Organic Fodder Hub',
    headline: 'Goshala Nutrition & Fodder Dashboard',
    subtitle:
      'Order clean green Napier fodder, dry maize silage, organic sugarcane jaggery, and cattle grains.',
    defaultFocus: 'Green Fodder, Organic Jaggery & Whole Grains',
  },
};

const BusinessDashboard = ({ businessRole }) => {
  const { user } = useAuth();
  const { cart, addToCart } = useCart();
  const toast = useToast();

  const roleName = businessRole || user?.role || 'Agricultural Shop';
  const meta = BUSINESS_META[roleName] || BUSINESS_META['Agricultural Shop'];
  const HeaderIcon = meta.icon;

  const [tab, setTab] = useState('eligible');
  const [loading, setLoading] = useState(true);
  const [eligibleProducts, setEligibleProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const loadBusinessData = useCallback(async () => {
    setLoading(true);
    try {
      const [eligRes, allRes, offRes, ordRes] = await Promise.all([
        productService.getAll({
          eligibleRole: roleName,
          search: search || undefined,
          category: category !== 'All' ? category : undefined,
        }),
        productService.getAll({
          search: search || undefined,
          category: category !== 'All' ? category : undefined,
        }),
        offerService.getActive(),
        orderService.getMyOrders(),
      ]);
      setEligibleProducts(eligRes.data.data || []);
      setAllProducts(allRes.data.data || []);
      setOffers(offRes.data.data || []);
      setOrders(ordRes.data.data || []);
    } catch {
      toast.error('Failed to load business procurement data');
    } finally {
      setLoading(false);
    }
  }, [roleName, search, category, toast]);

  useEffect(() => {
    loadBusinessData();
  }, [loadBusinessData]);

  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  const activeCatalog = tab === 'all' ? allProducts : eligibleProducts;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Tailored Business Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-agri-900 via-agri-800 to-agri-700 text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-agri-200">
              <HeaderIcon size={14} /> {meta.badge}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">{meta.headline}</h1>
            <p className="text-sm text-agri-100/90 max-w-2xl">{meta.subtitle}</p>
            <p className="text-xs text-agri-300 font-semibold">
              Organization: {user?.businessName || user?.name} • Focus: {meta.defaultFocus}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/complaints">
              <Button
                variant="outline"
                size="sm"
                className="bg-white/10 border-white/30 text-white hover:bg-white/20"
              >
                <MessageSquareWarning size={15} /> Support
              </Button>
            </Link>
            <Link to="/cart">
              <Button size="sm" className="bg-white text-agri-900 hover:bg-agri-50">
                <ShoppingCart size={15} /> Procurement Cart ({cart.itemCount})
              </Button>
            </Link>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title={`Eligible for ${roleName}`}
            value={eligibleProducts.length}
            subtitle="Verified matching listings"
            icon={PackageCheck}
            accent="green"
          />
          <StatCard
            title="Active Harvest Offers"
            value={offers.length}
            subtitle="Daily & weekly discounts"
            icon={Tag}
            accent="amber"
          />
          <StatCard
            title="Procurement Orders"
            value={orders.length}
            subtitle="Track bulk shipments"
            icon={ShoppingBag}
            accent="emerald"
          />
          <StatCard
            title="Total Procurement"
            value={formatCurrency(totalSpent)}
            subtitle="Total farm spend"
            icon={HeaderIcon}
            accent="earth"
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#e6e1d3] pb-3">
          <button
            onClick={() => setTab('eligible')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'eligible'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            Eligible for {roleName} ({eligibleProducts.length})
          </button>
          <button
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'all'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            All Farm Products ({allProducts.length})
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'orders'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            Business Orders ({orders.length})
          </button>
        </div>

        {loading ? (
          <Loader size="lg" text="Loading procurement catalog..." />
        ) : tab === 'orders' ? (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No business orders yet"
                description="Select eligible products and place a procurement order from your cart."
                actionText="Browse Eligible Produce"
                onAction={() => setTab('eligible')}
              />
            ) : (
              orders.map((order) => (
                <Card key={order._id} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#efeade] pb-3">
                    <div>
                      <span className="font-extrabold text-agri-800">
                        {order.orderNumber}
                      </span>
                      <p className="text-xs text-[#5b7766]">
                        {new Date(order.createdAt).toLocaleString()} • {order.shippingAddress}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge
                        variant={
                          order.status === 'Delivered'
                            ? 'success'
                            : order.status === 'Cancelled'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {order.status}
                      </Badge>
                      <span className="text-lg font-extrabold text-[#1c2b22]">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#faf8f2] border border-[#efeade] text-xs flex justify-between"
                      >
                        <span>
                          <strong>{item.name}</strong> × {item.quantity} {item.unit}
                        </span>
                        <span className="font-bold text-agri-800">
                          {formatCurrency(item.finalPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <OrderTracker status={order.status} />
                </Card>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <SearchBar
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${roleName.toLowerCase()} supplies...`}
                className="md:w-96"
              />
              <div className="flex flex-wrap gap-1.5">
                {['All', ...PRODUCT_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      category === cat
                        ? 'bg-agri-600 text-white'
                        : 'bg-white border border-[#e6e1d3] text-[#395243] hover:bg-agri-50'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {activeCatalog.length === 0 ? (
              <EmptyState
                title="No matching products"
                description="Try switching to 'All Farm Products' or clearing your search filters."
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeCatalog.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddToCart={(p) => addToCart(p._id, p.minBulkQty || 1)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BusinessDashboard;
