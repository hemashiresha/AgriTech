import Offer from '../models/Offer.js';
import Product from '../models/Product.js';

export const getActiveOffers = async (req, res, next) => {
  try {
    const now = new Date();
    const filter = { isActive: true, validUntil: { $gt: now } };
    if (req.query.offerType) {
      filter.offerType = req.query.offerType;
    }

    const offers = await Offer.find(filter)
      .populate('product')
      .populate('farmer', 'name businessName location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: offers.length,
      data: offers.filter((o) => o.product !== null),
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOffers = async (req, res, next) => {
  try {
    const offers = await Offer.find({ farmer: req.user._id })
      .populate('product', 'name price unit image category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: offers.length,
      data: offers,
    });
  } catch (error) {
    next(error);
  }
};

export const createOffer = async (req, res, next) => {
  try {
    const { productId, title, description, offerType, discountPercent, validUntil } = req.body;

    if (!productId || !title || !offerType || !discountPercent) {
      res.status(400);
      throw new Error('Product, title, offer type, and discount percentage are required');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (
      product.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('You can only create offers for your own products');
    }

    const defaultExpiry =
      offerType === 'Daily'
        ? new Date(Date.now() + 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const offer = await Offer.create({
      farmer: product.farmer,
      product: product._id,
      title,
      description: description || '',
      offerType,
      discountPercent: Number(discountPercent),
      validUntil: validUntil ? new Date(validUntil) : defaultExpiry,
      isActive: true,
    });

    const populated = await offer.populate('product', 'name price unit image category');

    res.status(201).json({
      success: true,
      message: `${offerType} offer created successfully`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      res.status(404);
      throw new Error('Offer not found');
    }

    if (
      offer.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to modify this offer');
    }

    offer.isActive = !offer.isActive;
    await offer.save();

    res.json({
      success: true,
      message: `Offer ${offer.isActive ? 'activated' : 'paused'}`,
      data: offer,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOffer = async (req, res, next) => {
  try {
    const offer = await Offer.findById(req.params.id);
    if (!offer) {
      res.status(404);
      throw new Error('Offer not found');
    }

    if (
      offer.farmer.toString() !== req.user._id.toString() &&
      req.user.role !== 'Admin'
    ) {
      res.status(403);
      throw new Error('Not authorized to delete this offer');
    }

    await offer.deleteOne();
    res.json({
      success: true,
      message: 'Offer deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
