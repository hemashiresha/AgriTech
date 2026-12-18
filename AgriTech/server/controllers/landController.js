import Land from '../models/Land.js';
import LeaseRequest from '../models/LeaseRequest.js';

export const getLands = async (req, res, next) => {
  try {
    const {
      search,
      minAcreage,
      maxAcreage,
      minPrice,
      maxPrice,
      soilType,
      waterAvailability,
      availableOnly,
    } = req.query;

    const filter = {};

    if (availableOnly === 'true') {
      filter.isAvailable = true;
    }

    if (soilType && soilType !== 'All') {
      filter.soilType = soilType;
    }

    if (waterAvailability && waterAvailability !== 'All') {
      filter.waterAvailability = waterAvailability;
    }

    if (minAcreage !== undefined || maxAcreage !== undefined) {
      filter.acreage = {};
      if (minAcreage !== '' && minAcreage !== undefined) filter.acreage.$gte = Number(minAcreage);
      if (maxAcreage !== '' && maxAcreage !== undefined) filter.acreage.$lte = Number(maxAcreage);
      if (Object.keys(filter.acreage).length === 0) delete filter.acreage;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.rentalPrice = {};
      if (minPrice !== '' && minPrice !== undefined) filter.rentalPrice.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.rentalPrice.$lte = Number(maxPrice);
      if (Object.keys(filter.rentalPrice).length === 0) delete filter.rentalPrice;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { location: regex },
        { district: regex },
        { state: regex },
        { soilType: regex },
        { description: regex },
      ];
    }

    const lands = await Land.find(filter)
      .populate('landowner', 'name email phone businessName location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: lands.length,
      data: lands,
    });
  } catch (error) {
    next(error);
  }
};

export const getLandById = async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id).populate(
      'landowner',
      'name email phone businessName location address bio'
    );

    if (!land) {
      res.status(404);
      throw new Error('Land listing not found');
    }

    res.json({
      success: true,
      data: land,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyLands = async (req, res, next) => {
  try {
    const lands = await Land.find({ landowner: req.user._id }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: lands.length,
      data: lands,
    });
  } catch (error) {
    next(error);
  }
};

const parseListField = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
};

export const createLand = async (req, res, next) => {
  try {
    const {
      title,
      location,
      district,
      state,
      acreage,
      soilType,
      waterAvailability,
      rentalPrice,
      rentalPeriod,
      description,
      facilities,
      images,
      imageUrl,
    } = req.body;

    if (
      !title ||
      !location ||
      acreage === undefined ||
      !soilType ||
      !waterAvailability ||
      rentalPrice === undefined ||
      !description
    ) {
      res.status(400);
      throw new Error('All required land details must be provided');
    }

    let landImages = [];
    if (req.files && req.files.length > 0) {
      landImages = req.files.map((f) => `/uploads/${f.filename}`);
    } else if (req.file) {
      landImages = [`/uploads/${req.file.filename}`];
    }

    if (imageUrl && imageUrl.trim()) {
      landImages.push(imageUrl.trim());
    } else if (images) {
      landImages.push(...parseListField(images));
    }

    const land = await Land.create({
      landowner: req.user._id,
      title,
      location,
      district: district || '',
      state: state || '',
      acreage: Number(acreage),
      soilType,
      waterAvailability,
      rentalPrice: Number(rentalPrice),
      rentalPeriod: rentalPeriod || 'Monthly',
      description,
      facilities: parseListField(facilities),
      images: landImages,
      isAvailable: true,
    });

    await land.populate('landowner', 'name email phone businessName location');

    res.status(201).json({
      success: true,
      message: 'Agricultural land listed successfully',
      data: land,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLand = async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) {
      res.status(404);
      throw new Error('Land listing not found');
    }

    if (
      land.landowner.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to edit this land listing');
    }

    const {
      title,
      location,
      district,
      state,
      acreage,
      soilType,
      waterAvailability,
      rentalPrice,
      rentalPeriod,
      description,
      facilities,
      isAvailable,
      imageUrl,
    } = req.body;

    if (title !== undefined) land.title = title;
    if (location !== undefined) land.location = location;
    if (district !== undefined) land.district = district;
    if (state !== undefined) land.state = state;
    if (acreage !== undefined) land.acreage = Number(acreage);
    if (soilType !== undefined) land.soilType = soilType;
    if (waterAvailability !== undefined) land.waterAvailability = waterAvailability;
    if (rentalPrice !== undefined) land.rentalPrice = Number(rentalPrice);
    if (rentalPeriod !== undefined) land.rentalPeriod = rentalPeriod;
    if (description !== undefined) land.description = description;
    if (facilities !== undefined) land.facilities = parseListField(facilities);
    if (isAvailable !== undefined) {
      land.isAvailable = isAvailable === 'true' || isAvailable === true;
    }

    if (req.files && req.files.length > 0) {
      land.images = req.files.map((f) => `/uploads/${f.filename}`);
    } else if (imageUrl && imageUrl.trim()) {
      land.images = [imageUrl.trim()];
    }

    const updated = await land.save();
    await updated.populate('landowner', 'name email phone businessName location');

    res.json({
      success: true,
      message: 'Land listing updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleLandAvailability = async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) {
      res.status(404);
      throw new Error('Land listing not found');
    }

    if (
      land.landowner.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to update this land listing');
    }

    land.isAvailable = !land.isAvailable;
    await land.save();

    res.json({
      success: true,
      message: `Land marked as ${land.isAvailable ? 'Available' : 'Leased / Unavailable'}`,
      data: land,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLand = async (req, res, next) => {
  try {
    const land = await Land.findById(req.params.id);
    if (!land) {
      res.status(404);
      throw new Error('Land listing not found');
    }

    if (
      land.landowner.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this land listing');
    }

    await LeaseRequest.deleteMany({ land: land._id });
    await land.deleteOne();

    res.json({
      success: true,
      message: 'Land listing deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
