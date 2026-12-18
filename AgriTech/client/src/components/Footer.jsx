import React from 'react';
import { Link } from 'react-router-dom';
import AgriLogo from './AgriLogo';
import { Mail, Phone, MapPin, Leaf, ShieldCheck, Tractor } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-agri-900 text-agri-50 border-t border-agri-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <AgriLogo light />
            <p className="text-sm text-agri-200/80 leading-relaxed">
              Empowering farmers, landowners, agricultural businesses, Goshalas, and
              households with transparent farm-to-table commerce and sustainable land leasing.
            </p>
            <div className="flex items-center gap-4 text-xs text-agri-300 pt-1">
              <span className="inline-flex items-center gap-1">
                <Leaf size={14} /> 100% Farm Direct
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={14} /> Verified Listings
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm text-agri-200/90">
              <li>
                <Link to="/marketplace" className="hover:text-white transition-colors">
                  Agricultural Marketplace
                </Link>
              </li>
              <li>
                <Link to="/lands" className="hover:text-white transition-colors">
                  Land Leasing Directory
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Join as Farmer / Business
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Member Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Ecosystem Roles
            </h4>
            <ul className="space-y-2 text-sm text-agri-200/80">
              <li className="flex items-center gap-2">
                <Tractor size={14} className="text-agri-400" /> Farmers & Growers
              </li>
              <li>Customers & Households</li>
              <li>Agricultural Shops & Traders</li>
              <li>Juice Businesses & Cold-Press</li>
              <li>Goshalas & Cow Sanctuaries</li>
              <li>Agricultural Landowners</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
              Contact Us
            </h4>
            <ul className="space-y-3 text-sm text-agri-200/90">
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-agri-400 shrink-0 mt-0.5" />
                <span>AgriTech Innovation Campus, Green Valley Road, Pune, MH 411001</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-agri-400 shrink-0" />
                <span>+91 1800-202-4748</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-agri-400 shrink-0" />
                <span>support@agritech-platform.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-agri-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-agri-300/80">
          <p>© {new Date().getFullYear()} AgriTech – Digital Agriculture Platform. All rights reserved.</p>
          <p>Built for transparent, resilient, and profitable agriculture.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
