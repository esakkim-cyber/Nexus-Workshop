const User = require('../models/User');
const { ROLES } = require('../models/User');
const Task = require('../models/Task');
const { TASK_STATUS, TASK_PRIORITY } = require('../models/Task');

// Local-development demo accounts (development only — see README).
const DEFAULT_ADMIN = {
  fullName: 'Ava Sterling',
  email: 'admin@nexusworkspace.ai',
  password: 'Admin@12345',
  role: ROLES.ADMIN,
};

const DEFAULT_MEMBERS = [
  {
    fullName: 'Noah Bennett',
    email: 'member@nexusworkspace.ai',
    password: 'Member@12345',
    role: ROLES.MEMBER,
  },
  { fullName: 'Mia Chen', email: 'mia@nexusworkspace.ai', password: 'Member@12345', role: ROLES.MEMBER },
  { fullName: 'Liam Patel', email: 'liam@nexusworkspace.ai', password: 'Member@12345', role: ROLES.MEMBER },
];

const daysFromNow = (offset, hour = 12) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const buildSampleTasks = (adminId, members) => {
  const [m1, m2, m3] = members;
  const rows = [
    { title: 'Finalize Q3 security audit report', status: 'In Progress', priority: 'Critical', assignedTo: m1._id, startDate: daysFromNow(-6), dueDate: daysFromNow(2) },
    { title: 'Migrate authentication service to managed secrets', status: 'To Do', priority: 'High', assignedTo: m2._id, startDate: daysFromNow(-1), dueDate: daysFromNow(6) },
    { title: 'Design new analytics dashboard widgets', status: 'In Progress', priority: 'Medium', assignedTo: m3._id, startDate: daysFromNow(-4), dueDate: daysFromNow(5) },
    { title: 'Patch dependency vulnerabilities in billing API', status: 'To Do', priority: 'Critical', assignedTo: m1._id, startDate: daysFromNow(-9), dueDate: daysFromNow(-2) },
    { title: 'Onboard new enterprise workspace tenant', status: 'To Do', priority: 'Low', assignedTo: m2._id, startDate: daysFromNow(1), dueDate: daysFromNow(12) },
    { title: 'Write integration tests for task module', status: 'Completed', priority: 'High', assignedTo: m3._id, startDate: daysFromNow(-14), dueDate: daysFromNow(-7), completedOffset: -6 },
    { title: 'Refactor sidebar navigation for accessibility', status: 'Completed', priority: 'Medium', assignedTo: m1._id, startDate: daysFromNow(-12), dueDate: daysFromNow(-5), completedOffset: -4 },
    { title: 'Review GDPR data retention policy', status: 'In Progress', priority: 'High', assignedTo: m2._id, startDate: daysFromNow(-3), dueDate: daysFromNow(-1) },
    { title: 'Prepare quarterly productivity summary', status: 'Completed', priority: 'Low', assignedTo: m3._id, startDate: daysFromNow(-10), dueDate: daysFromNow(-3), completedOffset: -2 },
    { title: 'Set up staging environment monitoring', status: 'To Do', priority: 'Medium', assignedTo: m1._id, startDate: daysFromNow(2), dueDate: daysFromNow(14) },
    { title: 'Document RBAC permission matrix', status: 'Completed', priority: 'Critical', assignedTo: m2._id, startDate: daysFromNow(-8), dueDate: daysFromNow(-1), completedOffset: -1 },
    { title: 'Plan AI-assisted task summarization spike', status: 'To Do', priority: 'Low', assignedTo: m3._id, startDate: daysFromNow(3), dueDate: daysFromNow(20) },
  ];

  return rows.map((row) => ({
    title: row.title,
    description: `Sample workspace task: ${row.title}.`,
    status: TASK_STATUS.includes(row.status) ? row.status : 'To Do',
    priority: TASK_PRIORITY.includes(row.priority) ? row.priority : 'Medium',
    assignedTo: row.assignedTo,
    createdBy: adminId,
    startDate: row.startDate || null,
    dueDate: row.dueDate || null,
    completedAt: row.status === 'Completed' ? daysFromNow(row.completedOffset ?? -2) : null,
    workspace: 'default',
  }));
};

/**
 * Idempotently ensures the default administrator/member accounts (and, on a
 * fresh database, sample tasks) exist. Safe to run on every boot.
 */
const ensureSeedData = async ({ withSampleTasks = true } = {}) => {
  const created = [];

  let admin = await User.findOne({ email: DEFAULT_ADMIN.email });
  if (!admin) {
    admin = await User.create(DEFAULT_ADMIN);
    created.push(`${admin.email} (Admin)`);
  }

  const members = [];
  for (const seed of DEFAULT_MEMBERS) {
    // eslint-disable-next-line no-await-in-loop
    let member = await User.findOne({ email: seed.email });
    if (!member) {
      // eslint-disable-next-line no-await-in-loop
      member = await User.create(seed);
      created.push(`${member.email} (Member)`);
    }
    members.push(member);
  }

  let tasksCreated = 0;
  if (withSampleTasks) {
    const taskCount = await Task.countDocuments();
    if (taskCount === 0) {
      const docs = buildSampleTasks(admin._id, members);
      await Task.insertMany(docs);
      tasksCreated = docs.length;
    }
  }

  if (created.length || tasksCreated) {
    console.log(`[seed] Accounts ready: ${created.length}. Sample tasks created: ${tasksCreated}.`);
  }

  return { seeded: created.length > 0 || tasksCreated > 0, accountsCreated: created.length };
};

module.exports = { ensureSeedData, DEFAULT_ADMIN, DEFAULT_MEMBERS };
