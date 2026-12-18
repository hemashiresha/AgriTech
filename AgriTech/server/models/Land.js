import mongoose from 'mongoose';

export const SOIL_TYPES = [
  'Alluvial',
  'Black Cotton',
  'Red & Yellow',
  'Laterite',
  'Loamy',
  'Sandy',
  'Clay',
  'Other',
];

export const WATER_AVAILABILITY_OPTIONS = [
  'Canal Irrigation',
  'Borewell',
  'River / Lake',
  'Drip Irrigation',
  'Abundant (24x7)',
  'Moderate',
  'Rainfed',
];

const LandSchema = new mongoose.Schema(
  {
    landowner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Land title is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    district: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    acreage: {
      type: Number,
      required: [true, 'Acreage is required'],
      min: [0.1, 'Acreage must be at least 0.1 acres'],
    },
    soilType: {
      type: String,
      enum: SOIL_TYPES,
      required: [true, 'Soil type is required'],
    },
    waterAvailability: {
      type: String,
      enum: WATER_AVAILABILITY_OPTIONS,
      required: [true, 'Water availability is required'],
    },
    rentalPrice: {
      type: Number,
      required: [true, 'Rental price is required'],
      min: [0, 'Rental price cannot be negative'],
    },
    rentalPeriod: {
      type: String,
      enum: ['Monthly', 'Seasonal', 'Yearly'],
      default: 'Monthly',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    facilities: {
      type: [String],
      default: [],
    },
    images: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model('Land', LandSchema);
