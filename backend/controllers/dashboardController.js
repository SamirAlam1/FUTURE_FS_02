const asyncHandler = require('../utils/asyncHandler');
const Lead = require('../models/Lead');

// @desc  Get dashboard stats
// @route GET /api/dashboard/stats
// @access Private
exports.getStats = asyncHandler(async (req, res) => {
  const [totalLeads, newLeads, convertedLeads, siteVisits, contactedLeads, lostLeads] =
    await Promise.all([
      Lead.countDocuments(),
      Lead.countDocuments({ status: 'New' }),
      Lead.countDocuments({ status: 'Converted' }),
      Lead.countDocuments({ status: 'Site Visit' }),
      Lead.countDocuments({ status: 'Contacted' }),
      Lead.countDocuments({ status: 'Lost' }),
    ]);

  res.status(200).json({
    success: true,
    data: { totalLeads, newLeads, convertedLeads, siteVisits, contactedLeads, lostLeads },
  });
});

// @desc  Get analytics data
// @route GET /api/dashboard/analytics
// @access Private
exports.getAnalytics = asyncHandler(async (req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [leadsPerMonth, sourceDistribution, propertyDistribution, statusDistribution] =
    await Promise.all([
      Lead.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Lead.aggregate([
        { $group: { _id: '$source', value: { $sum: 1 } } },
        { $project: { name: '$_id', value: 1, _id: 0 } },
        { $sort: { value: -1 } },
      ]),
      Lead.aggregate([
        { $group: { _id: '$propertyType', count: { $sum: 1 } } },
        { $project: { type: '$_id', count: 1, _id: 0 } },
        { $sort: { count: -1 } },
      ]),
      Lead.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $project: { status: '$_id', count: 1, _id: 0 } },
      ]),
    ]);

  const total = await Lead.countDocuments();
  const converted = await Lead.countDocuments({ status: 'Converted' });
  const active = await Lead.countDocuments({ status: { $nin: ['Lost', 'Converted'] } });
  const conversionRate = total === 0 ? 0 : parseFloat(((converted / total) * 100).toFixed(2));

  res.status(200).json({
    success: true,
    data: {
      leadsPerMonth,
      sourceDistribution,
      propertyDistribution,
      statusDistribution,
      conversionRate,
      kpis: { totalLeads: total, activeLeads: active, convertedLeads: converted },
    },
  });
});
