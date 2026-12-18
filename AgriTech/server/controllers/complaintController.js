import Complaint from '../models/Complaint.js';

export const createComplaint = async (req, res, next) => {
  try {
    const { subject, category = 'Other', description, relatedOrder } = req.body;

    if (!subject || !description) {
      res.status(400);
      throw new Error('Subject and description are required');
    }

    const complaint = await Complaint.create({
      user: req.user._id,
      userRole: req.user.role,
      subject,
      category,
      description,
      relatedOrder: relatedOrder || null,
      status: 'Open',
    });

    await complaint.populate('user', 'name email role phone');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyComplaints = async (req, res, next) => {
  try {
    const complaints = await Complaint.find({ user: req.user._id })
      .populate('relatedOrder', 'orderNumber totalAmount status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllComplaints = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'All' ? { status } : {};

    const complaints = await Complaint.find(filter)
      .populate('user', 'name email phone role businessName')
      .populate('relatedOrder', 'orderNumber totalAmount status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req, res, next) => {
  try {
    const { status, adminResponse } = req.body;
    const allowed = ['Open', 'In Review', 'Resolved', 'Closed'];

    if (status && !allowed.includes(status)) {
      res.status(400);
      throw new Error(`Invalid complaint status. Allowed: ${allowed.join(', ')}`);
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      res.status(404);
      throw new Error('Complaint not found');
    }

    if (status) complaint.status = status;
    if (adminResponse !== undefined) complaint.adminResponse = adminResponse;
    complaint.resolvedBy = req.user._id;

    await complaint.save();
    await complaint.populate('user', 'name email phone role businessName');

    res.json({
      success: true,
      message: 'Complaint updated successfully',
      data: complaint,
    });
  } catch (error) {
    next(error);
  }
};
