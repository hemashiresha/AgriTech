import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { USER_ROLES, getDashboardRouteByRole } from '../services/agriService';
import AgriLogo from '../components/AgriLogo';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Card from '../components/Card';
import Navbar from '../components/Navbar';
import { UserPlus } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'Customer',
    businessName: '',
    location: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, phone, password, confirmPassword, role } = formData;

    if (!name || !email || !phone || !password || !confirmPassword || !role) {
      setError('Please fill in all required fields.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      businessName: formData.businessName,
      location: formData.location,
      address: formData.address,
      password: formData.password,
    });
    setIsSubmitting(false);

    if (result.success) {
      toast.success(`Welcome to AgriTech, ${result.user.name}!`);
      navigate(getDashboardRouteByRole(result.user.role));
    } else {
      setError(result.message || 'Registration failed.');
    }
  };

  const needsOrgLabel = ['Farmer', 'Agricultural Shop', 'Juice Business', 'Goshala', 'Landowner'].includes(
    formData.role
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2]">
      <Navbar />
      <div className="flex-1 flex items-center justify-center p-4 py-10">
        <div className="w-full max-w-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <AgriLogo size="lg" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1c2b22] pt-2">
              Create Your AgriTech Account
            </h1>
            <p className="text-sm text-[#4b6355]">
              Select your role to unlock tailored agricultural tools and dashboards
            </p>
          </div>

          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-4 py-3 rounded-xl">
                  {error}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Rajesh Patel"
                  required
                />
                <Select
                  label="Account Role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  options={USER_ROLES}
                  placeholder=""
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Email Address"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="rajesh@example.com"
                  required
                />
                <Input
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {needsOrgLabel && (
                  <Input
                    label={
                      formData.role === 'Farmer'
                        ? 'Farm Name (Optional)'
                        : `${formData.role} Name (Optional)`
                    }
                    name="businessName"
                    value={formData.businessName}
                    onChange={handleChange}
                    placeholder="GreenHarvest Farms"
                  />
                )}
                <Input
                  label="City / District"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Nashik, Maharashtra"
                  className={needsOrgLabel ? '' : 'sm:col-span-2'}
                />
              </div>

              <Input
                label="Delivery / Farm Address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Plot 14, Valley Road..."
              />

              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  required
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  required
                />
              </div>

              <Button type="submit" className="w-full mt-2" disabled={isSubmitting}>
                <UserPlus size={16} />
                <span>{isSubmitting ? 'Creating Account...' : 'Create Account'}</span>
              </Button>
            </form>
          </Card>

          <p className="text-center text-sm text-[#4b6355]">
            Already registered?{' '}
            <Link
              to="/login"
              className="font-bold text-agri-700 hover:text-agri-800 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
