import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Table from '../components/Table';
import Modal from '../components/Modal';
import SearchBar from '../components/SearchBar';
import Loader from '../components/Loader';
import { HorizontalBarChart, VerticalBarChart } from '../components/Charts';
import {
  USER_ROLES,
  ORDER_STATUSES,
  adminService,
  productService,
  landService,
  orderService,
  complaintService,
} from '../services/agriService';
import { formatCurrency } from '../assets/images';
import { useToast } from '../context/ToastContext';
import {
  Users,
  Tractor,
  ShoppingBag,
  Package,
  MapPin,
  MessageSquareWarning,
  IndianRupee,
  Trash2,
  UserCheck,
  UserX,
  CheckCircle2,
} from 'lucide-react';

const AdminDashboard = () => {
  const toast = useToast();

  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [lands, setLands] = useState([]);
  const [complaints, setComplaints] = useState([]);

  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');

  // Complaint review modal
  const [activeComplaint, setActiveComplaint] = useState(null);
  const [complaintStatus, setComplaintStatus] = useState('Resolved');
  const [adminResponse, setAdminResponse] = useState('');
  const [updatingComplaint, setUpdatingComplaint] = useState(false);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, prodRes, ordRes, landRes, compRes] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers({
          search: userSearch || undefined,
          role: userRoleFilter !== 'All' ? userRoleFilter : undefined,
        }),
        productService.getAll(),
        adminService.getOrders(),
        landService.getAll(),
        complaintService.getAllAdmin(),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data || []);
      setProducts(prodRes.data.data || []);
      setOrders(ordRes.data.data || []);
      setLands(landRes.data.data || []);
      setComplaints(compRes.data.data || []);
    } catch {
      toast.error('Failed to load administrator dashboard');
    } finally {
      setLoading(false);
    }
  }, [userSearch, userRoleFilter, toast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleUser = async (userId) => {
    try {
      const res = await adminService.toggleUserStatus(userId);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await adminService.updateUserRole(userId, role);
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await adminService.deleteUser(userId);
      toast.info('User removed');
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete user');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await productService.remove(id);
      toast.info('Product removed');
      loadAdminData();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleToggleProduct = async (id) => {
    try {
      const res = await productService.toggleAvailability(id);
      toast.success(res.data.message);
      loadAdminData();
    } catch {
      toast.error('Failed to update product');
    }
  };

  const handleOrderStatus = async (orderId, status) => {
    try {
      const res = await orderService.updateStatus(orderId, status, 'Updated by Admin');
      toast.success(res.data.message);
      loadAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    }
  };

  const handleToggleLand = async (id) => {
    try {
      const res = await landService.toggleAvailability(id);
      toast.success(res.data.message);
      loadAdminData();
    } catch {
      toast.error('Failed to update land');
    }
  };

  const handleDeleteLand = async (id) => {
    try {
      await landService.remove(id);
      toast.info('Land listing deleted');
      loadAdminData();
    } catch {
      toast.error('Failed to delete land');
    }
  };

  const openComplaintModal = (c) => {
    setActiveComplaint(c);
    setComplaintStatus(c.status);
    setAdminResponse(c.adminResponse || '');
  };

  const handleUpdateComplaint = async (e) => {
    e.preventDefault();
    setUpdatingComplaint(true);
    try {
      const res = await complaintService.updateStatus(activeComplaint._id, {
        status: complaintStatus,
        adminResponse,
      });
      toast.success(res.data.message);
      setActiveComplaint(null);
      loadAdminData();
    } catch {
      toast.error('Failed to update complaint');
    } finally {
      setUpdatingComplaint(false);
    }
  };

  const totals = stats?.totals || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
            Administrator Control Panel
          </h1>
          <p className="text-sm text-[#4b6355] mt-1">
            Monitor AgriTech platform growth, manage users &amp; roles, oversee marketplace
            listings, orders, farmland, and resolve complaints.
          </p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Users"
            value={totals.totalUsers ?? 0}
            subtitle={`${totals.totalFarmers ?? 0} Farmers • ${totals.totalCustomers ?? 0} Customers`}
            icon={Users}
            accent="green"
          />
          <StatCard
            title="Total Products"
            value={totals.totalProducts ?? 0}
            subtitle={`${totals.activeOffers ?? 0} Active Daily/Weekly Offers`}
            icon={Package}
            accent="emerald"
          />
          <StatCard
            title="Total Orders"
            value={totals.totalOrders ?? 0}
            subtitle={`Revenue: ${formatCurrency(totals.totalRevenue)}`}
            icon={ShoppingBag}
            accent="amber"
          />
          <StatCard
            title="Lands & Complaints"
            value={`${totals.totalLands ?? 0} / ${totals.totalComplaints ?? 0}`}
            subtitle={`${totals.openComplaints ?? 0} Open/In-Review Complaints`}
            icon={MapPin}
            accent="sky"
          />
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#e6e1d3] pb-3">
          {[
            { id: 'overview', label: 'Analytics & Charts' },
            { id: 'users', label: `Users (${users.length})` },
            { id: 'products', label: `Products (${products.length})` },
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'lands', label: `Land Listings (${lands.length})` },
            { id: 'complaints', label: `Complaints (${complaints.length})` },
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

        {loading && !stats ? (
          <Loader size="lg" text="Loading platform telemetry..." />
        ) : (
          <>
            {/* OVERVIEW & CHARTS */}
            {tab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <StatCard title="Farmers" value={totals.totalFarmers} icon={Tractor} accent="green" />
                  <StatCard title="Customers" value={totals.totalCustomers} icon={Users} accent="sky" />
                  <StatCard title="B2B & Goshalas" value={totals.totalBusinesses} icon={ShoppingBag} accent="earth" />
                  <StatCard title="Platform Revenue" value={formatCurrency(totals.totalRevenue)} icon={IndianRupee} accent="emerald" />
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                  <Card title="Orders by Status">
                    <VerticalBarChart data={stats.charts.ordersByStatus} />
                  </Card>
                  <Card title="Users by Role">
                    <HorizontalBarChart
                      data={stats.charts.usersByRole}
                      color="bg-agri-600"
                    />
                  </Card>
                  <Card title="Products by Category">
                    <HorizontalBarChart
                      data={stats.charts.productsByCategory}
                      color="bg-amber-500"
                    />
                  </Card>
                </div>
              </div>
            )}

            {/* USERS MANAGEMENT */}
            {tab === 'users' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <SearchBar
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search user name, email, or organization..."
                    className="sm:w-96"
                  />
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value)}
                    className="bg-white border border-[#dcd5c3] rounded-xl px-3.5 py-2 text-sm font-medium"
                  >
                    <option value="All">All Roles</option>
                    {USER_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <Table
                  headers={['User', 'Phone', 'Role', 'Status', 'Actions']}
                  data={users}
                  renderRow={(u) => (
                    <tr key={u._id} className="hover:bg-[#faf8f2]/70">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-sm text-[#1c2b22]">{u.name}</p>
                        <p className="text-xs text-[#5b7766]">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[#4b6355]">{u.phone}</td>
                      <td className="px-5 py-3.5">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="bg-[#faf8f2] border border-[#dcd5c3] rounded-lg px-2 py-1 text-xs font-semibold"
                        >
                          {USER_ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant={u.isActive ? 'success' : 'danger'}>
                          {u.isActive ? 'Active' : 'Deactivated'}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Button
                            size="xs"
                            variant={u.isActive ? 'secondary' : 'primary'}
                            onClick={() => handleToggleUser(u._id)}
                          >
                            {u.isActive ? (
                              <>
                                <UserX size={13} /> Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck size={13} /> Activate
                              </>
                            )}
                          </Button>
                          <Button
                            size="xs"
                            variant="danger"
                            onClick={() => handleDeleteUser(u._id)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )}
                />
              </div>
            )}

            {/* PRODUCTS MANAGEMENT */}
            {tab === 'products' && (
              <Table
                headers={['Product', 'Farmer', 'Category', 'Price', 'Stock', 'Status', 'Actions']}
                data={products}
                renderRow={(p) => (
                  <tr key={p._id}>
                    <td className="px-5 py-3.5 text-sm font-bold text-[#1c2b22]">
                      {p.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#4b6355]">
                      {p.farmer?.businessName || p.farmer?.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs">{p.category}</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-agri-800">
                      {formatCurrency(p.price)}/{p.unit}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold">
                      {p.quantity} {p.unit}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={p.isAvailable ? 'success' : 'danger'}>
                        {p.isAvailable ? 'Available' : 'Paused'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => handleToggleProduct(p._id)}
                        >
                          Toggle
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleDeleteProduct(p._id)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            )}

            {/* ORDERS MONITORING */}
            {tab === 'orders' && (
              <Table
                headers={['Order #', 'Buyer', 'Items', 'Total', 'Date', 'Status']}
                data={orders}
                renderRow={(o) => (
                  <tr key={o._id}>
                    <td className="px-5 py-3.5 text-sm font-extrabold text-agri-800">
                      {o.orderNumber}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-bold text-[#1c2b22]">{o.buyer?.name}</p>
                      <p className="text-[#5b7766]">{o.buyerRole}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      {o.items?.map((i) => `${i.name} (${i.quantity})`).join(', ')}
                    </td>
                    <td className="px-5 py-3.5 text-sm font-bold">
                      {formatCurrency(o.totalAmount)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#5b7766]">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={o.status}
                        onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                        className="bg-[#faf8f2] border border-[#dcd5c3] rounded-lg px-2.5 py-1 text-xs font-bold"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                )}
              />
            )}

            {/* LANDS MANAGEMENT */}
            {tab === 'lands' && (
              <Table
                headers={['Title', 'Location', 'Landowner', 'Acreage', 'Rent', 'Status', 'Actions']}
                data={lands}
                renderRow={(l) => (
                  <tr key={l._id}>
                    <td className="px-5 py-3.5 text-sm font-bold text-[#1c2b22]">{l.title}</td>
                    <td className="px-5 py-3.5 text-xs text-[#4b6355]">{l.location}</td>
                    <td className="px-5 py-3.5 text-xs">{l.landowner?.name}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold">{l.acreage} ac</td>
                    <td className="px-5 py-3.5 text-sm font-bold text-agri-800">
                      {formatCurrency(l.rentalPrice)}/{l.rentalPeriod}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={l.isAvailable ? 'success' : 'warning'}>
                        {l.isAvailable ? 'Available' : 'Leased'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="secondary"
                          onClick={() => handleToggleLand(l._id)}
                        >
                          Toggle
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleDeleteLand(l._id)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            )}

            {/* COMPLAINTS MANAGEMENT */}
            {tab === 'complaints' && (
              <div className="space-y-4">
                {complaints.length === 0 ? (
                  <Card className="text-center text-sm text-[#4b6355]">
                    No complaints submitted yet.
                  </Card>
                ) : (
                  complaints.map((c) => (
                    <Card key={c._id} className="space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <MessageSquareWarning size={16} className="text-amber-600" />
                            <h3 className="font-bold text-[#1c2b22]">{c.subject}</h3>
                            <Badge
                              variant={
                                c.status === 'Resolved' || c.status === 'Closed'
                                  ? 'success'
                                  : c.status === 'In Review'
                                  ? 'warning'
                                  : 'danger'
                              }
                            >
                              {c.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#5b7766] mt-0.5">
                            Filed by <strong>{c.user?.name}</strong> ({c.userRole}) •{' '}
                            {c.category} • {new Date(c.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button size="xs" onClick={() => openComplaintModal(c)}>
                          <CheckCircle2 size={13} /> Review / Resolve
                        </Button>
                      </div>
                      <p className="text-sm text-[#4b6355]">{c.description}</p>
                      {c.adminResponse && (
                        <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-xs text-agri-900">
                          <strong>Admin Response:</strong> {c.adminResponse}
                        </div>
                      )}
                    </Card>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Complaint Review Modal */}
      <Modal
        isOpen={Boolean(activeComplaint)}
        onClose={() => setActiveComplaint(null)}
        title="Review & Update Complaint"
      >
        {activeComplaint && (
          <form onSubmit={handleUpdateComplaint} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#faf8f2] border border-[#e6e1d3] text-sm">
              <p className="font-bold text-[#1c2b22]">{activeComplaint.subject}</p>
              <p className="text-xs text-[#4b6355] mt-1">{activeComplaint.description}</p>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
                Complaint Status
              </label>
              <select
                value={complaintStatus}
                onChange={(e) => setComplaintStatus(e.target.value)}
                className="w-full bg-white border border-[#dcd5c3] rounded-xl px-4 py-2.5 text-sm"
              >
                {['Open', 'In Review', 'Resolved', 'Closed'].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
                Admin Response / Resolution Notes
              </label>
              <textarea
                rows={3}
                value={adminResponse}
                onChange={(e) => setAdminResponse(e.target.value)}
                placeholder="Write resolution details for the user..."
                className="w-full bg-white border border-[#dcd5c3] rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setActiveComplaint(null)}>
                Cancel
              </Button>
              <Button type="submit" disabled={updatingComplaint}>
                {updatingComplaint ? 'Saving...' : 'Update Complaint'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default AdminDashboard;
