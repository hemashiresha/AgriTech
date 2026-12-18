import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Button from '../components/Button';
import Input from '../components/Input';
import Textarea from '../components/Textarea';
import ProductCard from '../components/ProductCard';
import {
  HERO_BG_IMAGE,
  ABOUT_FARM_IMAGE,
  FALLBACK_LAND_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import { productService, landService, contactService } from '../services/agriService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ArrowRight,
  Sprout,
  ShoppingBag,
  MapPin,
  Store,
  Citrus,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Droplets,
  Layers,
  Phone,
  Mail,
  Send,
  TrendingUp,
  Truck,
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredLands, setFeaturedLands] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [sendingContact, setSendingContact] = useState(false);

  useEffect(() => {
    const loadHighlights = async () => {
      try {
        const [prodRes, landRes] = await Promise.all([
          productService.getAll({ availableOnly: 'true' }),
          landService.getAll({ availableOnly: 'true' }),
        ]);
        setFeaturedProducts((prodRes.data.data || []).slice(0, 4));
        setFeaturedLands((landRes.data.data || []).slice(0, 3));
      } catch {
        // Handled silently on landing if backend offline
      } finally {
        setLoadingData(false);
      }
    };
    loadHighlights();
  }, []);

  const handleAddToCart = async (product) => {
    if (!user) {
      toast.info('Sign in to add farm produce to your cart');
      navigate('/login');
      return;
    }
    await addToCart(product._id, 1);
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSendingContact(true);
    try {
      const res = await contactService.submit(contactForm);
      toast.success(res.data.message);
      setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send inquiry');
    } finally {
      setSendingContact(false);
    }
  };

  const services = [
    {
      icon: ShoppingBag,
      title: 'Farm-to-Table Marketplace',
      desc: 'Browse fresh fruits, vegetables, rice, grains, pulses, and certified organic harvests directly from verified farmers.',
    },
    {
      icon: MapPin,
      title: 'Agricultural Land Leasing',
      desc: 'Connect landowners with skilled farmers. Search fertile plots by acreage, soil quality, water source, and fair rent.',
    },
    {
      icon: Sparkles,
      title: 'Daily & Weekly Flash Offers',
      desc: 'Farmers publish harvest-day discounts and weekly bulk deals to eliminate waste and boost buyer savings.',
    },
    {
      icon: Store,
      title: 'Agricultural Shops Hub',
      desc: 'Dedicated wholesale procurement portal for retail agro stores sourcing clean grains, pulses, and farm staples.',
    },
    {
      icon: Citrus,
      title: 'Juice Business Sourcing',
      desc: 'Cold-press juiceries order orchard-fresh fruits, leafy greens, and juice-grade produce with reliable delivery.',
    },
    {
      icon: HeartHandshake,
      title: 'Goshala Fodder Supply',
      desc: 'Tailored procurement channel for Goshalas to source green fodder, organic jaggery, and clean cattle grains.',
    },
  ];

  const reasons = [
    {
      icon: ShieldCheck,
      title: 'Verified Farmers & Landowners',
      desc: 'Every grower, business, and land listing is role-verified and monitored by AgriTech administrators.',
    },
    {
      icon: TrendingUp,
      title: 'Zero Middleman Markup',
      desc: 'Farmers retain fair harvest value while households and B2B buyers enjoy transparent farm-gate pricing.',
    },
    {
      icon: Truck,
      title: 'End-to-End Order Tracking',
      desc: 'Real-time status tracking from Pending and Accepted through Processing, Shipped, and Delivered.',
    },
    {
      icon: Sprout,
      title: 'Sustainable Land Utilization',
      desc: 'Idle arable land is matched with active growers through structured lease requests and approvals.',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2] text-[#1c2b22]">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-agri-900 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35 scale-105"
          style={{ backgroundImage: `url(${HERO_BG_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-agri-900/95 via-agri-900/80 to-agri-800/55" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 animate-slide-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20 text-xs font-bold uppercase tracking-wider text-agri-200">
              <Sprout size={14} />
              <span>Digital Agriculture & Farm Commerce Ecosystem</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.1] tracking-tight">
              Connecting Farmers,{' '}
              <span className="text-agri-300">Fertile Land</span> &amp; Fresh Markets
            </h1>

            <p className="text-base sm:text-lg text-agri-100/90 max-w-2xl leading-relaxed">
              AgriTech empowers farmers to sell fresh harvests directly to households,
              agricultural shops, juice businesses, and Goshalas — while unlocking seamless
              agricultural land leasing across India.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/marketplace">
                <Button size="lg" className="bg-agri-500 hover:bg-agri-400 text-agri-950 font-bold">
                  Explore Marketplace
                  <ArrowRight size={18} />
                </Button>
              </Link>
              <Link to="/lands">
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  Browse Land Leasing
                </Button>
              </Link>
              {!user && (
                <Link to="/register">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="bg-[#faf8f2] text-agri-900 hover:bg-white"
                  >
                    Join AgriTech
                  </Button>
                </Link>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-lg">
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-agri-300">7+</p>
                <p className="text-xs text-agri-100/80 font-medium">Ecosystem Roles</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-agri-300">100%</p>
                <p className="text-xs text-agri-100/80 font-medium">Direct Farm Trade</p>
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-agri-300">24/7</p>
                <p className="text-xs text-agri-100/80 font-medium">Live Order Tracking</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 hidden lg:block">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 space-y-4 shadow-2xl animate-float-slow">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-agri-200 font-bold">
                    Live Platform Highlights
                  </p>
                  <h3 className="text-xl font-bold text-white mt-0.5">
                    One Unified Agri-Hub
                  </h3>
                </div>
                <div className="h-11 w-11 rounded-2xl bg-agri-500/30 border border-agri-300/40 flex items-center justify-center text-agri-200">
                  <Sprout size={22} />
                </div>
              </div>

              <div className="space-y-3">
                {[
                  { label: 'Fresh Produce Categories', val: 'Fruits, Veg, Rice, Grains, Pulses, Organic' },
                  { label: 'B2B Business Channels', val: 'Agro Shops • Juice Bars • Goshalas' },
                  { label: 'Land Leasing Filters', val: 'Location, Acreage, Soil & Water Type' },
                  { label: 'Admin & Support', val: 'Charts, Role Control & Complaint Desk' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="p-3.5 rounded-2xl bg-white/10 border border-white/10"
                  >
                    <p className="text-xs font-bold text-agri-300">{item.label}</p>
                    <p className="text-sm font-medium text-white mt-0.5">{item.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-16 lg:py-20 bg-white border-b border-[#efeade]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="rounded-3xl overflow-hidden shadow-xl border border-[#e6e1d3] aspect-[4/3] bg-agri-50">
              <img
                src={ABOUT_FARM_IMAGE}
                alt="Farmers inspecting organic crops"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-5 -right-4 sm:right-6 bg-agri-700 text-white px-5 py-4 rounded-2xl shadow-xl max-w-[230px]">
              <p className="text-2xl font-extrabold">Farm First</p>
              <p className="text-xs text-agri-100 mt-0.5">
                Transparent pricing, verified land records &amp; instant digital orders.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-agri-700 bg-agri-50 px-3 py-1.5 rounded-full border border-agri-200">
              About AgriTech
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1c2b22] leading-tight">
              Reimagining Rural Commerce &amp; Sustainable Land Access
            </h2>
            <p className="text-[#4b6355] leading-relaxed">
              Traditional agricultural supply chains leave farmers underpaid and buyers
              disconnected from harvest quality. AgriTech bridges this gap with a unified
              digital platform where growers, families, agricultural shops, juice businesses,
              Goshalas, and landowners collaborate transparently.
            </p>
            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {[
                'Direct farmer-to-buyer commerce',
                'Daily & weekly harvest deals',
                'Verified agricultural land leasing',
                'Dedicated B2B & Goshala procurement',
              ].map((point) => (
                <div key={point} className="flex items-center gap-2.5 text-sm font-semibold text-[#1c2b22]">
                  <CheckCircle2 size={18} className="text-agri-600 shrink-0" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* OUR SERVICES */}
      <section id="services" className="py-16 lg:py-20 bg-[#faf8f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-agri-700 bg-agri-100/70 px-3 py-1 rounded-full">
              Our Services
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1c2b22] mt-3">
              Built for Every Role in Agriculture
            </h2>
            <p className="text-[#4b6355] mt-3">
              Tailored workflows and dedicated dashboards for growers, buyers, specialized
              agro businesses, landowners, and administrators.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv) => {
              const Icon = srv.icon;
              return (
                <div key={srv.title} className="agri-card p-6 space-y-4">
                  <div className="h-12 w-12 rounded-2xl bg-agri-100 text-agri-700 flex items-center justify-center">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-[#1c2b22]">{srv.title}</h3>
                  <p className="text-sm text-[#4b6355] leading-relaxed">{srv.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED MARKETPLACE PREVIEW */}
      <section className="py-16 lg:py-20 bg-white border-y border-[#efeade]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-agri-700 bg-agri-50 px-3 py-1 rounded-full border border-agri-200">
                Agricultural Marketplace
              </span>
              <h2 className="text-3xl font-extrabold text-[#1c2b22] mt-3">
                Fresh Farm Produce &amp; Active Offers
              </h2>
            </div>
            <Link to="/marketplace">
              <Button variant="outline">
                View All Products <ArrowRight size={16} />
              </Button>
            </Link>
          </div>

          {loadingData ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 rounded-2xl bg-[#f3efe4] animate-pulse" />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onViewDetails={() => navigate('/marketplace')}
                />
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-[#faf8f2] rounded-2xl border border-[#e6e1d3] text-sm text-[#4b6355]">
              Visit the Marketplace to browse fresh farm harvests once the database is connected.
            </div>
          )}
        </div>
      </section>

      {/* LAND LEASING PREVIEW */}
      <section className="py-16 lg:py-20 bg-[#faf8f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-earth-700 bg-[#f3efe4] px-3 py-1 rounded-full border border-[#e5decb]">
                Land Leasing Module
              </span>
              <h2 className="text-3xl font-extrabold text-[#1c2b22] mt-3">
                Fertile Agricultural Lands Available for Lease
              </h2>
            </div>
            <Link to="/lands">
              <Button>
                Explore All Lands <ArrowRight size={16} />
              </Button>
            </Link>
          </div>

          {featuredLands.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredLands.map((land) => (
                <div key={land._id} className="agri-card overflow-hidden flex flex-col">
                  <div className="h-48 bg-[#f3efe4] relative">
                    <img
                      src={resolveImageUrl(land.images?.[0], FALLBACK_LAND_IMAGE)}
                      alt={land.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_LAND_IMAGE;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-agri-700 text-white shadow">
                      {land.acreage} Acres
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#1c2b22] line-clamp-1">
                        {land.title}
                      </h3>
                      <p className="text-xs text-[#4b6355] flex items-center gap-1 mt-1">
                        <MapPin size={13} className="text-agri-600" />
                        {land.location}
                      </p>
                      <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                        <div className="bg-[#faf8f2] p-2 rounded-lg border border-[#efeade] flex items-center gap-1.5">
                          <Layers size={13} className="text-earth-600" />
                          <span className="truncate font-semibold">{land.soilType}</span>
                        </div>
                        <div className="bg-[#faf8f2] p-2 rounded-lg border border-[#efeade] flex items-center gap-1.5">
                          <Droplets size={13} className="text-sky-600" />
                          <span className="truncate font-semibold">{land.waterAvailability}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#efeade]">
                      <div>
                        <span className="text-lg font-extrabold text-agri-800">
                          {formatCurrency(land.rentalPrice)}
                        </span>
                        <span className="text-xs text-[#5b7766]"> / {land.rentalPeriod}</span>
                      </div>
                      <Link to="/lands">
                        <Button size="xs" variant="outline">
                          View Plot
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#e6e1d3] text-sm text-[#4b6355]">
              Explore verified agricultural plots in the Land Leasing Directory.
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE AGRITECH */}
      <section className="py-16 lg:py-20 bg-agri-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-agri-300">
              Why Choose AgriTech?
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
              Designed for Trust, Speed &amp; Rural Prosperity
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {reasons.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-6 space-y-3"
                >
                  <div className="h-11 w-11 rounded-xl bg-agri-500/25 text-agri-300 flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <h3 className="text-lg font-bold">{item.title}</h3>
                  <p className="text-sm text-agri-100/80 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CONTACT US */}
      <section id="contact" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-agri-700 bg-agri-50 px-3 py-1 rounded-full border border-agri-200">
              Contact Us
            </span>
            <h2 className="text-3xl font-extrabold text-[#1c2b22]">
              Have Questions or Need Bulk Procurement Support?
            </h2>
            <p className="text-[#4b6355] leading-relaxed">
              Reach out to our AgriTech support team for onboarding farmers, verifying
              farmland, setting up business procurement, or technical help.
            </p>
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#faf8f2] border border-[#e6e1d3]">
                <Phone className="text-agri-600" size={20} />
                <div>
                  <p className="text-xs font-bold uppercase text-[#5b7766]">Farmer Helpline</p>
                  <p className="text-sm font-bold text-[#1c2b22]">+91 1800-202-4748</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#faf8f2] border border-[#e6e1d3]">
                <Mail className="text-agri-600" size={20} />
                <div>
                  <p className="text-xs font-bold uppercase text-[#5b7766]">Email Support</p>
                  <p className="text-sm font-bold text-[#1c2b22]">support@agritech-platform.in</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="agri-card p-6 sm:p-8 bg-[#fdfcf9] space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  name="name"
                  value={contactForm.name}
                  onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  placeholder="Ramesh Kumar"
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  placeholder="ramesh@example.com"
                  required
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Phone Number"
                  name="phone"
                  value={contactForm.phone}
                  onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
                <Input
                  label="Subject"
                  name="subject"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  placeholder="Bulk procurement / Land inquiry"
                  required
                />
              </div>
              <Textarea
                label="Message"
                name="message"
                rows={4}
                value={contactForm.message}
                onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                placeholder="Tell us how AgriTech can help you..."
                required
              />
              <Button type="submit" disabled={sendingContact} className="w-full sm:w-auto">
                <Send size={16} />
                <span>{sendingContact ? 'Sending Inquiry...' : 'Send Message'}</span>
              </Button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
