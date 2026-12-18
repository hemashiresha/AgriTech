import mongoose from 'mongoose';

export const PRODUCT_CATEGORIES = [
  'Fruits',
  'Vegetables',
  'Rice',
  'Grains',
  'Pulses',
  'Organic Products',
  'Other Agricultural Products',
];

const ProductSchema = new mongoose.Schema(
  {
    farmer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: PRODUCT_CATEGORIES,
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    unit: {
      type: String,
      default: 'kg',
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Quantity cannot be negative'],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: '',
    },
    eligibleRoles: {
      type: [String],
      default: ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'],
    },
    grade: {
      type: String,
      default: 'Farm Fresh',
      trim: true,
    },
    origin: {
      type: String,
      default: '',
      trim: true,
    },
    minBulkQty: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({ name: 'text', description: 'text', origin: 'text' });

export default mongoose.model('Product', ProductSchema);
