import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getDashboardRouteByRole } from '../services/agriService';
import AgriLogo from '../components/AgriLogo';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import Navbar from '../components/Navbar';
import { LogIn, Sparkles } from 'lucide-react';

const DEMO_ACCOUNTS = [
  { role: 'Farmer', email: 'farmer@agritech.com' },
  { role: 'Customer', email: 'customer@agritech.com' },
  { role: 'Agricultural Shop', email: 'shop@agritech.com' },
  { role: 'Juice Business', email: 'juice@agritech.com' },
  { role: 'Goshala', email: 'goshala@agritech.com' },
  { role: 'Landowner', email: 'landowner@agritech.com' },
  { role: 'Admin', email: 'admin@agritech.com' },
];

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Welcome back, ${result.user.name}!`);
      navigate(getDashboardRouteByRole(result.user.role));
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  const fillDemoAccount = (email) => {
    setFormData({ email, password: 'Password@123' });
    setError('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2]">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4 py-10">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <AgriLogo size="lg" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1c2b22] pt-2">
              Sign In to AgriTech
            </h1>
            <p className="text-sm text-[#4b6355]">
              Access your role-based agriculture dashboard
            </p>
          </div>

          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@agritech.com"
                required
              />

              <Input
                label="Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                <LogIn size={16} />
                <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-[#efeade]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5b7766] flex items-center gap-1.5 mb-2.5">
                <Sparkles size={13} className="text-agri-600" />
                Quick-Fill Seeded Demo Roles (Password: Password@123)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => fillDemoAccount(acc.email)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#faf8f2] border border-[#e0d8c3] text-agri-800 hover:bg-agri-50 hover:border-agri-400 transition-colors"
                  >
                    {acc.role}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <p className="text-center text-sm text-[#4b6355]">
            New to AgriTech?{' '}
            <Link
              to="/register"
              className="font-bold text-agri-700 hover:text-agri-800 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
