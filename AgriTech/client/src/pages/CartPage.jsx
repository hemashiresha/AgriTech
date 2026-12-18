import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { orderService, getDashboardRouteByRole } from '../services/agriService';
import {
  FALLBACK_PRODUCT_IMAGE,
  resolveImageUrl,
  formatCurrency,
} from '../assets/images';
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react';

const CartPage = () => {
  const { user } = useAuth();
  const { cart, updateQuantity, removeItem, fetchCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [checkoutForm, setCheckoutForm] = useState({
    shippingAddress: user?.address || '',
    phone: user?.phone || '',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });
  const [placingOrder, setPlacingOrder] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user) {
      setCheckoutForm((prev) => ({
        ...prev,
        shippingAddress: prev.shippingAddress || user.address || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!checkoutForm.shippingAddress || !checkoutForm.phone) {
      toast.error('Please enter your delivery address and contact phone.');
      return;
    }

    setPlacingOrder(true);
    try {
      const res = await orderService.place(checkoutForm);
      setConfirmedOrder(res.data.data);
      toast.success(res.data.message);
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
              Shopping Cart &amp; Checkout
            </h1>
            <p className="text-sm text-[#4b6355] mt-1">
              Review your farm produce items, automatic offer discounts, and place your order.
            </p>
          </div>
          <Link to="/marketplace">
            <Button variant="outline" size="sm">
              <ShoppingBag size={15} />
              <span>Continue Shopping</span>
            </Button>
          </Link>
        </div>

        {confirmedOrder ? (
          <Card className="max-w-2xl mx-auto text-center py-6">
            <div className="w-16 h-16 rounded-full bg-agri-100 text-agri-700 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-2xl font-extrabold text-[#1c2b22]">
              Order Confirmed!
            </h2>
            <p className="text-sm text-[#4b6355] mt-1">
              Your order <span className="font-bold text-agri-800">{confirmedOrder.orderNumber}</span> has been placed with our farmers.
            </p>
            <div className="my-6 p-4 rounded-2xl bg-[#faf8f2] border border-[#e6e1d3] text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#4b6355]">Order Number:</span>
                <span className="font-bold">{confirmedOrder.orderNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4b6355]">Total Paid / Payable:</span>
                <span className="font-bold text-agri-800">
                  {formatCurrency(confirmedOrder.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4b6355]">Payment Method:</span>
                <span className="font-semibold">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4b6355]">Status:</span>
                <span className="font-bold text-amber-700">{confirmedOrder.status}</span>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => navigate(getDashboardRouteByRole(user.role))}>
                Track My Orders <ArrowRight size={16} />
              </Button>
              <Button variant="secondary" onClick={() => navigate('/marketplace')}>
                Browse More Products
              </Button>
            </div>
          </Card>
        ) : cart.items.length === 0 ? (
          <EmptyState
            icon={ShoppingCart}
            title="Your cart is empty"
            description="Explore fresh fruits, vegetables, rice, grains, pulses, and organic products in the AgriTech marketplace."
            actionText="Browse Marketplace"
            onAction={() => navigate('/marketplace')}
          />
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            {/* Cart Items */}
            <div className="lg:col-span-7 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.product._id}
                  className="agri-card p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <img
                    src={resolveImageUrl(item.product.image, FALLBACK_PRODUCT_IMAGE)}
                    alt={item.product.name}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
                    }}
                    className="h-24 w-24 rounded-xl object-cover bg-[#f3efe4] shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#1c2b22] truncate">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-[#4b6355] mt-0.5">
                      Farmer: {item.product.farmer?.businessName || item.product.farmer?.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-sm font-extrabold text-agri-800">
                        {formatCurrency(item.unitFinalPrice)} / {item.product.unit}
                      </span>
                      {item.discountPercent > 0 && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                          -{item.discountPercent}% Offer
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="flex items-center border border-[#dcd5c3] rounded-xl bg-[#faf8f2]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                        className="p-2 text-[#395243] hover:text-agri-800"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-3 text-sm font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                        className="p-2 text-[#395243] hover:text-agri-800"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <div className="text-right min-w-[75px]">
                      <p className="font-extrabold text-[#1c2b22]">
                        {formatCurrency(item.lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.product._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      title="Remove item"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Checkout Summary */}
            <div className="lg:col-span-5">
              <Card title="Order Summary & Delivery">
                <div className="space-y-2.5 text-sm pb-4 border-b border-[#efeade]">
                  <div className="flex justify-between text-[#4b6355]">
                    <span>Items ({cart.itemCount})</span>
                    <span>{formatCurrency(cart.subtotal)}</span>
                  </div>
                  {cart.totalDiscount > 0 && (
                    <div className="flex justify-between text-amber-700 font-semibold">
                      <span>Offer Savings</span>
                      <span>-{formatCurrency(cart.totalDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-extrabold text-[#1c2b22] pt-2 border-t border-[#efeade]">
                    <span>Total Amount</span>
                    <span className="text-agri-800">{formatCurrency(cart.totalAmount)}</span>
                  </div>
                </div>

                <form onSubmit={handlePlaceOrder} className="space-y-4 pt-4">
                  <Textarea
                    label="Delivery Address"
                    rows={2}
                    value={checkoutForm.shippingAddress}
                    onChange={(e) =>
                      setCheckoutForm({ ...checkoutForm, shippingAddress: e.target.value })
                    }
                    placeholder="Enter complete delivery address..."
                    required
                  />
                  <Input
                    label="Contact Phone"
                    value={checkoutForm.phone}
                    onChange={(e) =>
                      setCheckoutForm({ ...checkoutForm, phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    required
                  />
                  <Select
                    label="Payment Method"
                    value={checkoutForm.paymentMethod}
                    onChange={(e) =>
                      setCheckoutForm({ ...checkoutForm, paymentMethod: e.target.value })
                    }
                    options={['Cash on Delivery', 'UPI / Digital', 'Bank Transfer']}
                    placeholder=""
                  />
                  <Input
                    label="Delivery Notes (Optional)"
                    value={checkoutForm.notes}
                    onChange={(e) =>
                      setCheckoutForm({ ...checkoutForm, notes: e.target.value })
                    }
                    placeholder="Morning delivery preferred..."
                  />
                  <Button type="submit" className="w-full" disabled={placingOrder}>
                    {placingOrder ? 'Placing Order...' : `Place Order (${formatCurrency(cart.totalAmount)})`}
                  </Button>
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default CartPage;
