import Product, { PRODUCT_CATEGORIES } from '../models/Product.js';
import Offer from '../models/Offer.js';

const attachActiveOffers = async (products) => {
  const now = new Date();
  const productIds = products.map((p) => p._id);
  const offers = await Offer.find({
    product: { $in: productIds },
    isActive: true,
    validUntil: { $gt: now },
  }).sort({ discountPercent: -1 });

  const offerMap = new Map();
  for (const offer of offers) {
    const pid = offer.product.toString();
    if (!offerMap.has(pid)) {
      offerMap.set(pid, offer);
    }
  }

  return products.map((prod) => {
    const obj = prod.toObject ? prod.toObject() : { ...prod };
    const offer = offerMap.get(obj._id.toString()) || null;
    obj.activeOffer = offer;
    obj.effectivePrice = offer
      ? Math.round(obj.price * (1 - offer.discountPercent / 100) * 100) / 100
      : obj.price;
    return obj;
  });
};

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      farmer,
      eligibleRole,
      availableOnly,
      onlyOffers,
      sort = 'newest',
    } = req.query;

    const filter = {};

    if (category && category !== 'All' && PRODUCT_CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (availableOnly === 'true') {
      filter.isAvailable = true;
      filter.quantity = { $gt: 0 };
    }

    if (farmer) {
      filter.farmer = farmer;
    }

    if (eligibleRole) {
      filter.eligibleRoles = eligibleRole;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== '' && minPrice !== undefined) filter.price.$gte = Number(minPrice);
      if (maxPrice !== '' && maxPrice !== undefined) filter.price.$lte = Number(maxPrice);
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { name: regex },
        { description: regex },
        { category: regex },
        { origin: regex },
        { grade: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'stock_desc') sortObj = { quantity: -1 };

    const products = await Product.find(filter)
      .populate('farmer', 'name email phone businessName location')
      .sort(sortObj);

    let enriched = await attachActiveOffers(products);

    if (onlyOffers === 'true') {
      enriched = enriched.filter((p) => p.activeOffer !== null);
    }

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'farmer',
      'name email phone businessName location address bio'
    );

    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    const [enriched] = await attachActiveOffers([product]);

    res.json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ farmer: req.user._id }).sort({ createdAt: -1 });
    const enriched = await attachActiveOffers(products);

    res.json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

const parseEligibleRoles = (raw) => {
  if (!raw) return ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'];
  } catch {
    return raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      category,
      description,
      price,
      unit,
      quantity,
      isAvailable,
      image,
      eligibleRoles,
      grade,
      origin,
      minBulkQty,
    } = req.body;

    if (!name || !category || !description || price === undefined || quantity === undefined) {
      res.status(400);
      throw new Error('Name, category, description, price, and quantity are required');
    }

    const imagePath = req.file ? `/uploads/${req.file.filename}` : image || '';

    const product = await Product.create({
      farmer: req.user._id,
      name,
      category,
      description,
      price: Number(price),
      unit: unit || 'kg',
      quantity: Number(quantity),
      isAvailable: isAvailable === undefined ? Number(quantity) > 0 : isAvailable === 'true' || isAvailable === true,
      image: imagePath,
      eligibleRoles: parseEligibleRoles(eligibleRoles),
      grade: grade || 'Farm Fresh',
      origin: origin || req.user.location || '',
      minBulkQty: minBulkQty ? Number(minBulkQty) : 1,
    });

    const populated = await product.populate('farmer', 'name email phone businessName location');

    res.status(201).json({
      success: true,
      message: 'Product added successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (
      product.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to edit this product');
    }

    const {
      name,
      category,
      description,
      price,
      unit,
      quantity,
      isAvailable,
      image,
      eligibleRoles,
      grade,
      origin,
      minBulkQty,
    } = req.body;

    if (name !== undefined) product.name = name;
    if (category !== undefined) product.category = category;
    if (description !== undefined) product.description = description;
    if (price !== undefined) product.price = Number(price);
    if (unit !== undefined) product.unit = unit;
    if (quantity !== undefined) product.quantity = Number(quantity);
    if (isAvailable !== undefined) {
      product.isAvailable = isAvailable === 'true' || isAvailable === true;
    }
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
    } else if (image !== undefined) {
      product.image = image;
    }
    if (eligibleRoles !== undefined) {
      product.eligibleRoles = parseEligibleRoles(eligibleRoles);
    }
    if (grade !== undefined) product.grade = grade;
    if (origin !== undefined) product.origin = origin;
    if (minBulkQty !== undefined) product.minBulkQty = Number(minBulkQty);

    const updated = await product.save();
    await updated.populate('farmer', 'name email phone businessName location');

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleProductAvailability = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (
      product.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to update this product');
    }

    product.isAvailable = !product.isAvailable;
    await product.save();

    res.json({
      success: true,
      message: `Product marked as ${product.isAvailable ? 'Available' : 'Unavailable'}`,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (
      product.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this product');
    }

    await Offer.deleteMany({ product: product._id });
    await product.deleteOne();

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
