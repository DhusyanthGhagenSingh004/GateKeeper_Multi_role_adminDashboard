const dashboardService = require('../services/dashboard.service');

async function getSummary(req, res, next) {
  try {
    const user = req.user;

    const data = await dashboardService.getDashboardSummary(user);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary };

