// reports.service.js: Business Logic Layer for Dashboard Metrics and Extended Reports
const db = require('../config/db');

class ReportsService {
  // Aggregate dashboard widgets
  static async getDashboardMetrics() {
    const queries = {
      totalUsers: 'SELECT COUNT(*) as count FROM users',
      totalProjects: 'SELECT COUNT(*) as count FROM projects',
      completedProjects: "SELECT COUNT(*) as count FROM projects WHERE status = 'Completed'",
      pendingProjects: "SELECT COUNT(*) as count FROM projects WHERE status IN ('Planning', 'Active', 'On Hold')",
      totalTasks: 'SELECT COUNT(*) as count FROM tasks',
      completedTasks: "SELECT COUNT(*) as count FROM tasks WHERE status = 'Done'",
      overdueTasks: "SELECT COUNT(*) as count FROM tasks WHERE status != 'Done' AND due_date < CURRENT_DATE",
      todaysTasks: "SELECT COUNT(*) as count FROM tasks WHERE due_date = CURRENT_DATE",
      recentActivities: `
        SELECT al.*, u.full_name as user_name 
        FROM activity_logs al 
        LEFT JOIN users u ON al.user_id = u.id 
        ORDER BY al.created_at DESC 
        LIMIT 10
      `
    };

    const results = {};
    const keys = Object.keys(queries);

    await Promise.all(
      keys.map(async (key) => {
        const res = await db.query(queries[key]);
        if (key === 'recentActivities') {
          results[key] = res.rows;
        } else {
          results[key] = parseInt(res.rows[0].count || res.rows[0]['count(*)'] || 0, 10);
        }
      })
    );

    return results;
  }

  // Generate Projects Report
  static async getProjectsReport() {
    const overallStatsQuery = `
      SELECT 
        status, 
        COUNT(*) as count 
      FROM projects 
      GROUP BY status
    `;

    const projectCompletionQuery = `
      SELECT 
        p.id, 
        p.title, 
        p.status,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) as total_tasks,
        (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'Done') as completed_tasks
      FROM projects p
      WHERE p.status != 'Archived'
    `;

    const [statsResult, completionResult] = await Promise.all([
      db.query(overallStatsQuery),
      db.query(projectCompletionQuery)
    ]);

    return {
      statusBreakdown: statsResult.rows,
      projectCompletionRatios: completionResult.rows.map(p => {
        const total = parseInt(p.total_tasks, 10);
        const completed = parseInt(p.completed_tasks, 10);
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        return {
          id: p.id,
          title: p.title,
          status: p.status,
          totalTasks: total,
          completedTasks: completed,
          completionRate
        };
      })
    };
  }

  // Generate Tasks Report
  static async getTasksReport() {
    const statusStatsQuery = `
      SELECT status, COUNT(*) as count 
      FROM tasks 
      GROUP BY status
    `;

    const priorityStatsQuery = `
      SELECT priority, COUNT(*) as count 
      FROM tasks 
      GROUP BY priority
    `;

    const overdueListQuery = `
      SELECT t.id, t.title, t.due_date, t.priority, t.status, p.title as project_title, u.full_name as assignee_name
      FROM tasks t
      JOIN projects p ON t.project_id = p.id
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.status != 'Done' AND t.due_date < CURRENT_DATE
      ORDER BY t.due_date ASC
    `;

    const [statusStats, priorityStats, overdueList] = await Promise.all([
      db.query(statusStatsQuery),
      db.query(priorityStatsQuery),
      db.query(overdueListQuery)
    ]);

    return {
      statusBreakdown: statusStats.rows,
      priorityBreakdown: priorityStats.rows,
      overdueTasks: overdueList.rows
    };
  }

  // Generate Employee / Developer Productivity Report
  static async getProductivityReport() {
    const query = `
      SELECT 
        u.id, 
        u.full_name, 
        u.email,
        COUNT(t.id) as total_assigned,
        COUNT(CASE WHEN t.status = 'Done' THEN 1 END) as completed_tasks,
        COUNT(CASE WHEN t.status != 'Done' AND t.due_date < CURRENT_DATE THEN 1 END) as overdue_tasks
      FROM users u
      LEFT JOIN tasks t ON u.id = t.assigned_to
      WHERE u.role_id = 3
      GROUP BY u.id, u.full_name, u.email
      ORDER BY completed_tasks DESC
    `;
    const result = await db.query(query);

    return result.rows.map(row => {
      const total = parseInt(row.total_assigned, 10);
      const completed = parseInt(row.completed_tasks, 10);
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        totalAssigned: total,
        completedTasks: completed,
        overdueTasks: parseInt(row.overdue_tasks, 10),
        completionRate: rate
      };
    });
  }

  // Generate Monthly Activity & Completion Report
  static async getMonthlyReport() {
    const projectsMonthlyQuery = `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as projects_created
      FROM projects
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
      LIMIT 12
    `;

    const tasksMonthlyQuery = `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as tasks_created,
        COUNT(CASE WHEN status = 'Done' THEN 1 END) as tasks_completed
      FROM tasks
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
      LIMIT 12
    `;

    try {
      const [projRes, taskRes] = await Promise.all([
        db.query(projectsMonthlyQuery),
        db.query(tasksMonthlyQuery)
      ]);

      return {
        monthlyProjects: projRes.rows,
        monthlyTasks: taskRes.rows
      };
    } catch (err) {
      // Fallback for non-postgres SQL (e.g. SQLite / MySQL fallback)
      return {
        monthlyProjects: [],
        monthlyTasks: []
      };
    }
  }
}

module.exports = ReportsService;
