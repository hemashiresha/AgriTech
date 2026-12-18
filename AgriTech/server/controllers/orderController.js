import Order, { ORDER_STATUSES } from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';

export const placeOrder = async (req, res, next) => {
  try {
    const {
      shippingAddress,
      phone,
      paymentMethod = 'Cash on Delivery',
      notes = '',
      items: directItems,
    } = req.body;

    if (!shippingAddress || !phone) {
      res.status(400);
      throw new Error('Shipping address and contact phone are required');
    }

    let sourceItems = [];
    let usingCart = false;

    if (Array.isArray(directItems) && directItems.length > 0) {
      sourceItems = directItems;
    } else {
      const cart = await Cart.findOne({ user: req.user._id });
      if (!cart || cart.items.length === 0) {
        res.status(400);
        throw new Error('Your cart is empty');
      }
      sourceItems = cart.items.map((i) => ({
        productId: i.product.toString(),
        quantity: i.quantity,
      }));
      usingCart = true;
    }

    const now = new Date();
    const orderItems = [];
    let totalAmount = 0;
    let discountSaved = 0;

    for (const entry of sourceItems) {
      const pid = entry.productId || entry.product;
      const qty = Number(entry.quantity);

      const product = await Product.findById(pid);
      if (!product) {
        res.status(404);
        throw new Error('One of the requested products no longer exists');
      }

      if (!product.isAvailable || product.quantity < qty) {
        res.status(400);
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.quantity} ${product.unit}`
        );
      }

      const activeOffer = await Offer.findOne({
        product: product._id,
        isActive: true,
        validUntil: { $gt: now },
      }).sort({ discountPercent: -1 });

      const discountPercent = activeOffer ? activeOffer.discountPercent : 0;
      const finalPrice =
        Math.round(product.price * (1 - discountPercent / 100) * 100) / 100;

      totalAmount += finalPrice * qty;
      discountSaved += (product.price - finalPrice) * qty;

      orderItems.push({
        product: product._id,
        farmer: product.farmer,
        name: product.name,
        image: product.image,
        unit: product.unit,
        price: product.price,
        discountPercent,
        finalPrice,
        quantity: qty,
      });
    }

    // Deduct stock
    for (const item of orderItems) {
      const prod = await Product.findById(item.product);
      prod.quantity = Math.max(0, prod.quantity - item.quantity);
      if (prod.quantity === 0) prod.isAvailable = false;
      await prod.save();
    }

    const orderNumber = `AGRI-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const order = await Order.create({
      orderNumber,
      buyer: req.user._id,
      buyerRole: req.user.role,
      items: orderItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      discountSaved: Math.round(discountSaved * 100) / 100,
      shippingAddress,
      phone,
      paymentMethod,
      notes,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          updatedBy: req.user._id,
          note: 'Order placed successfully',
        },
      ],
    });

    if (usingCart) {
      await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });
    }

    const populated = await order.populate('buyer', 'name email phone role businessName');

    res.status(201).json({
      success: true,
      message: `Order ${order.orderNumber} placed successfully!`,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .populate('items.farmer', 'name phone businessName location')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getFarmerOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ 'items.farmer': req.user._id })
      .populate('buyer', 'name email phone role businessName')
      .sort({ createdAt: -1 });

    let totalEarnings = 0;
    for (const order of orders) {
      if (order.status !== 'Cancelled') {
        for (const item of order.items) {
          if (item.farmer.toString() === req.user._id.toString()) {
            totalEarnings += item.finalPrice * item.quantity;
          }
        }
      }
    }

    res.json({
      success: true,
      count: orders.length,
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyer', 'name email phone role businessName')
      .populate('items.farmer', 'name phone businessName location');

    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isBuyer = order.buyer._id.toString() === req.user._id.toString();
    const isFarmer = order.items.some(
      (i) => i.farmer._id.toString() === req.user._id.toString()
    );

    if (!isBuyer && !isFarmer && req.user.role !== 'Admin') {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note = '' } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Allowed: ${ORDER_STATUSES.join(', ')}`);
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }

    const isFarmer = order.items.some(
      (i) => i.farmer.toString() === req.user._id.toString()
    );
    const isBuyer = order.buyer.toString() === req.user._id.toString();

    if (req.user.role !== 'Admin' && !isFarmer) {
      // Allow buyer to cancel only if still Pending
      if (!(isBuyer && status === 'Cancelled' && order.status === 'Pending')) {
        res.status(403);
        throw new Error('Not authorized to update this order status');
      }
    }

    const prevStatus = order.status;
    if (prevStatus === 'Cancelled' && status !== 'Cancelled') {
      res.status(400);
      throw new Error('Cannot reopen a cancelled order');
    }

    // Restore stock if order is cancelled
    if (status === 'Cancelled' && prevStatus !== 'Cancelled') {
      for (const item of order.items) {
        const prod = await Product.findById(item.product);
        if (prod) {
          prod.quantity += item.quantity;
          if (prod.quantity > 0) prod.isAvailable = true;
          await prod.save();
        }
      }
    }

    order.status = status;
    order.statusHistory.push({
      status,
      updatedBy: req.user._id,
      note: note || `Status updated to ${status}`,
    });

    await order.save();
    await order.populate('buyer', 'name email phone role businessName');

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};
