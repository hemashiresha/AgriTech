import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import Card from '../components/Card';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Modal from '../components/Modal';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import ConfirmDialog from '../components/ConfirmDialog';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import {
  SOIL_TYPES,
  WATER_OPTIONS,
  landService,
  leaseService,
} from '../services/agriService';
import {
  FALLBACK_LAND_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import { useToast } from '../context/ToastContext';
import {
  MapPin,
  Maximize2,
  Clock,
  CheckCircle2,
  Plus,
  Edit3,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';

const EMPTY_LAND = {
  title: '',
  location: '',
  district: '',
  state: '',
  acreage: '',
  soilType: 'Alluvial',
  waterAvailability: 'Canal Irrigation',
  rentalPrice: '',
  rentalPeriod: 'Monthly',
  facilities: 'Tube Well, Tractor Access',
  description: '',
  imageUrl: '',
};

const LandownerDashboard = () => {
  const toast = useToast();

  const [tab, setTab] = useState('lands');
  const [loading, setLoading] = useState(true);
  const [lands, setLands] = useState([]);
  const [requests, setRequests] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLand, setEditingLand] = useState(null);
  const [landForm, setLandForm] = useState(EMPTY_LAND);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [landRes, reqRes] = await Promise.all([
        landService.getMyListings(),
        leaseService.getLandownerRequests(),
      ]);
      setLands(landRes.data.data || []);
      setRequests(reqRes.data.data || []);
    } catch {
      toast.error('Failed to load landowner dashboard');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalAcres = lands.reduce((sum, l) => sum + (l.acreage || 0), 0);
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const acceptedCount = requests.filter((r) => r.status === 'Accepted').length;

  const openAddModal = () => {
    setEditingLand(null);
    setLandForm(EMPTY_LAND);
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEditModal = (land) => {
    setEditingLand(land);
    setLandForm({
      title: land.title,
      location: land.location,
      district: land.district || '',
      state: land.state || '',
      acreage: String(land.acreage),
      soilType: land.soilType,
      waterAvailability: land.waterAvailability,
      rentalPrice: String(land.rentalPrice),
      rentalPeriod: land.rentalPeriod || 'Monthly',
      facilities: (land.facilities || []).join(', '),
      description: land.description,
      imageUrl: land.images?.[0] || '',
    });
    setImageFiles([]);
    setModalOpen(true);
  };

  const handleSaveLand = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(landForm).forEach(([k, v]) => {
        fd.append(k, v);
      });
      imageFiles.forEach((file) => fd.append('images', file));

      if (editingLand) {
        await landService.update(editingLand._id, fd);
        toast.success('Agricultural land updated');
      } else {
        await landService.create(fd);
        toast.success('New agricultural land listed');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save land listing');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleAvailability = async (land) => {
    try {
      const res = await landService.toggleAvailability(land._id);
      toast.success(res.data.message);
      loadData();
    } catch {
      toast.error('Failed to update land availability');
    }
  };

  const handleDeleteLand = async () => {
    if (!deleteTarget) return;
    try {
      await landService.remove(deleteTarget._id);
      toast.success('Land listing deleted');
      setDeleteTarget(null);
      loadData();
    } catch {
      toast.error('Failed to delete land');
    }
  };

  const handleLeaseAction = async (requestId, status) => {
    try {
      const res = await leaseService.updateStatus(
        requestId,
        status,
        status === 'Accepted'
          ? 'Approved by landowner. Please contact us to finalize lease agreement.'
          : 'Declined by landowner.'
      );
      toast.success(res.data.message);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update lease request');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
              Landowner Dashboard
            </h1>
            <p className="text-sm text-[#4b6355] mt-1">
              List fertile agricultural plots, manage irrigation/soil details, and review farmer lease requests.
            </p>
          </div>
          <Button onClick={openAddModal}>
            <Plus size={16} /> Add Agricultural Land
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Land Listings"
            value={lands.length}
            subtitle="Total plots published"
            icon={MapPin}
            accent="green"
          />
          <StatCard
            title="Total Acreage"
            value={`${totalAcres} ac`}
            subtitle="Combined farmland area"
            icon={Maximize2}
            accent="earth"
          />
          <StatCard
            title="Pending Requests"
            value={pendingCount}
            subtitle="Awaiting your review"
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="Accepted Leases"
            value={acceptedCount}
            subtitle="Approved farmer leases"
            icon={CheckCircle2}
            accent="emerald"
          />
        </div>

        <div className="flex flex-wrap gap-2 border-b border-[#e6e1d3] pb-3">
          <button
            onClick={() => setTab('lands')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'lands'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            My Land Listings ({lands.length})
          </button>
          <button
            onClick={() => setTab('requests')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
              tab === 'requests'
                ? 'bg-agri-600 text-white'
                : 'bg-white text-[#395243] border border-[#e6e1d3] hover:bg-agri-50'
            }`}
          >
            Lease Requests ({requests.length})
          </button>
        </div>

        {loading ? (
          <Loader size="lg" text="Loading landowner portfolio..." />
        ) : tab === 'lands' ? (
          lands.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No agricultural lands listed yet"
              description="Add your first farmland listing with acreage, soil type, water source, and rental terms."
              actionText="Add Agricultural Land"
              onAction={openAddModal}
            />
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {lands.map((land) => (
                <div key={land._id} className="agri-card overflow-hidden flex flex-col">
                  <div className="h-44 bg-[#f3efe4] relative">
                    <img
                      src={resolveImageUrl(land.images?.[0], FALLBACK_LAND_IMAGE)}
                      alt={land.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_LAND_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <Badge variant="primary">{land.acreage} Acres</Badge>
                      <Badge variant={land.isAvailable ? 'success' : 'warning'}>
                        {land.isAvailable ? 'Available' : 'Leased'}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-[#1c2b22]">{land.title}</h3>
                      <p className="text-xs text-[#4b6355] mt-1">{land.location}</p>
                      <p className="text-xs text-[#5b7766] mt-2">
                        {land.soilType} • {land.waterAvailability}
                      </p>
                      <p className="text-lg font-extrabold text-agri-800 mt-2">
                        {formatCurrency(land.rentalPrice)} / {land.rentalPeriod}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-3 border-t border-[#efeade]">
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => openEditModal(land)}
                      >
                        <Edit3 size={13} /> Edit
                      </Button>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => handleToggleAvailability(land)}
                      >
                        {land.isAvailable ? 'Mark Leased' : 'Mark Available'}
                      </Button>
                      <Button
                        size="xs"
                        variant="danger"
                        onClick={() => setDeleteTarget(land)}
                      >
                        <Trash2 size={13} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <EmptyState
                icon={Clock}
                title="No lease requests yet"
                description="Farmer lease proposals for your published agricultural lands will appear here."
              />
            ) : (
              requests.map((req) => (
                <Card key={req._id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-[#1c2b22]">
                          {req.land?.title || 'Agricultural Land'}
                        </h3>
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
                      </div>
                      <p className="text-xs text-[#4b6355] mt-1">
                        Applicant Farmer: <strong>{req.farmer?.name}</strong> (
                        {req.farmer?.phone}) • {req.farmer?.location || 'India'}
                      </p>
                    </div>
                    <div className="text-right text-xs">
                      <p className="font-extrabold text-base text-agri-800">
                        {formatCurrency(req.offeredPrice)} / mo
                      </p>
                      <p className="text-[#5b7766]">{req.durationMonths} months</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#faf8f2] border border-[#efeade] text-xs space-y-1">
                    <p>
                      <strong>Proposed Crop:</strong> {req.proposedCrop}
                    </p>
                    <p>
                      <strong>Farmer Message:</strong> {req.message}
                    </p>
                  </div>

                  {req.status === 'Pending' && (
                    <div className="flex gap-2 pt-1">
                      <Button
                        size="sm"
                        onClick={() => handleLeaseAction(req._id, 'Accepted')}
                      >
                        <CheckCircle2 size={14} /> Accept Request
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleLeaseAction(req._id, 'Rejected')}
                      >
                        <XCircle size={14} /> Reject
                      </Button>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        )}
      </div>

      {/* Add / Edit Land Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLand ? 'Edit Agricultural Land' : 'List New Agricultural Land'}
        size="lg"
      >
        <form onSubmit={handleSaveLand} className="space-y-4">
          <Input
            label="Land Listing Title"
            value={landForm.title}
            onChange={(e) => setLandForm({ ...landForm, title: e.target.value })}
            placeholder="10-Acre Irrigated Alluvial Farm Plot"
            required
          />

          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Location / Village"
              value={landForm.location}
              onChange={(e) => setLandForm({ ...landForm, location: e.target.value })}
              placeholder="Indri Road"
              required
            />
            <Input
              label="District"
              value={landForm.district}
              onChange={(e) => setLandForm({ ...landForm, district: e.target.value })}
              placeholder="Karnal"
            />
            <Input
              label="State"
              value={landForm.state}
              onChange={(e) => setLandForm({ ...landForm, state: e.target.value })}
              placeholder="Haryana"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <Input
              label="Acreage (Acres)"
              type="number"
              step="0.1"
              min="0.1"
              value={landForm.acreage}
              onChange={(e) => setLandForm({ ...landForm, acreage: e.target.value })}
              required
            />
            <Select
              label="Soil Type"
              value={landForm.soilType}
              onChange={(e) => setLandForm({ ...landForm, soilType: e.target.value })}
              options={SOIL_TYPES}
              placeholder=""
              required
            />
            <Select
              label="Water Availability"
              value={landForm.waterAvailability}
              onChange={(e) =>
                setLandForm({ ...landForm, waterAvailability: e.target.value })
              }
              options={WATER_OPTIONS}
              placeholder=""
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Rental Price (₹)"
              type="number"
              min="0"
              value={landForm.rentalPrice}
              onChange={(e) => setLandForm({ ...landForm, rentalPrice: e.target.value })}
              required
            />
            <Select
              label="Rental Period"
              value={landForm.rentalPeriod}
              onChange={(e) => setLandForm({ ...landForm, rentalPeriod: e.target.value })}
              options={['Monthly', 'Seasonal', 'Yearly']}
              placeholder=""
            />
          </div>

          <Input
            label="Facilities (comma-separated)"
            value={landForm.facilities}
            onChange={(e) => setLandForm({ ...landForm, facilities: e.target.value })}
            placeholder="Tube Well, Storage Shed, Fencing"
          />

          <Textarea
            label="Description"
            rows={3}
            value={landForm.description}
            onChange={(e) => setLandForm({ ...landForm, description: e.target.value })}
            placeholder="Describe soil fertility, road connectivity, crops suited..."
            required
          />

          <div className="grid sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4b6355] mb-1.5">
                Upload Land Images
              </label>
              <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-agri-400 bg-agri-50/60 text-agri-800 text-xs font-bold cursor-pointer hover:bg-agri-50">
                <Upload size={15} />
                <span className="truncate">
                  {imageFiles.length > 0
                    ? `${imageFiles.length} image(s) selected`
                    : 'Choose up to 5 images'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
                />
              </label>
            </div>
            <Input
              label="Or Image URL"
              value={landForm.imageUrl}
              onChange={(e) => setLandForm({ ...landForm, imageUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingLand ? 'Update Land' : 'Publish Land'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Land Listing"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmText="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteLand}
      />
    </DashboardLayout>
  );
};

export default LandownerDashboard;
