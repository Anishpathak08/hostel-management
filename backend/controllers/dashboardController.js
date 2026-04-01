const RoomModel = require('../models/roomModel');
const StudentModel = require('../models/studentModel');
const PaymentModel = require('../models/paymentModel');
const ComplaintModel = require('../models/complaintModel');

// Dashboard stats for admin — includes chart data and recent activity
const getDashboardStats = (req, res) => {
  const tenantId = req.user.tenantId;
  const stats = {};

  RoomModel.countByTenant(tenantId, (err, roomResults) => {
    if (err) return res.status(500).json({ message: 'Error fetching stats' });
    stats.rooms = roomResults[0];

    StudentModel.countByTenant(tenantId, (err2, studentResults) => {
      if (err2) return res.status(500).json({ message: 'Error fetching stats' });
      stats.students = studentResults[0];

      PaymentModel.statsByTenant(tenantId, (err3, paymentResults) => {
        if (err3) return res.status(500).json({ message: 'Error fetching stats' });
        stats.payments = paymentResults[0];

        ComplaintModel.countByTenant(tenantId, (err4, complaintResults) => {
          if (err4) return res.status(500).json({ message: 'Error fetching stats' });
          stats.complaints = complaintResults[0];

          // Chart data: payment trends
          PaymentModel.monthlyTrends(tenantId, (err5, trends) => {
            stats.paymentTrends = trends || [];

            // Chart data: room status distribution
            RoomModel.statusDistribution(tenantId, (err6, roomDist) => {
              stats.roomDistribution = roomDist || [];

              // Recent activity: complaints
              ComplaintModel.getRecent(tenantId, 5, (err7, recentComplaints) => {
                stats.recentComplaints = recentComplaints || [];

                // Recent activity: students
                StudentModel.getRecent(tenantId, 5, (err8, recentStudents) => {
                  stats.recentStudents = recentStudents || [];

                  res.status(200).json(stats);
                });
              });
            });
          });
        });
      });
    });
  });
};

// Separate chart data endpoint
const getDashboardCharts = (req, res) => {
  const tenantId = req.user.tenantId;
  const charts = {};

  PaymentModel.monthlyTrends(tenantId, (err, trends) => {
    charts.paymentTrends = trends || [];

    RoomModel.statusDistribution(tenantId, (err2, roomDist) => {
      charts.roomDistribution = roomDist || [];

      ComplaintModel.getRecent(tenantId, 5, (err3, recentComplaints) => {
        charts.recentComplaints = recentComplaints || [];

        StudentModel.getRecent(tenantId, 5, (err4, recentStudents) => {
          charts.recentStudents = recentStudents || [];

          res.status(200).json(charts);
        });
      });
    });
  });
};

module.exports = { getDashboardStats, getDashboardCharts };
