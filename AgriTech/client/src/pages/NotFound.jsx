import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import { Sprout, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f2]">
      <Navbar />
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="h-20 w-20 rounded-3xl bg-agri-100 text-agri-700 flex items-center justify-center mb-6">
          <Sprout size={40} />
        </div>
        <h1 className="text-4xl font-extrabold text-[#1c2b22]">404 - Page Not Found</h1>
        <p className="text-sm text-[#4b6355] mt-2 max-w-md">
          The page you are looking for does not exist on AgriTech. Let's bring you back to
          fertile ground.
        </p>
        <Link to="/" className="mt-6">
          <Button>
            <ArrowLeft size={16} /> Return to Home
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
