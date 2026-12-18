import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchBar from '../components/SearchBar';
import Modal from '../components/Modal';
import Button from '../components/Button';
import Badge from '../components/Badge';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import {
  landService,
  leaseService,
  SOIL_TYPES,
  WATER_OPTIONS,
} from '../services/agriService';
import {
  FALLBACK_LAND_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MapPin,
  Droplets,
  Layers,
  User,
  Phone,
  Send,
  Maximize2,
  CheckCircle2,
} from 'lucide-react';

const LandLeasing = () => {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [lands, setLands] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [soilType, setSoilType] = useState('All');
  const [waterAvailability, setWaterAvailability] = useState('All');
  const [minAcreage, setMinAcreage] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const [selectedLand, setSelectedLand] = useState(null);
  const [leaseForm, setLeaseForm] = useState({
    durationMonths: '12',
    proposedCrop: '',
    offeredPrice: '',
    message: '',
  });
  const [submittingLease, setSubmittingLease] = useState(false);

  const fetchLands = useCallback(async () => {
    setLoading(true);
    try {
      const res = await landService.getAll({
        search: search || undefined,
        soilType: soilType !== 'All' ? soilType : undefined,
        waterAvailability: waterAvailability !== 'All' ? waterAvailability : undefined,
        minAcreage: minAcreage || undefined,
        maxPrice: maxPrice || undefined,
      });
      setLands(res.data.data || []);
    } catch {
      toast.error('Failed to load agricultural lands');
    } finally {
      setLoading(false);
    }
  }, [search, soilType, waterAvailability, minAcreage, maxPrice, toast]);

  useEffect(() => {
    fetchLands();
  }, [fetchLands]);

  const openLandModal = (land) => {
    setSelectedLand(land);
    setLeaseForm({
      durationMonths: '12',
      proposedCrop: '',
      offeredPrice: String(land.rentalPrice || ''),
      message: '',
    });
  };

  const handleLeaseSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.info('Please sign in as a Farmer to send a lease request');
      navigate('/login');
      return;
    }
    if (user.role !== 'Farmer' && user.role !== 'Admin') {
      toast.error('Only Farmer accounts can submit agricultural land lease requests.');
      return;
    }

    setSubmittingLease(true);
    try {
      const res = await leaseService.create({
        landId: selectedLand._id,
        durationMonths: Number(leaseForm.durationMonths),
        proposedCrop: leaseForm.proposedCrop,
        offeredPrice: Number(leaseForm.offeredPrice),
        message: leaseForm.message,
      });
      toast.success(res.data.message);
      setSelectedLand(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit lease request');
    } finally {
      setSubmittingLease(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2]">
      <Navbar />

      <div className="bg-gradient-to-r from-[#14532d] to-earth-700 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-200 bg-white/10 px-3 py-1 rounded-full">
            <MapPin size={13} /> Land Leasing Marketplace
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            Agricultural Land Leasing
          </h1>
          <p className="text-agri-100 text-sm sm:text-base mt-1 max-w-2xl">
            Browse verified irrigated and fertile farmlands. Farmers can inspect soil &amp;
            water details and submit lease proposals directly to landowners.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Filter Bar */}
        <div className="agri-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2">
            <SearchBar
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search location, district, state..."
            />
          </div>
          <select
            value={soilType}
            onChange={(e) => setSoilType(e.target.value)}
            className="bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none"
          >
            <option value="All">All Soil Types</option>
            {SOIL_TYPES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={waterAvailability}
            onChange={(e) => setWaterAvailability(e.target.value)}
            className="bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none"
          >
            <option value="All">All Water Sources</option>
            {WATER_OPTIONS.map((w) => (
              <option key={w} value={w}>
                {w}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0"
            value={minAcreage}
            onChange={(e) => setMinAcreage(e.target.value)}
            placeholder="Min Acres"
            className="bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max Rent ₹"
            className="bg-white border border-[#dcd5c3] rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-agri-500 focus:outline-none"
          />
        </div>

        {loading ? (
          <div className="py-16">
            <Loader size="lg" text="Loading agricultural land listings..." />
          </div>
        ) : lands.length === 0 ? (
          <EmptyState
            title="No agricultural lands match your filters"
            description="Adjust acreage, rental price, or soil type filters to explore more farmland."
            actionText="Clear Filters"
            onAction={() => {
              setSearch('');
              setSoilType('All');
              setWaterAvailability('All');
              setMinAcreage('');
              setMaxPrice('');
            }}
          />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lands.map((land) => (
              <div key={land._id} className="agri-card overflow-hidden flex flex-col">
                <div className="h-52 bg-[#f3efe4] relative">
                  <img
                    src={resolveImageUrl(land.images?.[0], FALLBACK_LAND_IMAGE)}
                    alt={land.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_LAND_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-agri-700 text-white shadow">
                      {land.acreage} Acres
                    </span>
                    <Badge variant={land.isAvailable ? 'success' : 'warning'}>
                      {land.isAvailable ? 'Available' : 'Leased'}
                    </Badge>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#1c2b22]">{land.title}</h3>
                      <p className="text-xs text-[#4b6355] flex items-center gap-1 mt-1">
                        <MapPin size={13} className="text-agri-600" />
                        {land.location}
                        {land.state ? `, ${land.state}` : ''}
                      </p>
                    </div>

                    <p className="text-xs text-[#4b6355] line-clamp-2 leading-relaxed">
                      {land.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-[#faf8f2] p-2.5 rounded-xl border border-[#efeade] flex items-center gap-1.5">
                        <Layers size={14} className="text-earth-600 shrink-0" />
                        <span className="font-semibold truncate">{land.soilType}</span>
                      </div>
                      <div className="bg-[#faf8f2] p-2.5 rounded-xl border border-[#efeade] flex items-center gap-1.5">
                        <Droplets size={14} className="text-sky-600 shrink-0" />
                        <span className="font-semibold truncate">{land.waterAvailability}</span>
                      </div>
                    </div>

                    {land.facilities?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {land.facilities.slice(0, 3).map((fac) => (
                          <span
                            key={fac}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-agri-50 text-agri-800 font-medium"
                          >
                            {fac}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#efeade] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xl font-extrabold text-agri-800">
                        {formatCurrency(land.rentalPrice)}
                      </span>
                      <span className="text-xs text-[#5b7766]"> / {land.rentalPeriod}</span>
                    </div>
                    <Button size="sm" onClick={() => openLandModal(land)}>
                      <Maximize2 size={14} />
                      <span>Details &amp; Lease</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Land Detail & Lease Proposal Modal */}
      <Modal
        isOpen={Boolean(selectedLand)}
        onClose={() => setSelectedLand(null)}
        title={selectedLand?.title || 'Agricultural Land Details'}
        size="xl"
      >
        {selectedLand && (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="h-56 rounded-2xl overflow-hidden bg-[#f3efe4] border border-[#e6e1d3]">
                <img
                  src={resolveImageUrl(selectedLand.images?.[0], FALLBACK_LAND_IMAGE)}
                  alt={selectedLand.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_LAND_IMAGE;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#faf8f2] border border-[#e6e1d3]">
                  <span className="text-[#5b7766] block">Acreage</span>
                  <span className="text-sm font-bold text-[#1c2b22]">
                    {selectedLand.acreage} Acres
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#faf8f2] border border-[#e6e1d3]">
                  <span className="text-[#5b7766] block">Rental Price</span>
                  <span className="text-sm font-bold text-agri-800">
                    {formatCurrency(selectedLand.rentalPrice)} / {selectedLand.rentalPeriod}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#faf8f2] border border-[#e6e1d3]">
                  <span className="text-[#5b7766] block">Soil Type</span>
                  <span className="text-sm font-bold text-[#1c2b22]">{selectedLand.soilType}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#faf8f2] border border-[#e6e1d3]">
                  <span className="text-[#5b7766] block">Water Source</span>
                  <span className="text-sm font-bold text-[#1c2b22]">
                    {selectedLand.waterAvailability}
                  </span>
                </div>
              </div>

              <p className="text-sm text-[#4b6355] leading-relaxed">
                {selectedLand.description}
              </p>

              {selectedLand.facilities?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedLand.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-agri-50 text-agri-800 font-semibold"
                    >
                      <CheckCircle2 size={12} /> {fac}
                    </span>
                  ))}
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-[#faf8f2] border border-[#e6e1d3] space-y-1 text-xs">
                <p className="font-bold uppercase tracking-wider text-[#5b7766]">
                  Landowner Contact
                </p>
                <p className="flex items-center gap-2 font-semibold text-[#1c2b22]">
                  <User size={13} className="text-agri-600" />
                  {selectedLand.landowner?.businessName || selectedLand.landowner?.name}
                </p>
                {selectedLand.landowner?.phone && (
                  <p className="flex items-center gap-2 text-[#4b6355]">
                    <Phone size={13} className="text-agri-600" />
                    {selectedLand.landowner.phone}
                  </p>
                )}
              </div>
            </div>

            <div className="bg-[#fdfcf9] p-5 rounded-2xl border border-[#e6e1d3]">
              <h4 className="text-base font-bold text-[#1c2b22] mb-1">
                Submit Lease Request
              </h4>
              <p className="text-xs text-[#4b6355] mb-4">
                Farmers can propose crop plans, lease duration, and rental terms directly.
              </p>

              {!selectedLand.isAvailable ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-medium">
                  This land plot is currently leased or unavailable for new requests.
                </div>
              ) : (
                <form onSubmit={handleLeaseSubmit} className="space-y-4">
                  <Input
                    label="Lease Duration (Months)"
                    type="number"
                    min="1"
                    value={leaseForm.durationMonths}
                    onChange={(e) =>
                      setLeaseForm({ ...leaseForm, durationMonths: e.target.value })
                    }
                    required
                  />
                  <Input
                    label="Proposed Crop / Cultivation Plan"
                    value={leaseForm.proposedCrop}
                    onChange={(e) =>
                      setLeaseForm({ ...leaseForm, proposedCrop: e.target.value })
                    }
                    placeholder="e.g., Organic Tomatoes & Pulses"
                    required
                  />
                  <Input
                    label="Offered Rental Price (₹)"
                    type="number"
                    min="0"
                    value={leaseForm.offeredPrice}
                    onChange={(e) =>
                      setLeaseForm({ ...leaseForm, offeredPrice: e.target.value })
                    }
                    required
                  />
                  <Textarea
                    label="Message to Landowner"
                    rows={3}
                    value={leaseForm.message}
                    onChange={(e) =>
                      setLeaseForm({ ...leaseForm, message: e.target.value })
                    }
                    placeholder="Describe your farming experience and irrigation plan..."
                    required
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={submittingLease}
                  >
                    <Send size={15} />
                    <span>
                      {submittingLease ? 'Submitting Proposal...' : 'Send Lease Request'}
                    </span>
                  </Button>
                </form>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Footer />
    </div>
  );
};

export default LandLeasing;
