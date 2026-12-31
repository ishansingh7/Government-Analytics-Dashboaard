import React, { useState, useRef, useEffect, useContext } from 'react';
import api from '../utils/api';
import PasswordInput from '../components/PasswordInput';
import { AuthContext } from '../context/AuthContext';
import Performance from '../components/Performance';
import { autoTable } from 'jspdf-autotable';
import jsPDF from 'jspdf';
import { FileText, FileSpreadsheet, Building2, Plus, Pencil, Trash2, Download, Search, ChartNoAxesCombined, ShieldCheck, X, RefreshCw } from 'lucide-react';
import AdminOverview from '../components/AdminOverview';
import './GovAdminDashboard.css';

function BudgetDownload({ ministry, compact = false }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const { data } = await api.get('/ministries/' + ministry._id + '/budget.xlsx', { responseType: 'blob' });
      if (!data.size || !data.type.includes('spreadsheetml')) throw new Error('Invalid Excel response');
      const name = ministry.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').slice(0, 80);
      const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
      const link = document.createElement('a');
      link.href = URL.createObjectURL(data);
      link.download = 'Budget-' + name + '-' + day + '.xlsx';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return <div>
    <button type="button" title="Download budget utilization in Excel"
      aria-label={'Download Excel budget for ' + ministry.name} disabled={busy}
      className="ga-budget-download inline-flex items-center gap-2 rounded-md bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
      onClick={download}>
      {busy ? <RefreshCw size={16} className="animate-spin"/> : <FileSpreadsheet size={16}/>}
      {compact ? 'Excel' : 'Budget Excel'}
    </button>
    {failed && <div role="alert" className="mt-1 text-xs text-red-700">Failed. Retry.</div>}
  </div>;
}

const GovAdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [analytics, setAnalytics] = useState(null);
  const [ministries, setMinistries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMinistry, setSelectedMinistry] = useState(null);
  const [ministryComplaints, setMinistryComplaints] = useState([]);
  const [ministryModalOpen, setMinistryModalOpen] = useState(false);
  
  // New Ministry Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMinistry, setNewMinistry] = useState({
    name: '',
    description: '',
    totalBudget: 0,
    adminEmail: '', // To link a registered ministry admin
    adminName: '',
    adminPassword: ''
  });
  const [formError, setFormError] = useState('');
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('default');

  const [editingMinistryId, setEditingMinistryId] = useState(null);
  const [editMinistry, setEditMinistry] = useState({
    name: '',
    description: '',
    totalBudget: 0
  });
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [performanceView, setPerformanceView] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  const fetchData = async () => {
    setRefreshing(true);
    try {
      const [analyticsRes, ministriesRes] = await Promise.all([
        api.get('/analytics'),
        api.get('/ministries')
      ]);
      setFailed(false); setAnalytics(analyticsRes.data);
      setMinistries(ministriesRes.data);
    } catch (error) {
      setFailed(true); console.error('Error fetching admin data', error);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    window.addEventListener('focus', fetchData);
    return () => window.removeEventListener('focus', fetchData);
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setQuery('');
    setActionError('');
    setActionSuccess('');
    
    try {
      // Create ministry payload
      const payload = {
        name: newMinistry.name,
        description: newMinistry.description,
        totalBudget: Number(newMinistry.totalBudget),
        adminEmail: newMinistry.adminEmail || undefined,
        adminName: newMinistry.adminName || undefined,
        adminPassword: newMinistry.adminPassword || undefined
      };

      await api.post('/ministries', payload);
      
      setActionSuccess('Ministry added successfully!');
      setNewMinistry({ name: '', description: '', totalBudget: 0, adminEmail: '', adminName: '', adminPassword: '' });
      setShowAddForm(false); setPerformanceView(false);
      fetchData(); // Refresh lists
    } catch (error) {
      console.error('Add ministry error', error);
      setFormError(error.response?.data?.message || error.message || 'Failed to add ministry');
    }
  };

  const handleStartEdit = (ministry) => {
    setActionError('');
    setActionSuccess('');
    setEditingMinistryId(ministry._id);
    setEditMinistry({
      name: ministry.name,
      description: ministry.description || '',
      totalBudget: ministry.totalBudget || 0
    });
  };

  const handleCancelEdit = () => {
    setEditingMinistryId(null);
    setEditMinistry({ name: '', description: '', totalBudget: 0 });
  };

  const handleEditSubmit = async (ministryId) => {
    setActionError('');
    setActionSuccess('');

    try {
      await api.put(`/ministries/${ministryId}`, {
        name: editMinistry.name,
        description: editMinistry.description,
        totalBudget: Number(editMinistry.totalBudget)
      });

      setActionSuccess('Ministry updated successfully!');
      setEditingMinistryId(null);
      fetchData();
    } catch (error) {
      setActionError(error.response?.data?.message || 'Failed to update ministry');
    }
  };

  const handleDeleteMinistry = async (ministryId) => {
    const confirmed = window.confirm('Are you sure you want to delete this ministry? This action cannot be undone.');
    if (!confirmed) return;

    setActionError('');
    setActionSuccess('');

    try {
      await api.delete(`/ministries/${ministryId}`);
      setActionSuccess('Ministry deleted successfully.');
      if (editingMinistryId === ministryId) {
        handleCancelEdit();
      }
      fetchData();
    } catch (error) {
      setActionError(error.response?.data?.message || 'Failed to delete ministry');
    }
  };

  const recordRequest = useRef(null);
  const [recordStatus, setRecordStatus] = useState('');
  const openMinistryRecords = async (ministry) => {
    recordRequest.current?.abort();
    const controller = new AbortController();
    recordRequest.current = controller;
    setMinistryComplaints([]);
    setRecordStatus('Loading records...');
    setSelectedMinistry(ministry);
    setMinistryModalOpen(true);

    try {
      const res = await api.get(`/complaints?ministryId=${ministry._id}`, { signal: controller.signal });
      setRecordStatus('');
      setMinistryComplaints(res.data);
    } catch (error) {
      if (controller.signal.aborted) return;
      setRecordStatus(error.response?.data?.message || 'Unable to load records.');
      setMinistryComplaints([]);
    }
  };

  const exportMinistryToPDF = (ministry, complaints) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text(`${ministry.name} - Complaint Records`, 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    const tableColumn = ["Title", "Citizen", "Status", "Priority", "Budget", "Completed", "Spent", "Date"];
    const tableRows = [];

    complaints.forEach(c => {
      tableRows.push([
        c.title,
        c.userId?.name || 'Unknown',
        c.status,
        c.priority || 'Medium',
        `INR ${(c.projectBudget || 0).toLocaleString()}`,
        `${c.completionPercentage ?? 0}%`,
        `INR ${(c.spentAmount || 0).toLocaleString()}`,
        new Date(c.createdAt).toLocaleDateString()
      ]);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [29, 78, 216] }
    });

    doc.save(`${ministry.name.replace(/\s+/g, '_')}_complaints_${new Date().toISOString().slice(0,10)}.pdf`);
  };

  if (loading) return <div className="text-center py-20">Loading Super Admin Dashboard...</div>;
  if (!analytics) return <div className="panel p-8 text-center" role="alert">Unable to load the dashboard.
    <button className="control mx-auto mt-4" disabled={refreshing} onClick={fetchData}>Retry</button></div>;
  const filteredMinistries = ministries.filter(m =>
    [m.name, m.adminId?.name, m.adminId?.email].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  if (order === 'name') filteredMinistries.sort((a, b) => a.name.localeCompare(b.name));
  if (order === 'budget') filteredMinistries.sort((a, b) => (b.totalBudget || 0) - (a.totalBudget || 0));
  if (order === 'unassigned') filteredMinistries.sort((a, b) => Number(!!a.adminId) - Number(!!b.adminId));

  function changeView(event, next) {
    const switcher = event.currentTarget.closest('.ga-switcher');
    const pinned = switcher.getBoundingClientRect().top <= 1;
    setPerformanceView(next);
    if (pinned) requestAnimationFrame(() => switcher.parentElement.scrollIntoView({ block: 'start' }));
  }
  const superAdmin = user?.role === 'super_admin';
  return (
    <div className="gov-admin">
      <header className="ga-heading">
        <div>
          <div className="ga-eyebrow"><ShieldCheck size={16}/>{user?.role === 'super_admin' ? 'Super admin' : 'Government admin'}</div>
          <h1>Government administration</h1>
          <p>System-wide overview and ministry management.</p>
        </div>
        <div className="ga-actions">
          <button className="control" onClick={fetchData} disabled={refreshing} aria-label="Refresh dashboard" title="Refresh dashboard">
            <RefreshCw size={17} className={refreshing ? 'animate-spin' : ''}/>
          </button>
          <button className="action" aria-expanded={showAddForm} onClick={() => {setShowAddForm(!showAddForm); setFormError('');}}>
            {showAddForm ? <><X size={18}/>Close form</> : <><Plus size={19}/>Add ministry</>}
          </button>
        </div>
      </header>
      {failed && <p role="alert" className="text-red-700">Refresh failed. Showing the last available data.</p>}
      {actionError && <p role="alert" className="bg-red-50 text-red-700 p-3 rounded">{actionError}</p>}
      {actionSuccess && <p role="status" className="bg-green-50 text-green-700 p-3 rounded">{actionSuccess}</p>}
      {showAddForm && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Register New Ministry</h2>
          
          {formError && <div className="bg-red-50 text-red-700 p-3 rounded mb-4">{formError}</div>}
          
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Ministry Name</label>
                <input 
                  type="text" required 
                  value={newMinistry.name} onChange={e => setNewMinistry({...newMinistry, name: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Total Budget (₹)</label>
                <input 
                  type="number" required min="0"
                  value={newMinistry.totalBudget} onChange={e => setNewMinistry({...newMinistry, totalBudget: e.target.value})}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ministry Admin Email </label>
              <input 
                type="email" placeholder="email of registered ministry admin"
                value={newMinistry.adminEmail} onChange={e => setNewMinistry({...newMinistry, adminEmail: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
              />
              <p className="text-xs text-gray-500 mt-1">Providing this will auto-assign the ministry to the registered admin user.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">New Admin Name </label>
                <input
                  type="text"
                  value={newMinistry.adminName}
                  onChange={(e) => setNewMinistry({ ...newMinistry, adminName: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label htmlFor="adminPassword" className="block text-sm font-medium text-gray-700">New Admin Password</label>
                <PasswordInput
                  id="adminPassword"
                  autoComplete="new-password"
                  value={newMinistry.adminPassword}
                  onChange={(e) => setNewMinistry({ ...newMinistry, adminPassword: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                  placeholder="Create password"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea 
                rows={3} required
                value={newMinistry.description} onChange={e => setNewMinistry({...newMinistry, description: e.target.value})}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
              ></textarea>
            </div>
            <div className="flex justify-end">
              <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md hover:bg-blue-700 transition">
                Create Ministry
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminOverview analytics={analytics} ministries={ministries} workspaceFirst={superAdmin}>
      <div className="ga-workspace">
        <div className="ga-switcher">
          <div className="ga-tabs" role="group" aria-label="Ministry workspace">
            <button aria-pressed={!performanceView} onClick={event => changeView(event, false)}>
              <Building2 size={20}/>Ministries <span>{ministries.length}</span>
            </button>
            <button aria-pressed={performanceView} onClick={event => changeView(event, true)}>
              <ChartNoAxesCombined size={20}/>Performance
            </button>
          </div>
        </div>
      {performanceView ? <Performance rows={analytics.performance}/> :
        <section className="panel ga-directory" aria-label="Manage ministries">
          <header className="ga-toolbar">
            <h2>Ministry directory</h2>
            <label className="ga-search"><Search size={17}/>
              <input type="search" aria-label="Search ministries and administrators" placeholder="Search ministries or admins" value={query} onChange={e => setQuery(e.target.value)}/>
            </label>
            <select className="control" aria-label="Sort ministries" value={order} onChange={e => setOrder(e.target.value)}>
              <option value="default">Default order</option>
              <option value="name">Name A–Z</option>
              <option value="budget">Highest budget</option>
              <option value="unassigned">Unassigned first</option>
            </select>
          </header>
          <div className="ga-row ga-columns" aria-hidden="true">
            <span>Ministry</span><span>Administrator</span><span>Allocated budget</span><span>Actions</span>
          </div>
          {query && !filteredMinistries.length && <p className="p-6 text-center">No matching ministries.</p>}
                {filteredMinistries.map(ministry => {
                    const isEditing = editingMinistryId === ministry._id;
                    return (
                        <div key={ministry._id} className="ga-entry">
                            {isEditing ? (
                                <div className="space-y-3 p-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500">Name</label>
                                            <input
                                                value={editMinistry.name}
                                                onChange={e => setEditMinistry({ ...editMinistry, name: e.target.value })}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-500">Budget</label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={editMinistry.totalBudget}
                                                onChange={e => setEditMinistry({ ...editMinistry, totalBudget: e.target.value })}
                                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-500">Description</label>
                                        <textarea
                                            rows={2}
                                            value={editMinistry.description}
                                            onChange={e => setEditMinistry({ ...editMinistry, description: e.target.value })}
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={handleCancelEdit}
                                            className="px-3 py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleEditSubmit(ministry._id)}
                                            className="px-3 py-2 rounded-md bg-primary text-white hover:bg-blue-700"
                                        >
                                            Save
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="ga-row">
                                  <div className="ga-name">
                                    <span><Building2 size={19}/></span>
                                    <div><h3>{ministry.name}</h3><p title={ministry.description}>{ministry.description}</p></div>
                                  </div>
                                  <div className="ga-owner">
                                    {ministry.adminId ? <><strong>{ministry.adminId.name}</strong><p title={ministry.adminId.email}>{ministry.adminId.email}</p></> : <span>Unassigned</span>}
                                  </div>
                                  <div className="ga-money"><small>Allocated budget</small>₹{(ministry.totalBudget || 0).toLocaleString('en-IN')}</div>
                                  <div className="ga-actions">
                                            <button
                                                type="button"
                                                onClick={() => openMinistryRecords(ministry)}
                                                className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
                                                title="View ministry records"
                                                aria-label={`View records for ${ministry.name}`}
                                            >
                                                <FileText className="h-4 w-4" /> Records
                                            </button>
                                            {superAdmin && <BudgetDownload ministry={ministry} compact/>}
                                            <button
                                                type="button"
                                                onClick={() => handleStartEdit(ministry)}
                                                className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
                                                title="Edit ministry"
                                                aria-label={`Edit ${ministry.name}`}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteMinistry(ministry._id)}
                                                className="p-2 rounded-md text-red-500 hover:bg-red-50"
                                                title="Delete ministry"
                                                aria-label={`Delete ${ministry.name}`}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                            )}
                        </div>
                    );
                })}
          {!ministries.length && !query && <p className="p-8 text-center text-slate-500">Add your first ministry to begin managing records.</p>}
        </section>}
      </div>
      </AdminOverview>
      {ministryModalOpen && selectedMinistry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl w-full max-w-3xl shadow-xl overflow-hidden">
            <div className="flex items-start justify-between p-4 border-b">
              <div>
                <h2 className="text-lg font-bold text-gray-900">{selectedMinistry.name} Records</h2>
                <p className="text-sm text-gray-500">{selectedMinistry.description}</p>
              </div>
              <button
                onClick={() => setMinistryModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                Close
              </button>
            </div>
            <div className="p-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                <div className="space-y-1">
                  <div className="text-sm text-gray-600">{recordStatus || 'Complaints: ' + ministryComplaints.length}</div>
                  <div className="text-sm text-gray-600">Budget: ₹{(selectedMinistry.totalBudget || 0).toLocaleString()}</div>
                  <div className="text-sm text-gray-600">Spent: ₹{(selectedMinistry.spentBudget || 0).toLocaleString()}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                {superAdmin && <BudgetDownload ministry={selectedMinistry}/>}
                <button
                  disabled={!!recordStatus} onClick={() => exportMinistryToPDF(selectedMinistry, ministryComplaints)}
                  className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-700 transition text-sm"
                >
                  <Download className="h-4 w-4" /> Export PDF
                </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 font-medium text-gray-600">Title</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Citizen</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Status</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Priority</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Budget</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Completed</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Spent</th>
                      <th className="px-3 py-2 font-medium text-gray-600">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ministryComplaints.map((complaint) => (
                      <tr key={complaint._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="px-3 py-2">{complaint.title}</td>
                        <td className="px-3 py-2">{complaint.userId?.name || 'Unknown'}</td>
                        <td className="px-3 py-2">{complaint.status}</td>
                        <td className="px-3 py-2">{complaint.priority || 'Medium'}</td>
                        <td className="px-3 py-2">₹{(complaint.projectBudget || 0).toLocaleString()}</td>
                        <td className="px-3 py-2">{complaint.completionPercentage ?? 0}%</td>
                        <td className="px-3 py-2">₹{(complaint.spentAmount || 0).toLocaleString()}</td>
                        <td className="px-3 py-2">{new Date(complaint.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default GovAdminDashboard;
