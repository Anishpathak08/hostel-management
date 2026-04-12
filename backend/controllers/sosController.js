const SOSModel = require('../models/sosModel');
const NotificationModel = require('../models/notificationModel');
const connection = require('../db');

const triggerSOS = (req, res) => {
  const userId = req.user.id;
  const tenantId = req.user.tenantId;
  const { message } = req.body;

  // Get student's room number
  connection.query(
    `SELECT r.room_number, u.name FROM students s
     JOIN users u ON s.userId = u.id
     LEFT JOIN rooms r ON s.roomId = r.id
     WHERE s.userId = ? AND s.tenantId = ?`,
    [userId, tenantId],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Error triggering SOS' });

      const roomNumber = results[0]?.room_number || 'Unknown';
      const studentName = results[0]?.name || 'Unknown Student';
      const sosMessage = message || 'Emergency! Need immediate help!';

      // Check if student already has an active SOS
      SOSModel.getActiveCountByUser(userId, tenantId, (err2, countRes) => {
        if (err2) return res.status(500).json({ message: 'Error triggering SOS' });
        if (countRes[0].count > 0) {
          return res.status(400).json({ message: 'You already have an active SOS alert. Wait for it to be resolved.' });
        }

        SOSModel.create(userId, roomNumber, sosMessage, tenantId, (err3, result) => {
          if (err3) return res.status(500).json({ message: 'Error triggering SOS' });

          // Notify all admins
          connection.query(
            'SELECT id FROM users WHERE role = "admin" AND tenantId = ?',
            [tenantId],
            (err4, admins) => {
              if (!err4 && admins.length > 0) {
                admins.forEach((admin) => {
                  NotificationModel.create(
                    admin.id,
                    `🚨 SOS Alert — Room ${roomNumber}`,
                    `${studentName} triggered an emergency SOS: "${sosMessage}"`,
                    'error',
                    tenantId,
                    () => {}
                  );
                });
              }
            }
          );

          res.status(201).json({ message: 'SOS alert sent! Help is on the way.', id: result.insertId });
        });
      });
    }
  );
};

const getSOSAlerts = (req, res) => {
  const tenantId = req.user.tenantId;
  SOSModel.getAll(tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching SOS alerts' });
    res.status(200).json(results);
  });
};

const getActiveSOSCount = (req, res) => {
  const tenantId = req.user.tenantId;
  SOSModel.getActiveCount(tenantId, (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching count' });
    res.status(200).json({ count: results[0].count });
  });
};

const resolveSOS = (req, res) => {
  const { id } = req.params;
  const tenantId = req.user.tenantId;
  const resolvedBy = req.user.id;

  SOSModel.resolve(id, tenantId, resolvedBy, (err) => {
    if (err) return res.status(500).json({ message: 'Error resolving SOS' });
    // Notify the student that their SOS was resolved
    connection.query('SELECT userId FROM sos_alerts WHERE id = ? AND tenantId = ?', [id, tenantId], (err2, rows) => {
      if (!err2 && rows.length > 0) {
        NotificationModel.create(rows[0].userId, 'SOS Resolved', 'Your emergency SOS alert has been acknowledged and resolved.', 'info', tenantId, () => {});
      }
    });
    res.status(200).json({ message: 'SOS alert resolved' });
  });
};

module.exports = { triggerSOS, getSOSAlerts, getActiveSOSCount, resolveSOS };
