import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import SearchBar from '../components/SearchBar';
import ProductCard from '../components/ProductCard';
import Modal from '../components/Modal';
import OrderTracker from '../components/OrderTracker';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import {
  PRODUCT_CATEGORIES,
  productService,
  orderService,
  complaintService,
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
  ShoppingCart,
  ShoppingBag,
  Clock,
  MessageSquareWarning,
  XCircle,
} from 'lucide-react';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const { cart, addToCart } = useCart();
  const toast = useToast();

  const [tab, setTab] = useState('browse');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [complaintsCount, setComplaintsCount] = useState(0);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQty, setDetailQty] = useState(1);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes, compRes] = await Promise.all([
        productService.getAll({
          search: search || undefined,
          category: category !== 'All' ? category : undefined,
        }),
        orderService.getMyOrders(),
        complaintService.getMyComplaints(),
      ]);
      setProducts(prodRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setComplaintsCount((compRes.data.data || []).length);
    } catch {
      toast.error('Failed to load customer dashboard');
    } finally {
      setLoading(false);
    }
  }, [search, category, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const activeOrders = orders.filter(
    (o) => !['Delivered', 'Cancelled'].includes(o.status)
  ).length;

  const handleCancelOrder = async (orderId) => {
    try {
      const res = await orderService.updateStatus(
        orderId,
        'Cancelled',
        'Cancelled by customer'
      );
      toast.info(res.data.message);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
              Welcome, {user?.name}
            </h1>
            <p className="text-sm text-[#4b6355] mt-1">
              Shop fresh farm harvests, track deliveries, and manage your customer orders.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/complaints">
              <Button variant="outline" size="sm">
                <MessageSquareWarning size={15} /> Submit Complaint
              </Button>
            </Link>
            <Link to="/cart">
              <Button size="sm">
                <ShoppingCart size={15} /> View Cart ({cart.itemCount})
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Cart Items"
            value={cart.itemCount}
            subtitle={formatCurrency(cart.totalAmount)}
            icon={ShoppingCart}
            accent="green"
          />
          <StatCard
            title="Total Orders"
            value={orders.length}
            subtitle="All-time farm purchases"
            icon={ShoppingBag}
            accent="emerald"
          />
          <StatCard
            title="Active Orders"
            value={activeOrders}
            subtitle="In progress or shipping"
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="My Complaints"
            value={complaintsCount}
            subtitle="Support & resolution tickets"
            icon={MessageSquareWarning}
            accent="sky"
          />
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#e6e1d3] pb-3">
          <button
            onClick={() => setTab('browse')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'browse'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            Browse Produce ({products.length})
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'orders'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            Order History &amp; Tracking ({orders.length})
          </button>
        </div>

        {loading ? (
          <Loader size="lg" text="Loading your dashboard..." />
        ) : tab === 'browse' ? (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <SearchBar
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search fresh produce..."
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

            {products.length === 0 ? (
              <EmptyState
                title="No products found"
                description="Try another search query or category filter."
              />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onAddToCart={(p) => addToCart(p._id, 1)}
                    onViewDetails={(p) => {
                      setDetailQty(1);
                      setSelectedProduct(p);
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No orders placed yet"
                description="Add farm produce to your cart and place your first order!"
                actionText="Browse Marketplace"
                onAction={() => setTab('browse')}
              />
            ) : (
              orders.map((order) => (
                <Card key={order._id} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efeade] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-agri-800">
                          {order.orderNumber}
                        </span>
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
                      </div>
                      <p className="text-xs text-[#5b7766] mt-0.5">
                        Ordered on {new Date(order.createdAt).toLocaleString()} •{' '}
                        {order.paymentMethod}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-extrabold text-[#1c2b22]">
                        {formatCurrency(order.totalAmount)}
                      </span>
                      {order.status === 'Pending' && (
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleCancelOrder(order._id)}
                        >
                          <XCircle size={13} /> Cancel
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-[#faf8f2] border border-[#efeade] text-xs flex justify-between"
                      >
                        <span>
                          <strong className="text-[#1c2b22]">{item.name}</strong> ×{' '}
                          {item.quantity} {item.unit}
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
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        title={selectedProduct?.name || 'Product Details'}
        size="lg"
      >
        {selectedProduct && (
          <div className="grid md:grid-cols-2 gap-6">
            <img
              src={resolveImageUrl(selectedProduct.image, FALLBACK_PRODUCT_IMAGE)}
              alt={selectedProduct.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
              }}
              className="w-full h-60 object-cover rounded-2xl bg-[#f3efe4]"
            />
            <div className="space-y-4">
              <Badge variant="primary">{selectedProduct.category}</Badge>
              <p className="text-sm text-[#4b6355]">{selectedProduct.description}</p>
              <p className="text-2xl font-extrabold text-agri-800">
                {formatCurrency(selectedProduct.effectivePrice ?? selectedProduct.price)} /{' '}
                {selectedProduct.unit}
              </p>
              <p className="text-xs text-[#4b6355]">
                Farmer: {selectedProduct.farmer?.businessName || selectedProduct.farmer?.name}
              </p>
              <div className="flex gap-3">
                <input
                  type="number"
                  min="1"
                  max={selectedProduct.quantity}
                  value={detailQty}
                  onChange={(e) =>
                    setDetailQty(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-20 border border-[#dcd5c3] rounded-xl px-3 py-2 text-center font-bold"
                />
                <Button
                  className="flex-1"
                  onClick={async () => {
                    const ok = await addToCart(selectedProduct._id, detailQty);
                    if (ok) setSelectedProduct(null);
                  }}
                >
                  <ShoppingCart size={15} /> Add to Cart
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default CustomerDashboard;
