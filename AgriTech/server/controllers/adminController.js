import User, { USER_ROLES } from '../models/User.js';
import Product, { PRODUCT_CATEGORIES } from '../models/Product.js';
import Order, { ORDER_STATUSES } from '../models/Order.js';
import Land from '../models/Land.js';
import Complaint from '../models/Complaint.js';
import Offer from '../models/Offer.js';
import LeaseRequest from '../models/LeaseRequest.js';

export const getPlatformStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalFarmers,
      totalCustomers,
      totalShops,
      totalJuiceBusinesses,
      totalGoshalas,
      totalLandowners,
      totalProducts,
      totalOrders,
      totalLands,
      totalComplaints,
      openComplaints,
      activeOffers,
      totalLeaseRequests,
      usersByRoleAgg,
      ordersByStatusAgg,
      productsByCategoryAgg,
      revenueAgg,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'Farmer' }),
      User.countDocuments({ role: 'Customer' }),
      User.countDocuments({ role: 'Agricultural Shop' }),
      User.countDocuments({ role: 'Juice Business' }),
      User.countDocuments({ role: 'Goshala' }),
      User.countDocuments({ role: 'Landowner' }),
      Product.countDocuments(),
      Order.countDocuments(),
      Land.countDocuments(),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ['Open', 'In Review'] } }),
      Offer.countDocuments({ isActive: true, validUntil: { $gt: new Date() } }),
      LeaseRequest.countDocuments(),
      User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: '$totalAmount' } } },
      ]),
      Product.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 }, stock: { $sum: '$quantity' } } },
      ]),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.find()
        .populate('buyer', 'name email role')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const roleCounts = USER_ROLES.map((role) => {
      const match = usersByRoleAgg.find((r) => r._id === role);
      return { label: role, value: match ? match.count : 0 };
    });

    const orderStatusCounts = ORDER_STATUSES.map((status) => {
      const match = ordersByStatusAgg.find((o) => o._id === status);
      return {
        label: status,
        value: match ? match.count : 0,
        amount: match ? Math.round(match.amount) : 0,
      };
    });

    const productCategoryCounts = PRODUCT_CATEGORIES.map((category) => {
      const match = productsByCategoryAgg.find((p) => p._id === category);
      return {
        label: category,
        value: match ? match.count : 0,
        stock: match ? match.stock : 0,
      };
    });

    res.json({
      success: true,
      data: {
        totals: {
          totalUsers,
          totalFarmers,
          totalCustomers,
          totalBusinesses: totalShops + totalJuiceBusinesses + totalGoshalas,
          totalShops,
          totalJuiceBusinesses,
          totalGoshalas,
          totalLandowners,
          totalProducts,
          totalOrders,
          totalLands,
          totalComplaints,
          openComplaints,
          activeOffers,
          totalLeaseRequests,
          totalRevenue: revenueAgg[0]?.totalRevenue || 0,
        },
        charts: {
          usersByRole: roleCounts,
          ordersByStatus: orderStatusCounts,
          productsByCategory: productCategoryCounts,
        },
        recentOrders,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'All') filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { businessName: regex }];
    }

    const users = await User.find(filter).select('-password').sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot deactivate your own admin account');
    }

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!USER_ROLES.includes(role)) {
      res.status(400);
      throw new Error('Invalid user role');
    }

    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.role = role;
    await user.save();

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot delete your own admin account');
    }

    await user.deleteOne();
    res.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'All' ? { status } : {};

    const orders = await Order.find(filter)
      .populate('buyer', 'name email phone role businessName')
      .populate('items.farmer', 'name businessName')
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
