// activityLog.controller.js: Controller for retrieving activity logs
const ActivityLogService = require('../services/activityLog.service');

const listActivityLogs = async (req, res, next) => {
  try {
    const { page, limit, userId, module: mod } = req.query;
    const result = await ActivityLogService.listActivityLogs({ page, limit, userId, module: mod });
    
    return res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listActivityLogs
};
