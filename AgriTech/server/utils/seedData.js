import User from '../models/User.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';
import Land from '../models/Land.js';
import Order from '../models/Order.js';
import LeaseRequest from '../models/LeaseRequest.js';
import Complaint from '../models/Complaint.js';

export const seedDatabase = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) {
    return;
  }

  console.log('Seeding initial AgriTech database...');

  const admin = await User.create({
    name: 'Arjun Deshmukh',
    email: 'admin@agritech.com',
    phone: '+91 98200 11223',
    password: 'Password@123',
    role: 'Admin',
    address: 'AgriTech HQ, Pune, Maharashtra',
    location: 'Pune, Maharashtra',
    bio: 'Platform Administrator overseeing marketplace integrity and farmer empowerment.',
  });

  const farmer1 = await User.create({
    name: 'Rajesh Patel',
    email: 'farmer@agritech.com',
    phone: '+91 98765 43210',
    password: 'Password@123',
    role: 'Farmer',
    businessName: 'GreenHarvest Organic Farms',
    address: 'Plot 14, Nashik Valley Road, Nashik',
    location: 'Nashik, Maharashtra',
    bio: 'Third-generation organic farmer growing export-quality fruits, vegetables, and grains.',
  });

  const farmer2 = await User.create({
    name: 'Anita Devi',
    email: 'anita.farmer@agritech.com',
    phone: '+91 97654 32109',
    password: 'Password@123',
    role: 'Farmer',
    businessName: 'Cauvery Heritage Produce',
    address: 'Village Mandya, Karnataka',
    location: 'Mandya, Karnataka',
    bio: 'Specializing in traditional rice varieties, pulses, and organic cow fodder crops.',
  });

  const customer = await User.create({
    name: 'Priya Sharma',
    email: 'customer@agritech.com',
    phone: '+91 91234 56789',
    password: 'Password@123',
    role: 'Customer',
    address: '42 Green Park Avenue, Bengaluru',
    location: 'Bengaluru, Karnataka',
    bio: 'Health-conscious household buyer sourcing fresh farm produce directly.',
  });

  const agriShop = await User.create({
    name: 'Suresh Verma',
    email: 'shop@agritech.com',
    phone: '+91 99887 76655',
    password: 'Password@123',
    role: 'Agricultural Shop',
    businessName: 'Kisan Mart & Agro Traders',
    address: 'APMC Market Yard, Indore, MP',
    location: 'Indore, Madhya Pradesh',
    bio: 'Retail and wholesale agricultural store procuring bulk grains, pulses, and seeds.',
  });

  const juiceBiz = await User.create({
    name: 'Meera Nair',
    email: 'juice@agritech.com',
    phone: '+91 90123 45678',
    password: 'Password@123',
    role: 'Juice Business',
    businessName: 'PurePress Cold Juicery',
    address: '18 MG Road, Kochi, Kerala',
    location: 'Kochi, Kerala',
    bio: 'Cold-pressed juice bar sourcing farm-fresh citrus, pomegranates, mangoes, and greens.',
  });

  const goshala = await User.create({
    name: 'Swami Govind Das',
    email: 'goshala@agritech.com',
    phone: '+91 94123 88776',
    password: 'Password@123',
    role: 'Goshala',
    businessName: 'Vrindavan Gau Seva Kendra',
    address: 'Gau Seva Ashram Road, Mathura, UP',
    location: 'Mathura, Uttar Pradesh',
    bio: 'Sanctuary caring for 350+ indigenous cows, procuring organic fodder, jaggery, and grains.',
  });

  const landowner = await User.create({
    name: 'Vikram Singh',
    email: 'landowner@agritech.com',
    phone: '+91 98111 22334',
    password: 'Password@123',
    role: 'Landowner',
    businessName: 'Fertile Acres Holdings',
    address: 'Sector 8, Karnal, Haryana',
    location: 'Karnal, Haryana',
    bio: 'Agricultural landowner offering fertile, irrigated farmland for long-term sustainable leasing.',
  });

  const products = await Product.insertMany([
    {
      farmer: farmer1._id,
      name: 'Fresh Alphonso Mangoes (Crate)',
      category: 'Fruits',
      description: 'Naturally ripened, carbide-free Ratnagiri Alphonso mangoes ideal for families and cold-pressed juice businesses.',
      price: 680,
      unit: 'dozen',
      quantity: 120,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Juice Business', 'Agricultural Shop'],
      grade: 'Juice & Export Grade A',
      origin: 'Ratnagiri, Maharashtra',
      minBulkQty: 1,
    },
    {
      farmer: farmer1._id,
      name: 'Bhagwa Pomegranates (Juice Grade)',
      category: 'Fruits',
      description: 'Deep ruby-red pomegranates bursting with antioxidant-rich juice. Harvested fresh every morning.',
      price: 145,
      unit: 'kg',
      quantity: 350,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Juice Business'],
      grade: 'Juice Grade',
      origin: 'Nashik, Maharashtra',
      minBulkQty: 1,
    },
    {
      farmer: farmer1._id,
      name: 'Vine-Ripened Heirloom Tomatoes',
      category: 'Vegetables',
      description: 'Pesticide-free red tomatoes grown in mineral-rich volcanic soil. Crisp, juicy, and ideal for daily cooking.',
      price: 42,
      unit: 'kg',
      quantity: 500,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Agricultural Shop', 'Juice Business'],
      grade: 'Farm Fresh',
      origin: 'Nashik, Maharashtra',
      minBulkQty: 1,
    },
    {
      farmer: farmer2._id,
      name: 'Organic Baby Spinach & Leafy Greens',
      category: 'Vegetables',
      description: 'Tender, iron-rich spinach harvested with morning dew. Great for salads, green smoothies, and detox juices.',
      price: 60,
      unit: 'kg',
      quantity: 180,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Juice Business', 'Goshala'],
      grade: 'Organic Grade A',
      origin: 'Mandya, Karnataka',
      minBulkQty: 1,
    },
    {
      farmer: farmer2._id,
      name: 'Aged Sona Masoori Raw Rice',
      category: 'Rice',
      description: '12-month naturally aged aromatic Sona Masoori rice. Lightweight, fluffy, and perfect for daily meals or retail.',
      price: 68,
      unit: 'kg',
      quantity: 1200,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Agricultural Shop'],
      grade: 'Wholesale Bulk',
      origin: 'Mandya, Karnataka',
      minBulkQty: 1,
    },
    {
      farmer: farmer1._id,
      name: 'Sharbati Whole Wheat Grains',
      category: 'Grains',
      description: 'Sun-dried golden Sharbati wheat grains with high protein and natural sweetness. Cleaned and stone-free.',
      price: 45,
      unit: 'kg',
      quantity: 2000,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Agricultural Shop', 'Goshala'],
      grade: 'Wholesale Bulk',
      origin: 'Sehore, Madhya Pradesh',
      minBulkQty: 1,
    },
    {
      farmer: farmer2._id,
      name: 'Unpolished Toor Dal (Pigeon Peas)',
      category: 'Pulses',
      description: 'Farm-milled, chemical-free unpolished Toor Dal rich in dietary fiber and plant protein.',
      price: 158,
      unit: 'kg',
      quantity: 450,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Agricultural Shop'],
      grade: 'Farm Fresh',
      origin: 'Kalaburagi, Karnataka',
      minBulkQty: 1,
    },
    {
      farmer: farmer1._id,
      name: 'Certified Organic Sugarcane Jaggery',
      category: 'Organic Products',
      description: 'Traditional chemical-free golden jaggery blocks made from organic sugarcane. Nutritious for households and Goshalas.',
      price: 95,
      unit: 'kg',
      quantity: 600,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1606851094291-6efae152bb87?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Customer', 'Agricultural Shop', 'Juice Business', 'Goshala'],
      grade: 'Organic Certified',
      origin: 'Kolhapur, Maharashtra',
      minBulkQty: 1,
    },
    {
      farmer: farmer2._id,
      name: 'Green Napier Grass & Dry Maize Fodder',
      category: 'Other Agricultural Products',
      description: 'Nutritious green Napier grass bundles and dry maize silage specially cultivated for dairy farms and Goshalas.',
      price: 18,
      unit: 'kg',
      quantity: 3500,
      isAvailable: true,
      image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
      eligibleRoles: ['Goshala', 'Agricultural Shop', 'Customer'],
      grade: 'Goshala Fodder Grade',
      origin: 'Mandya, Karnataka',
      minBulkQty: 10,
    },
  ]);

  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await Offer.insertMany([
    {
      farmer: farmer1._id,
      product: products[0]._id,
      title: 'Morning Orchard Flash Deal',
      description: 'Freshly harvested Alphonso mangoes with 15% off today for direct orders.',
      offerType: 'Daily',
      discountPercent: 15,
      validUntil: tomorrow,
      isActive: true,
    },
    {
      farmer: farmer2._id,
      product: products[4]._id,
      title: 'Weekly Harvest Rice Saver',
      description: 'Save 10% this week on bulk and family packs of aged Sona Masoori rice.',
      offerType: 'Weekly',
      discountPercent: 10,
      validUntil: nextWeek,
      isActive: true,
    },
    {
      farmer: farmer1._id,
      product: products[7]._id,
      title: 'Organic Jaggery Weekly Special',
      description: 'Special 12% discount for Goshalas, juice bars, and retail families.',
      offerType: 'Weekly',
      discountPercent: 12,
      validUntil: nextWeek,
      isActive: true,
    },
  ]);

  const lands = await Land.insertMany([
    {
      landowner: landowner._id,
      title: '12-Acre Irrigated Alluvial Farm Plot',
      location: 'Indri Road, Karnal',
      district: 'Karnal',
      state: 'Haryana',
      acreage: 12,
      soilType: 'Alluvial',
      waterAvailability: 'Canal Irrigation',
      rentalPrice: 28000,
      rentalPeriod: 'Monthly',
      description: 'Level, fertile alluvial agricultural land with twin tube-wells, canal water access, paved tractor road, and storage shed.',
      facilities: ['Tube Well', 'Tractor Access', 'Storage Shed', '3-Phase Power'],
      images: [
        'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',
      ],
      isAvailable: true,
    },
    {
      landowner: landowner._id,
      title: '8.5-Acre Drip-Irrigated Horticulture Land',
      location: 'Dindori Taluka, Nashik',
      district: 'Nashik',
      state: 'Maharashtra',
      acreage: 8.5,
      soilType: 'Black Cotton',
      waterAvailability: 'Drip Irrigation',
      rentalPrice: 22000,
      rentalPeriod: 'Monthly',
      description: 'Ideal for orchards, vegetables, grapes, or organic polyhouse farming. Pre-installed drip irrigation lines and farm pond.',
      facilities: ['Drip Lines', 'Farm Pond', 'Fencing', 'Pack House'],
      images: [
        'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=900&q=80',
      ],
      isAvailable: true,
    },
    {
      landowner: landowner._id,
      title: '18-Acre Organic Paddy & Fodder Farmland',
      location: 'Maddur Belt, Mandya',
      district: 'Mandya',
      state: 'Karnataka',
      acreage: 18,
      soilType: 'Loamy',
      waterAvailability: 'River / Lake',
      rentalPrice: 36000,
      rentalPeriod: 'Monthly',
      description: 'Certified chemical-free for 4 years. Excellent water retention near river channel, suited for paddy, pulses, or fodder cultivation.',
      facilities: ['River Pump', 'Organic Buffer Zone', 'Worker Quarters'],
      images: [
        'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=900&q=80',
      ],
      isAvailable: true,
    },
  ]);

  const sampleOrder1 = await Order.create({
    orderNumber: 'AGRI-1001',
    buyer: customer._id,
    buyerRole: customer.role,
    items: [
      {
        product: products[0]._id,
        farmer: farmer1._id,
        name: products[0].name,
        image: products[0].image,
        unit: products[0].unit,
        price: 680,
        discountPercent: 15,
        finalPrice: 578,
        quantity: 2,
      },
      {
        product: products[2]._id,
        farmer: farmer1._id,
        name: products[2].name,
        image: products[2].image,
        unit: products[2].unit,
        price: 42,
        discountPercent: 0,
        finalPrice: 42,
        quantity: 5,
      },
    ],
    totalAmount: 1366,
    discountSaved: 204,
    shippingAddress: customer.address,
    phone: customer.phone,
    paymentMethod: 'UPI / Digital',
    notes: 'Deliver before 10 AM please.',
    status: 'Processing',
    statusHistory: [
      { status: 'Pending', updatedBy: customer._id, note: 'Order placed' },
      { status: 'Accepted', updatedBy: farmer1._id, note: 'Confirmed by GreenHarvest Organic Farms' },
      { status: 'Processing', updatedBy: farmer1._id, note: 'Fresh produce packed' },
    ],
  });

  await Order.create({
    orderNumber: 'AGRI-1002',
    buyer: juiceBiz._id,
    buyerRole: juiceBiz.role,
    items: [
      {
        product: products[1]._id,
        farmer: farmer1._id,
        name: products[1].name,
        image: products[1].image,
        unit: products[1].unit,
        price: 145,
        discountPercent: 0,
        finalPrice: 145,
        quantity: 30,
      },
    ],
    totalAmount: 4350,
    discountSaved: 0,
    shippingAddress: juiceBiz.address,
    phone: juiceBiz.phone,
    paymentMethod: 'Bank Transfer',
    notes: 'Crate packaging for cold press juicery.',
    status: 'Delivered',
    statusHistory: [
      { status: 'Pending', updatedBy: juiceBiz._id, note: 'Bulk juice order placed' },
      { status: 'Delivered', updatedBy: farmer1._id, note: 'Delivered to Kochi facility' },
    ],
  });

  await LeaseRequest.create({
    land: lands[1]._id,
    farmer: farmer1._id,
    landowner: landowner._id,
    durationMonths: 12,
    proposedCrop: 'Organic Pomegranates & Vegetables',
    offeredPrice: 21500,
    message: 'Looking for a 12-month lease with drip irrigation to expand our organic vegetable cultivation.',
    status: 'Pending',
  });

  await Complaint.create({
    user: customer._id,
    userRole: customer.role,
    subject: 'Delivery timing feedback for order AGRI-1001',
    category: 'Order Issue',
    description: 'Requesting morning delivery slot confirmation for fresh mango crates.',
    relatedOrder: sampleOrder1._id,
    status: 'In Review',
    adminResponse: 'Coordinating with GreenHarvest logistics partner for 8 AM slot.',
    resolvedBy: admin._id,
  });

  console.log('AgriTech seed data inserted successfully.');
};
