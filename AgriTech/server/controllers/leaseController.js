import LeaseRequest from '../models/LeaseRequest.js';
import Land from '../models/Land.js';

export const createLeaseRequest = async (req, res, next) => {
  try {
    const { landId, durationMonths, proposedCrop, offeredPrice, message } = req.body;

    if (!landId || !durationMonths || !proposedCrop || !message) {
      res.status(400);
      throw new Error('Land, duration, proposed crop, and message are required');
    }

    const land = await Land.findById(landId);
    if (!land) {
      res.status(404);
      throw new Error('Land listing not found');
    }

    if (!land.isAvailable) {
      res.status(400);
      throw new Error('This land is currently unavailable for leasing');
    }

    const existingPending = await LeaseRequest.findOne({
      land: landId,
      farmer: req.user._id,
      status: 'Pending',
    });

    if (existingPending) {
      res.status(400);
      throw new Error('You already have a pending lease request for this land');
    }

    const leaseRequest = await LeaseRequest.create({
      land: land._id,
      farmer: req.user._id,
      landowner: land.landowner,
      durationMonths: Number(durationMonths),
      proposedCrop,
      offeredPrice: offeredPrice !== undefined && offeredPrice !== '' ? Number(offeredPrice) : land.rentalPrice,
      message,
      status: 'Pending',
    });

    await leaseRequest.populate([
      { path: 'land', select: 'title location acreage rentalPrice rentalPeriod images' },
      { path: 'landowner', select: 'name phone email businessName' },
    ]);

    res.status(201).json({
      success: true,
      message: 'Lease request submitted successfully',
      data: leaseRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyLeaseRequests = async (req, res, next) => {
  try {
    const requests = await LeaseRequest.find({ farmer: req.user._id })
      .populate('land', 'title location district state acreage rentalPrice rentalPeriod images soilType waterAvailability')
      .populate('landowner', 'name phone email businessName')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

export const getLandownerLeaseRequests = async (req, res, next) => {
  try {
    const requests = await LeaseRequest.find({ landowner: req.user._id })
      .populate('land', 'title location acreage rentalPrice rentalPeriod isAvailable')
      .populate('farmer', 'name phone email location businessName bio')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLeaseRequestStatus = async (req, res, next) => {
  try {
    const { status, landownerNotes = '' } = req.body;
    const validStatuses = ['Pending', 'Accepted', 'Rejected', 'Cancelled'];

    if (!validStatuses.includes(status)) {
      res.status(400);
      throw new Error(`Invalid status. Allowed: ${validStatuses.join(', ')}`);
    }

    const request = await LeaseRequest.findById(req.params.id);
    if (!request) {
      res.status(404);
      throw new Error('Lease request not found');
    }

    const isLandowner = request.landowner.toString() === req.user._id.toString();
    const isFarmer = request.farmer.toString() === req.user._id.toString();

    if (req.user.role !== 'Admin') {
      if (status === 'Cancelled' && isFarmer && request.status === 'Pending') {
        // Allowed
      } else if (['Accepted', 'Rejected'].includes(status) && isLandowner) {
        // Allowed
      } else {
        res.status(403);
        throw new Error('Not authorized to perform this lease request action');
      }
    }

    request.status = status;
    if (landownerNotes) request.landownerNotes = landownerNotes;
    await request.save();

    if (status === 'Accepted') {
      await Land.findByIdAndUpdate(request.land, { isAvailable: false });
    }

    await request.populate([
      { path: 'land', select: 'title location acreage rentalPrice rentalPeriod isAvailable' },
      { path: 'farmer', select: 'name phone email location businessName' },
    ]);

    res.json({
      success: true,
      message: `Lease request ${status.toLowerCase()}`,
      data: request,
    });
  } catch (error) {
    next(error);
  }
};
