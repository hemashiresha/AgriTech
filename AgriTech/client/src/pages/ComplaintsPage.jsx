import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Badge from '../components/Badge';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { complaintService, orderService } from '../services/agriService';
import { useToast } from '../context/ToastContext';
import { MessageSquareWarning, Send } from 'lucide-react';

const COMPLAINT_CATEGORIES = [
  'Product Quality',
  'Order Issue',
  'Land Leasing',
  'Payment',
  'Platform Support',
  'Other',
];

const ComplaintsPage = () => {
  const toast = useToast();
  const [complaints, setComplaints] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    subject: '',
    category: 'Product Quality',
    relatedOrder: '',
    description: '',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [compRes, ordRes] = await Promise.all([
        complaintService.getMyComplaints(),
        orderService.getMyOrders().catch(() => ({ data: { data: [] } })),
      ]);
      setComplaints(compRes.data.data || []);
      setOrders(ordRes.data.data || []);
    } catch {
      toast.error('Failed to load complaint history');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await complaintService.create({
        subject: form.subject,
        category: form.category,
        relatedOrder: form.relatedOrder || undefined,
        description: form.description,
      });
      toast.success(res.data.message);
      setForm({
        subject: '',
        category: 'Product Quality',
        relatedOrder: '',
        description: '',
      });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const statusVariant = (status) => {
    switch (status) {
      case 'Resolved':
      case 'Closed':
        return 'success';
      case 'In Review':
        return 'warning';
      default:
        return 'danger';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1c2b22]">
            Complaints &amp; Support Center
          </h1>
          <p className="text-sm text-[#4b6355] mt-1">
            Submit grievances regarding produce quality, orders, or land leasing and track resolutions.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <Card title="Submit a New Complaint">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  label="Subject"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Brief summary of the issue"
                  required
                />
                <Select
                  label="Category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  options={COMPLAINT_CATEGORIES}
                  placeholder=""
                  required
                />
                {orders.length > 0 && (
                  <Select
                    label="Related Order (Optional)"
                    value={form.relatedOrder}
                    onChange={(e) => setForm({ ...form, relatedOrder: e.target.value })}
                    options={orders.map((o) => ({
                      value: o._id,
                      label: `${o.orderNumber} (${o.status})`,
                    }))}
                    placeholder="None / Not order specific"
                  />
                )}
                <Textarea
                  label="Detailed Description"
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe the issue clearly so our admin team can help quickly..."
                  required
                />
                <Button type="submit" className="w-full" disabled={submitting}>
                  <Send size={15} />
                  <span>{submitting ? 'Submitting...' : 'Submit Complaint'}</span>
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-[#1c2b22]">
              My Complaint History ({complaints.length})
            </h2>

            {loading ? (
              <Loader text="Loading complaints..." />
            ) : complaints.length === 0 ? (
              <EmptyState
                icon={MessageSquareWarning}
                title="No complaints filed"
                description="You haven't submitted any support tickets or complaints yet."
              />
            ) : (
              complaints.map((c) => (
                <Card key={c._id} className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#1c2b22]">{c.subject}</h3>
                      <p className="text-xs text-[#5b7766] mt-0.5">
                        {c.category} • {new Date(c.createdAt).toLocaleDateString()}
                        {c.relatedOrder?.orderNumber
                          ? ` • Order ${c.relatedOrder.orderNumber}`
                          : ''}
                      </p>
                    </div>
                    <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
                  </div>
                  <p className="text-sm text-[#4b6355] leading-relaxed">{c.description}</p>
                  {c.adminResponse && (
                    <div className="p-3 rounded-xl bg-agri-50 border border-agri-200 text-xs text-agri-900">
                      <span className="font-bold block mb-0.5">Admin Response:</span>
                      {c.adminResponse}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ComplaintsPage;
