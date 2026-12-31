const Project = require('../models/Project');
const rankMinistries = require('../performance');
const Complaint = require('../models/Complaint');
const Ministry = require('../models/Ministry');

// @desc    Get complete analytics data
// @route   GET /api/analytics
// @access  Public
exports.getDashboardAnalytics = async (req, res) => {
  try {
    // 1. Complaint Status Distribution (Pie Chart)
    const statusDistribution = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    // Format for easier consumption
    const formattedStatus = {
      Pending: 0,
      'In Progress': 0,
      Resolved: 0
    };
    
    statusDistribution.forEach(item => {
      formattedStatus[item._id] = item.count;
    });

    // 2. Ministry Performance Leaderboard (Bar Chart / Leaderboard)
    const ministriesMap = await Ministry.find().lean();
    
    const ministryStats = await Complaint.aggregate([
      {
        $group: {
          _id: '$ministryId',
          totalComplaints: { $sum: 1 },
          resolvedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] }
          },
          avgResolutionTime: {
            $avg: {
              $cond: [
                { $and: [{ $eq: ['$status', 'Resolved'] }, { $ifNull: ['$resolvedAt', false] }, { $ifNull: ['$createdAt', false] }] },
                { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
                null
              ]
            }
          }
        }
      }
    ]);
    
    const projects = await Project.find().select('ministryId projectBudget spentAmount completionPercentage status').lean();
    const performance = rankMinistries(ministriesMap, ministryStats, projects);
    const leaderboard = performance.filter(m => m.rank !== null);

    // 3. Overall Stats
    const totalComplaints = await Complaint.countDocuments();
    const resolvedComplaints = await Complaint.countDocuments({ status: 'Resolved' });
    const pendingComplaints = await Complaint.countDocuments({ status: 'Pending' });

    const resolutionStats = await Complaint.aggregate([
      { $match: { status: 'Resolved' } },
      {
        $group: {
          _id: null,
          avgResolutionTime: {
            $avg: {
              $cond: [
                { $and: [{ $eq: ['$status', 'Resolved'] }, { $ifNull: ['$resolvedAt', false] }, { $ifNull: ['$createdAt', false] }] },
                { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
                null
              ]
            }
          }
        }
      }
    ]);

    const avgResolutionTime = resolutionStats?.[0]?.avgResolutionTime || 0;

    // Determine top / worst performing ministries using the leaderboard sorted by performanceScore
    const topPerforming = leaderboard.slice(0, 5);
    const worstPerforming = leaderboard.slice(-5).reverse();

    // Daily filing cohorts, grouped by current status in Indian Standard Time.
    const since = new Date();
    since.setUTCFullYear(since.getUTCFullYear() - 1);
    const daily = await Complaint.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: {
        _id: {
          day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } },
          status: '$status',
          ministryId: '$ministryId'
        },
        count: { $sum: 1 }
      } },
      { $project: { _id: 0, day: '$_id.day', status: '$_id.status', ministryId: '$_id.ministryId', count: 1 } }
    ]);

    res.json({
      daily,
      performance,
      overall: {
        totalComplaints,
        resolvedComplaints,
        pendingComplaints,
        resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 0,
        avgResolutionTimeHours: avgResolutionTime ? Number(avgResolutionTime.toFixed(2)) : null,
      },
      statusDistribution: formattedStatus,
      leaderboard,
      topPerforming,
      worstPerforming,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get analytics for a specific ministry
// @route   GET /api/ministries/:id/analytics
// @access  Public
exports.getMinistryAnalytics = async (req, res) => {
    try {
        const ministryId = req.params.id;
        const ministry = await Ministry.findById(ministryId);
        
        if (!ministry) {
            return res.status(404).json({ message: 'Ministry not found' });
        }

        const totalComplaints = await Complaint.countDocuments({ ministryId });
        const resolvedComplaints = await Complaint.countDocuments({ ministryId, status: 'Resolved' });
        const pendingComplaints = await Complaint.countDocuments({ ministryId, status: 'Pending' });

        const resolutionStats = await Complaint.aggregate([
            { $match: { ministryId: ministry._id, status: 'Resolved' } },
            {
                $group: {
                    _id: null,
                    avgResolutionTime: {
                        $avg: {
                            $cond: [
                                { $and: [{ $eq: ['$status', 'Resolved'] }, { $ifNull: ['$resolvedAt', false] }, { $ifNull: ['$createdAt', false] }] },
                                { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
                                null
                            ]
                        }
                    }
                }
            }
        ]);

        const avgResolutionTimeHours = resolutionStats?.[0]?.avgResolutionTime || 0;

        const statusDistribution = await Complaint.aggregate([
            { $match: { ministryId: ministry._id } },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        res.json({
            ministry: {
                name: ministry.name,
                description: ministry.description,
                totalBudget: ministry.totalBudget,
                spentBudget: ministry.spentBudget,
                remainingBudget: ministry.totalBudget - ministry.spentBudget
            },
            stats: {
                totalComplaints,
                resolvedComplaints,
                pendingComplaints,
                resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(1) : 0,
                avgResolutionTimeHours: avgResolutionTimeHours ? Number(avgResolutionTimeHours.toFixed(2)) : null,
            },
            statusDistribution
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
