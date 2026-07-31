// activityLog.model.js: Data Access Model for Activity Audit Logs
const ActivityLogService = require('../services/activityLog.service');

class ActivityLogModel {
  static async log({ userId, action, module, referenceId }) {
    return await ActivityLogService.logActivity({ userId, action, module, referenceId });
  }

  static async list({ page, limit, userId, module: mod }) {
    return await ActivityLogService.listActivityLogs({ page, limit, userId, module: mod });
  }
}

module.exports = ActivityLogModel;
