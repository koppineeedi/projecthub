// seed.js: Database seeder for default roles, admin, manager, developers, projects, and tasks
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: __dirname + '/../.env' });

async function seed() {
  console.log('🌱 Starting database seeding...');
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'projecthub',
    port: parseInt(process.env.DB_PORT || '3306'),
    multipleStatements: true
  });

  try {
    // 1. Roles
    await conn.query(`
      INSERT IGNORE INTO roles (id, role_name) VALUES 
      (1, 'Admin'), 
      (2, 'Manager'), 
      (3, 'Developer');
    `);
    console.log('✓ Roles seeded.');

    // 2. Default Users
    const salt = await bcrypt.genSalt(10);
    const adminPass = await bcrypt.hash('AdminPassword123', salt);
    const mgrPass = await bcrypt.hash('ManagerPassword123', salt);
    const devPass = await bcrypt.hash('DevPassword123', salt);

    // Insert Admin
    await conn.query(`
      INSERT IGNORE INTO users (id, full_name, email, password, role_id) 
      VALUES (1, 'System Administrator', 'admin@projecthub.com', ?, 1);
    `, [adminPass]);

    // Insert Manager
    await conn.query(`
      INSERT IGNORE INTO users (id, full_name, email, password, role_id) 
      VALUES (2, 'Project Manager Sarah', 'manager@projecthub.com', ?, 2);
    `, [mgrPass]);

    // Insert Developers
    await conn.query(`
      INSERT IGNORE INTO users (id, full_name, email, password, role_id) 
      VALUES (3, 'Alice Developer', 'alice@projecthub.com', ?, 3);
    `, [devPass]);

    await conn.query(`
      INSERT IGNORE INTO users (id, full_name, email, password, role_id) 
      VALUES (4, 'Bob Engineer', 'bob@projecthub.com', ?, 3);
    `, [devPass]);

    console.log('✓ Users seeded.');

    // 3. Sample Projects
    await conn.query(`
      INSERT IGNORE INTO projects (id, title, description, status, start_date, end_date, created_by)
      VALUES 
      (1, 'ProjectHub Core Platform', 'Enterprise project management web application monorepo.', 'Active', '2026-08-01', '2026-12-31', 1),
      (2, 'Mobile Client Companion App', 'Cross-platform mobile app for field managers.', 'Planning', '2026-09-01', '2027-02-28', 2);
    `);
    console.log('✓ Projects seeded.');

    // 4. Project Members
    await conn.query(`
      INSERT IGNORE INTO project_members (project_id, user_id) VALUES
      (1, 1), (1, 2), (1, 3), (1, 4),
      (2, 2), (2, 3);
    `);
    console.log('✓ Project members assigned.');

    // 5. Tasks
    await conn.query(`
      INSERT IGNORE INTO tasks (id, project_id, title, description, priority, status, assigned_to, due_date, created_by)
      VALUES
      (1, 1, 'Setup JWT Authentication Backend', 'Implement JWT login, register, and middleware.', 'High', 'Done', 3, '2026-08-10', 1),
      (2, 1, 'Implement Task Management Kanban', 'Create drag & drop kanban board for task status updates.', 'Critical', 'In Progress', 3, '2026-08-20', 2),
      (3, 1, 'Generate Analytics PDF/CSV Reports', 'Export task distribution and completion reports.', 'Medium', 'Todo', 4, '2026-08-30', 2),
      (4, 2, 'Design Mobile Wireframes in Figma', 'Create UI mockups for mobile app views.', 'High', 'Todo', 3, '2026-09-15', 2);
    `);
    console.log('✓ Tasks seeded.');

    // 6. Comments
    await conn.query(`
      INSERT IGNORE INTO comments (id, task_id, user_id, comment)
      VALUES
      (1, 1, 3, 'Authentication module completed with unit test coverage.'),
      (2, 2, 2, 'Please ensure optimistic updates are handled in UI.');
    `);
    console.log('✓ Comments seeded.');

    // 7. Activity Logs
    await conn.query(`
      INSERT IGNORE INTO activity_logs (id, user_id, action, module, reference_id)
      VALUES
      (1, 1, 'Database Initialized & Seeded', 'System', 1),
      (2, 1, 'Created Project: ProjectHub Core Platform', 'Project', 1);
    `);
    console.log('✓ Activity logs seeded.');

    console.log('🎉 Database seeding completed successfully!');
  } catch (err) {
    console.error('❌ Seeding error:', err);
  } finally {
    await conn.end();
  }
}

seed();
