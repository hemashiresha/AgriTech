import mongoose from 'mongoose';

const LeaseRequestSchema = new mongoose.Schema(
  {
    land: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Land',
      required: true,
    },
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    durationMonths: {
      type: Number,
      required: [true, 'Lease duration in months is required'],
      min: [1, 'Duration must be at least 1 month'],
    },
    proposedCrop: {
      type: String,
      required: [true, 'Proposed crop or usage is required'],
      trim: true,
    },
    offeredPrice: {
      type: Number,
      min: [0, 'Offered price cannot be negative'],
    },
    message: {
      type: String,
      required: [true, 'Message to landowner is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled'],
      default: 'Pending',
    },
    landownerNotes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('LeaseRequest', LeaseRequestSchema);
