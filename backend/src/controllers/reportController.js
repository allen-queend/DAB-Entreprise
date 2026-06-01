import asyncHandler from "express-async-handler";
import Sale from "../models/Sale.js";
import Product from "../models/Product.js";
import Customer from "../models/Customer.js";

// Overview stats for the dashboard
export const overview = asyncHandler(async (_req, res) => {
  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
  const [totalProducts, totalCustomers, sales, todaySales, products] = await Promise.all([
    Product.countDocuments(),
    Customer.countDocuments(),
    Sale.find({ status: "paid" }).select("totalAmount"),
    Sale.find({ status: "paid", createdAt: { $gte: startOfDay } }).select("totalAmount"),
    Product.find().select("name stockQuantity reorderLevel").sort("stockQuantity").limit(5),
  ]);
  const totalRevenue = sales.reduce((s, x) => s + x.totalAmount, 0);
  const todayRevenue = todaySales.reduce((s, x) => s + x.totalAmount, 0);
  res.json({
    totalProducts,
    totalCustomers,
    totalSales: sales.length,
    totalRevenue,
    todayRevenue,
    lowStock: products.filter((p) => p.stockQuantity <= p.reorderLevel),
  });
});

// Daily revenue for the last N days (default 30)
export const dailyRevenue = asyncHandler(async (req, res) => {
  const days = Math.min(parseInt(req.query.days) || 30, 365);
  const since = new Date(Date.now() - days * 86400000);
  const data = await Sale.aggregate([
    { $match: { status: "paid", createdAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        total: { $sum: "$totalAmount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.json(data.map((d) => ({ day: d._id, total: d.total, count: d.count })));
});

// Top selling products
export const topProducts = asyncHandler(async (_req, res) => {
  const data = await Sale.aggregate([
    { $match: { status: "paid" } },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        unitsSold: { $sum: "$items.quantity" },
        revenue: { $sum: "$items.subtotal" },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 10 },
    { $lookup: { from: "products", localField: "_id", foreignField: "_id", as: "product" } },
    { $unwind: "$product" },
  ]);
  res.json(data);
});
