export const portals = [
  { role: 'citizen', title: 'Citizen', description: 'File and track complaints' },
  { role: 'ministry_admin', title: 'Ministry admin', description: 'Manage cases, projects and budgets' },
  { role: 'super_admin', title: 'Super admin', description: 'Oversee all ministries' },
];

export const portalFor = role => portals.find(p => p.role === (role === 'gov_admin' ? 'super_admin' : role));
