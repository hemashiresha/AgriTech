import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';

const buildCartResponse = async (cart) => {
  await cart.populate({
    path: 'items.product',
    populate: { path: 'farmer', select: 'name businessName phone location' },
  });

  // Remove orphaned products
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  const now = new Date();
  const productIds = validItems.map((i) => i.product._id);
  const activeOffers = await Offer.find({
    product: { $in: productIds },
    isActive: true,
    validUntil: { $gt: now },
  }).sort({ discountPercent: -1 });

  const offerMap = new Map();
  for (const off of activeOffers) {
    const pid = off.product.toString();
    if (!offerMap.has(pid)) offerMap.set(pid, off);
  }

  let subtotal = 0;
  let totalDiscount = 0;

  const items = validItems.map((item) => {
    const prod = item.product;
    const offer = offerMap.get(prod._id.toString()) || null;
    const discountPercent = offer ? offer.discountPercent : 0;
    const unitFinalPrice =
      Math.round(prod.price * (1 - discountPercent / 100) * 100) / 100;
    const lineOriginal = prod.price * item.quantity;
    const lineTotal = Math.round(unitFinalPrice * item.quantity * 100) / 100;

    subtotal += lineOriginal;
    totalDiscount += lineOriginal - lineTotal;

    return {
      product: prod,
      quantity: item.quantity,
      discountPercent,
      offerTitle: offer ? offer.title : null,
      unitFinalPrice,
      lineTotal,
    };
  });

  return {
    _id: cart._id,
    items,
    itemCount: items.reduce((acc, i) => acc + i.quantity, 0),
    subtotal: Math.round(subtotal * 100) / 100,
    totalDiscount: Math.round(totalDiscount * 100) / 100,
    totalAmount: Math.round((subtotal - totalDiscount) * 100) / 100,
  };
};

export const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const payload = await buildCartResponse(cart);
    res.json({ success: true, data: payload });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!productId || qty < 1) {
      res.status(400);
      throw new Error('Valid productId and quantity >= 1 are required');
    }

    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }

    if (!product.isAvailable || product.quantity < 1) {
      res.status(400);
      throw new Error('This product is currently out of stock');
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const existingIdx = cart.items.findIndex(
      (i) => i.product.toString() === productId
    );

    const desiredQty =
      existingIdx > -1 ? cart.items[existingIdx].quantity + qty : qty;

    if (desiredQty > product.quantity) {
      res.status(400);
      throw new Error(`Only ${product.quantity} ${product.unit} available in stock`);
    }

    if (existingIdx > -1) {
      cart.items[existingIdx].quantity = desiredQty;
    } else {
      cart.items.push({ product: productId, quantity: qty });
    }

    await cart.save();
    const payload = await buildCartResponse(cart);

    res.json({
      success: true,
      message: `${product.name} added to cart`,
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItem = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    if (qty <= 0) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      if (!product) {
        res.status(404);
        throw new Error('Product not found');
      }
      if (qty > product.quantity) {
        res.status(400);
        throw new Error(`Only ${product.quantity} ${product.unit} available`);
      }

      const idx = cart.items.findIndex((i) => i.product.toString() === productId);
      if (idx > -1) {
        cart.items[idx].quantity = qty;
      }
    }

    await cart.save();
    const payload = await buildCartResponse(cart);

    res.json({
      success: true,
      message: 'Cart updated',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }

    cart.items = cart.items.filter(
      (i) => i.product.toString() !== req.params.productId
    );
    await cart.save();
    const payload = await buildCartResponse(cart);

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: payload,
    });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({
      success: true,
      message: 'Cart cleared',
      data: { items: [], itemCount: 0, subtotal: 0, totalDiscount: 0, totalAmount: 0 },
    });
  } catch (error) {
    next(error);
  }
};
