import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import OrderTracker from '../components/OrderTracker';
import { HorizontalBarChart } from '../components/Charts';
import {
  PRODUCT_CATEGORIES,
  ORDER_STATUSES,
  productService,
  offerService,
  orderService,
  leaseService,
} from '../services/agriService';
import {
  FALLBACK_PRODUCT_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Package,
  Boxes,
  ShoppingBag,
  IndianRupee,
  Plus,
  Edit3,
  Trash2,
  Tag,
  MapPin,
  ToggleLeft,
  ToggleRight,
  Upload,
} from 'lucide-react';

const EMPTY_PRODUCT = {
  name: '',
  category: 'Vegetables',
  description: '',
  price: '',
  unit: 'kg',
  quantity: '',
  grade: 'Farm Fresh',
  origin: '',
  image: '',
  eligibleRoles: ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'],
};

const BUYER_ROLES = ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'];

const FarmerDashboard = () => {
  const { user } = useAuth();
  const toast = useToast();

  const [tab, setTab] = useState('products');
  const [loading, setLoading] = useState(true);

  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [leaseRequests, setLeaseRequests] = useState([]);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [imageFile, setImageFile] = useState(null);
  const [savingProduct, setSavingProduct] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Offer modal
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [offerForm, setOfferForm] = useState({
    productId: '',
    title: '',
    description: '',
    offerType: 'Daily',
    discountPercent: '10',
    validUntil: '',
  });
  const [savingOffer, setSavingOffer] = useState(false);

  const fetchFarmerData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, offRes, ordRes, leaseRes] = await Promise.all([
        productService.getMyListings(),
        offerService.getMyOffers(),
        orderService.getFarmerOrders(),
        leaseService.getMyRequests(),
      ]);
      setProducts(prodRes.data.data || []);
      setOffers(offRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setTotalEarnings(ordRes.data.totalEarnings || 0);
      setLeaseRequests(leaseRes.data.data || []);
    } catch {
      toast.error('Failed to load farmer dashboard data');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchFarmerData();
  }, [fetchFarmerData]);

  const totalStock = products.reduce((sum, p) => sum + (p.quantity || 0), 0);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({ ...EMPTY_PRODUCT, origin: user?.location || '' });
    setImageFile(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category,
      description: prod.description,
      price: String(prod.price),
      unit: prod.unit || 'kg',
      quantity: String(prod.quantity),
      grade: prod.grade || 'Farm Fresh',
      origin: prod.origin || '',
      image: prod.image || '',
      eligibleRoles: prod.eligibleRoles?.length ? prod.eligibleRoles : BUYER_ROLES,
    });
    setImageFile(null);
    setProductModalOpen(true);
  };

  const toggleEligibleRole = (role) => {
    setProductForm((prev) => {
      const exists = prev.eligibleRoles.includes(role);
      const next = exists
        ? prev.eligibleRoles.filter((r) => r !== role)
        : [...prev.eligibleRoles, role];
      return { ...prev, eligibleRoles: next.length > 0 ? next : [role] };
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const fd = new FormData();
      fd.append('name', productForm.name);
      fd.append('category', productForm.category);
      fd.append('description', productForm.description);
      fd.append('price', productForm.price);
      fd.append('unit', productForm.unit);
      fd.append('quantity', productForm.quantity);
      fd.append('grade', productForm.grade);
      fd.append('origin', productForm.origin);
      fd.append('eligibleRoles', JSON.stringify(productForm.eligibleRoles));
      if (imageFile) {
        fd.append('image', imageFile);
      } else if (productForm.image) {
        fd.append('image', productForm.image);
      }

      if (editingProduct) {
        await productService.update(editingProduct._id, fd);
        toast.success('Product updated successfully');
      } else {
        await productService.create(fd);
        toast.success('New product added to marketplace');
      }
      setProductModalOpen(false);
      fetchFarmerData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleAvailability = async (prod) => {
    try {
      const res = await productService.toggleAvailability(prod._id);
      toast.success(res.data.message);
      fetchFarmerData();
    } catch {
      toast.error('Failed to update availability');
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    try {
      await productService.remove(deleteTarget._id);
      toast.success('Product deleted');
      setDeleteTarget(null);
      fetchFarmerData();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    setSavingOffer(true);
    try {
      const res = await offerService.create(offerForm);
      toast.success(res.data.message);
      setOfferModalOpen(false);
      setOfferForm({
        productId: '',
        title: '',
        description: '',
        offerType: 'Daily',
        discountPercent: '10',
        validUntil: '',
      });
      fetchFarmerData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create offer');
    } finally {
      setSavingOffer(false);
    }
  };

  const handleToggleOffer = async (id) => {
    try {
      const res = await offerService.toggle(id);
      toast.success(res.data.message);
      fetchFarmerData();
    } catch {
      toast.error('Failed to toggle offer');
    }
  };

  const handleDeleteOffer = async (id) => {
    try {
      await offerService.remove(id);
      toast.info('Offer removed');
      fetchFarmerData();
    } catch {
      toast.error('Failed to remove offer');
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const res = await orderService.updateStatus(orderId, newStatus);
      toast.success(res.data.message);
      fetchFarmerData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const categoryStockChart = PRODUCT_CATEGORIES.map((cat) => ({
    label: cat,
    value: products
      .filter((p) => p.category === cat)
      .reduce((acc, p) => acc + (p.quantity || 0), 0),
  })).filter((c) => c.value > 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
              Farmer Dashboard
            </h1>
            <p className="text-sm text-[#4b6355] mt-1">
              Manage your agricultural products, daily/weekly offers, orders, and leased lands.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                setOfferForm((prev) => ({
                  ...prev,
                  productId: products[0]?._id || '',
                }));
                setOfferModalOpen(true);
              }}
              disabled={products.length === 0}
            >
              <Tag size={16} />
              <span>Create Offer</span>
            </Button>
            <Button onClick={openAddProduct}>
              <Plus size={16} />
              <span>Add Product</span>
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Products"
            value={products.length}
            subtitle="Active marketplace listings"
            icon={Package}
            accent="green"
          />
          <StatCard
            title="Available Stock"
            value={totalStock.toLocaleString()}
            subtitle="Total units in inventory"
            icon={Boxes}
            accent="emerald"
          />
          <StatCard
            title="Total Orders"
            value={orders.length}
            subtitle="Customer & business orders"
            icon={ShoppingBag}
            accent="amber"
          />
          <StatCard
            title="Total Earnings"
            value={formatCurrency(totalEarnings)}
            subtitle="Excludes cancelled orders"
            icon={IndianRupee}
            accent="earth"
          />
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#e6e1d3] pb-3">
          {[
            { id: 'products', label: `Products (${products.length})` },
            { id: 'offers', label: `Daily & Weekly Offers (${offers.length})` },
            { id: 'orders', label: `Customer Orders (${orders.length})` },
            { id: 'leases', label: `Land Lease Requests (${leaseRequests.length})` },
            { id: 'analytics', label: 'Sales & Stock Charts' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                tab === t.id
                  ? 'bg-agri-600 text-white'
                  : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <Loader size="lg" text="Loading farm workspace..." />
        ) : (
          <>
            {/* PRODUCTS TAB */}
            {tab === 'products' && (
              <Table
                headers={['Product', 'Category', 'Price', 'Stock', 'Status', 'Actions']}
                data={products}
                emptyMessage="You haven't added any agricultural products yet. Click 'Add Product' to start selling!"
                renderRow={(prod) => (
                  <tr key={prod._id} className="hover:bg-[#faf8f2]/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={resolveImageUrl(prod.image, FALLBACK_PRODUCT_IMAGE)}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                          }}
                          className="h-12 w-12 rounded-xl object-cover bg-[#f3efe4] shrink-0"
                        />
                        <div>
                          <p className="font-bold text-sm text-[#1c2b22]">{prod.name}</p>
                          <p className="text-xs text-[#5b7766]">{prod.grade}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-[#395243]">{prod.category}</td>
                    <td className="px-5 py-4 text-sm font-bold text-agri-800">
                      {formatCurrency(prod.price)} / {prod.unit}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold">
                      {prod.quantity} {prod.unit}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => handleToggleAvailability(prod)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold"
                        title="Toggle availability"
                      >
                        {prod.isAvailable ? (
                          <Badge variant="success">
                            <ToggleRight size={14} /> Available
                          </Badge>
                        ) : (
                          <Badge variant="danger">
                            <ToggleLeft size={14} /> Unavailable
                          </Badge>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => openEditProduct(prod)}
                        >
                          <Edit3 size={13} /> Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => setDeleteTarget(prod)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            )}

            {/* OFFERS TAB */}
            {tab === 'offers' && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {offers.length === 0 ? (
                  <div className="col-span-full agri-card p-8 text-center text-sm text-[#4b6355]">
                    No active Daily or Weekly offers yet. Click "Create Offer" to promote your produce!
                  </div>
                ) : (
                  offers.map((off) => (
                    <Card key={off._id} className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge variant={off.offerType === 'Daily' ? 'warning' : 'primary'}>
                          {off.offerType} Deal • {off.discountPercent}% OFF
                        </Badge>
                        <Badge variant={off.isActive ? 'success' : 'secondary'}>
                          {off.isActive ? 'Active' : 'Paused'}
                        </Badge>
                      </div>
                      <h3 className="font-bold text-[#1c2b22]">{off.title}</h3>
                      <p className="text-xs font-semibold text-agri-700">
                        Product: {off.product?.name || 'Product'}
                      </p>
                      {off.description && (
                        <p className="text-xs text-[#4b6355]">{off.description}</p>
                      )}
                      <p className="text-xs text-[#5b7766]">
                        Valid until: {new Date(off.validUntil).toLocaleDateString()}
                      </p>
                      <div className="flex gap-2 pt-2 border-t border-[#efeade]">
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => handleToggleOffer(off._id)}
                        >
                          {off.isActive ? 'Pause' : 'Activate'}
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleDeleteOffer(off._id)}
                        >
                          Delete
                        </Button>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* ORDERS TAB */}
            {tab === 'orders' && (
              <div className="space-y-4">
                {orders.length === 0 ? (
                  <Card className="text-center text-sm text-[#4b6355]">
                    No customer orders received yet.
                  </Card>
                ) : (
                  orders.map((order) => (
                    <Card key={order._id} className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#efeade] pb-3">
                        <div>
                          <span className="text-sm font-extrabold text-agri-800">
                            {order.orderNumber}
                          </span>
                          <p className="text-xs text-[#4b6355]">
                            Buyer: <span className="font-semibold">{order.buyer?.name}</span> ({order.buyerRole}) • {order.phone}
                          </p>
                          <p className="text-xs text-[#5b7766]">
                            Deliver to: {order.shippingAddress}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-lg font-extrabold text-[#1c2b22]">
                            {formatCurrency(order.totalAmount)}
                          </span>
                          <select
                            value={order.status}
                            onChange={(e) =>
                              handleOrderStatusChange(order._id, e.target.value)
                            }
                            className="bg-[#faf8f2] border border-[#dcd5c3] rounded-xl px-3 py-1.5 text-xs font-bold text-[#1c2b22] focus:ring-2 focus:ring-agri-500"
                          >
                            {ORDER_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {order.items.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-xl bg-[#faf8f2] border border-[#efeade] text-xs flex justify-between"
                          >
                            <span className="font-semibold text-[#1c2b22]">
                              {item.name} × {item.quantity} {item.unit}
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

            {/* LEASE REQUESTS TAB */}
            {tab === 'leases' && (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Link to="/lands">
                    <Button size="sm">
                      <MapPin size={14} /> Browse Available Lands
                    </Button>
                  </Link>
                </div>
                <Table
                  headers={['Land Plot', 'Location', 'Proposed Crop', 'Duration', 'Offer', 'Status']}
                  data={leaseRequests}
                  emptyMessage="You haven't submitted any agricultural land lease requests yet."
                  renderRow={(req) => (
                    <tr key={req._id}>
                      <td className="px-5 py-4 text-sm font-bold text-[#1c2b22]">
                        {req.land?.title || 'Land Plot'}
                      </td>
                      <td className="px-5 py-4 text-xs text-[#4b6355]">
                        {req.land?.location}
                      </td>
                      <td className="px-5 py-4 text-sm">{req.proposedCrop}</td>
                      <td className="px-5 py-4 text-sm">{req.durationMonths} months</td>
                      <td className="px-5 py-4 text-sm font-bold text-agri-800">
                        {formatCurrency(req.offeredPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          variant={
                            req.status === 'Accepted'
                              ? 'success'
                              : req.status === 'Rejected'
                              ? 'danger'
                              : 'warning'
                          }
                        >
                          {req.status}
                        </Badge>
                      </td>
                    </tr>
                  )}
                />
              </div>
            )}

            {/* ANALYTICS TAB */}
            {tab === 'analytics' && (
              <div className="grid md:grid-cols-2 gap-6">
                <Card title="Inventory Stock by Category">
                  {categoryStockChart.length > 0 ? (
                    <HorizontalBarChart data={categoryStockChart} />
                  ) : (
                    <p className="text-sm text-[#5b7766]">Add products to see stock analytics.</p>
                  )}
                </Card>
                <Card title="Order Fulfillment Breakdown">
                  <HorizontalBarChart
                    color="bg-amber-500"
                    data={ORDER_STATUSES.map((s) => ({
                      label: s,
                      value: orders.filter((o) => o.status === s).length,
                    }))}
                  />
                </Card>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? 'Edit Agricultural Product' : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Product Name"
              value={productForm.name}
              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
              placeholder="Organic Alphonso Mangoes"
              required
            />
            <Select
              label="Category"
              value={productForm.category}
              onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
              options={PRODUCT_CATEGORIES}
              placeholder=""
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Price (₹)"
              type="number"
              min="0"
              step="0.01"
              value={productForm.price}
              onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
              required
            />
            <Input
              label="Quantity"
              type="number"
              min="0"
              value={productForm.quantity}
              onChange={(e) => setProductForm({ ...productForm, quantity: e.target.value })}
              required
            />
            <Select
              label="Unit"
              value={productForm.unit}
              onChange={(e) => setProductForm({ ...productForm, unit: e.target.value })}
              options={['kg', 'quintal', 'dozen', 'litre', 'bundle', 'crate']}
              placeholder=""
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Grade / Quality"
              value={productForm.grade}
              onChange={(e) => setProductForm({ ...productForm, grade: e.target.value })}
              placeholder="Organic Grade A / Juice Grade"
            />
            <Input
              label="Farm Origin"
              value={productForm.origin}
              onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })}
              placeholder="Nashik, Maharashtra"
            />
          </div>

          <Textarea
            label="Description"
            rows={3}
            value={productForm.description}
            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
            placeholder="Describe harvest freshness, cultivation method, and packaging..."
            required
          />

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355]">
              Eligible Buyer Dashboards
            </label>
            <div className="flex flex-wrap gap-2">
              {BUYER_ROLES.map((r) => {
                const checked = productForm.eligibleRoles.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => toggleEligibleRole(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                      checked
                        ? 'bg-agri-600 border-agri-600 text-white'
                        : 'bg-white border-[#dcd5c3] text-[#4b6355]'
                    }`}
                  >
                    {r}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
                Upload Image File
              </label>
              <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-agri-400 bg-agri-50/60 text-agri-800 text-xs font-bold cursor-pointer hover:bg-agri-50">
                <Upload size={15} />
                <span className="truncate">
                  {imageFile ? imageFile.name : 'Choose JPG/PNG/WEBP'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            <Input
              label="Or Image URL"
              value={productForm.image}
              onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setProductModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingProduct}>
              {savingProduct
                ? 'Saving...'
                : editingProduct
                ? 'Update Product'
                : 'Publish Product'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Create Offer Modal */}
      <Modal
        isOpen={offerModalOpen}
        onClose={() => setOfferModalOpen(false)}
        title="Create Daily / Weekly Special Offer"
      >
        <form onSubmit={handleCreateOffer} className="space-y-4">
          <Select
            label="Select Product"
            value={offerForm.productId}
            onChange={(e) => setOfferForm({ ...offerForm, productId: e.target.value })}
            options={products.map((p) => ({
              value: p._id,
              label: `${p.name} (${formatCurrency(p.price)}/${p.unit})`,
            }))}
            required
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Offer Type"
              value={offerForm.offerType}
              onChange={(e) => setOfferForm({ ...offerForm, offerType: e.target.value })}
              options={['Daily', 'Weekly']}
              placeholder=""
              required
            />
            <Input
              label="Discount (%)"
              type="number"
              min="1"
              max="90"
              value={offerForm.discountPercent}
              onChange={(e) =>
                setOfferForm({ ...offerForm, discountPercent: e.target.value })
              }
              required
            />
          </div>
          <Input
            label="Offer Title"
            value={offerForm.title}
            onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
            placeholder="Weekend Harvest Saver"
            required
          />
          <Input
            label="Valid Until (Optional)"
            type="date"
            value={offerForm.validUntil}
            onChange={(e) => setOfferForm({ ...offerForm, validUntil: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={2}
            value={offerForm.description}
            onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
            placeholder="Freshly picked discount deal..."
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setOfferModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingOffer}>
              {savingOffer ? 'Creating...' : 'Launch Offer'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to remove "${deleteTarget?.name}" from the marketplace?`}
        confirmText="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteProduct}
      />
    </DashboardLayout>
  );
};

export default FarmerDashboard;
