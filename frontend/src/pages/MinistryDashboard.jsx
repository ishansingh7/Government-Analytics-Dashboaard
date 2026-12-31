import ProjectProgress from '../components/ProjectProgress';
import React, { useState, useCallback, useEffect, useContext } from 'react';
import ComplaintDesk from '../components/ComplaintDesk';
import MinistryReview from '../components/MinistryReview';
import api from '../utils/api';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { Inbox, BriefcaseBusiness, Plus, Pencil, Trash2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const MinistryDashboard = () => {
  const { user } = useContext(AuthContext);
  const [complaints, setComplaints] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [planning, setPlanning] = useState(false);
  const [ministryData, setMinistryData] = useState(null);
  const [updateSpent, setUpdateSpent] = useState(0);

  // Project planning state
  const [projects, setProjects] = useState([]);
  const [projectError, setProjectError] = useState('');
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    workingArea: '',
    projectBudget: 0,
    spentAmount: 0,
    completionPercentage: 0,
    pendingWork: '',
    status: 'Planned'
  });
  const [showProjectForm, setShowProjectForm] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      // Fetch complaints first; this is the primary dashboard content
      const compRes = await api.get('/complaints');
      setComplaints(compRes.data);
      setLoadError(false);

      // Fetch projects (optional / additional info)
      try {
        const projRes = await api.get('/projects');
        setProjects(projRes.data);
        setProjectError('');
      } catch (error) {
        console.error('Error fetching projects', error);
        setProjects([]);
        if (error?.response?.status === 401) {
          setProjectError('Not authorized. Please log in as a ministry admin to view projects.');
        } else {
          setProjectError('Failed to load projects.');
        }
      }

      // Fetch ministry data (for budget & overview)
      try {
        const minRes = await api.get('/ministries');
        const myMinistry = minRes.data.find(m => m.adminId?._id === user._id || m.adminId === user._id);
        if (myMinistry) {
          setMinistryData(myMinistry);
          setUpdateSpent(myMinistry.spentBudget);
        }
      } catch (error) {
        console.error('Error fetching ministry data', error);
      }
    } catch (error) {
      setLoadError(true);
      console.error('Error fetching complaints', error);
    } finally {
      setLoading(false);
    }
  }, [user._id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetProjectForm = () => {
    setProjectForm({
      title: '',
      description: '',
      workingArea: '',
      projectBudget: 0,
      spentAmount: 0,
      completionPercentage: 0,
      pendingWork: '',
      status: 'Planned'
    });
    setSelectedProject(null);
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();
    try {
      if (selectedProject) {
        await api.put(`/projects/${selectedProject._id}`, projectForm);
      } else {
        await api.post('/projects', projectForm);
      }
      resetProjectForm();
      setShowProjectForm(false);
      fetchData();
    } catch (error) {
      console.error('Failed to save project', error);
      alert('Failed to save project');
    }
  };

  const handleEditProject = (project) => {
    setSelectedProject(project);
    setProjectForm({
      title: project.title,
      description: project.description || '',
      workingArea: project.workingArea || '',
      projectBudget: project.projectBudget || 0,
      spentAmount: project.spentAmount || 0,
      completionPercentage: project.completionPercentage || 0,
      pendingWork: project.pendingWork || '',
      status: project.status || 'Planned'
    });
    setShowProjectForm(true);
  };

  const handleDeleteProject = async (projectId) => {
    const confirmed = window.confirm('Delete this project?');
    if (!confirmed) return;

    try {
      await api.delete(`/projects/${projectId}`);
      fetchData();
    } catch (error) {
      console.error('Failed to delete project', error);
      alert('Failed to delete project');
    }
  };

  const handleBudgetUpdate = async (e) => {
    e.preventDefault();
    if (!ministryData) return;
    
    try {
        await api.put(`/ministries/${ministryData._id}/budget`, {
            spentBudget: Number(updateSpent)
        });
        alert('Budget updated successfully!');
        fetchData();
    } catch (error) {
        console.error('Failed to update budget', error);
        alert('Failed to update budget');
    }
  };

  const exportToCSV = (filtered) => {
    const headers = ['Reference', 'Title', 'Budget (INR)', 'Spent (INR)', 'Completed %', 'Citizen', 'Status', 'Priority', 'Filed', 'Remarks'];
    const rows = filtered.map(c => [c._id, c.title, c.projectBudget || 0, c.spentAmount || 0,
      c.completionPercentage ?? 0, c.userId?.name, c.status, c.priority, format(new Date(c.createdAt), 'yyyy-MM-dd'), c.resolutionRemarks]);
    const quote = value => {
      const text = String(value ?? '').replaceAll('"', '""');
      return '"' + (/^\s*[=+@-]/.test(text) ? "'" : '') + text + '"';
    };
    const csv = [headers, ...rows].map(row => row.map(quote).join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv' }));
    link.download = 'complaints-' + format(new Date(), 'yyyy-MM-dd') + '.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  const exportToPDF = (filtered) => {
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Ministry Complaints Report', 14, 22);
    doc.setFontSize(11);
    doc.text(`Generated: ${format(new Date(), 'MMM dd, yyyy')}`, 14, 30);
    
    const tableColumn = ["Title", "Budget", "Spent", "Completed", "Citizen", "Status", "Priority", "Date", "Remarks"];
    const tableRows = [];

    filtered.forEach(complaint => {
      const rowData = [
        complaint.title,
        `INR ${(complaint.projectBudget || 0).toLocaleString()}`,
        `INR ${(complaint.spentAmount || 0).toLocaleString()}`,
        `${complaint.completionPercentage ?? 0}%`,
        complaint.userId?.name || 'Unknown',
        complaint.status,
        complaint.priority || 'Medium',
        format(new Date(complaint.createdAt), 'MMM dd, yyyy'),
        complaint.resolutionRemarks || '-'
      ];
      tableRows.push(rowData);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 9 },
      headStyles: { fillColor: [29, 78, 216] } // primary blue
    });
    
    doc.save(`ministry_complaints_${format(new Date(), 'yyyy-MM-dd')}.pdf`);
  };

  if (loading) return <div className="text-center py-10">Loading dashboard...</div>;

  return (
    <div className="ministry-workspace">
      <div className="workspace-top">
        <div>
          <p>{ministryData?.name || 'Ministry administration'}</p>
          <h1>{planning ? 'Projects and budget' : 'Complaint management'}</h1>
        </div>
        <div className="workspace-tabs">
          <button aria-pressed={!planning} onClick={() => setPlanning(false)}><Inbox size={17}/>Complaints</button>
          <button aria-pressed={planning} onClick={() => setPlanning(true)}><BriefcaseBusiness size={17}/>Projects &amp; budget</button>
        </div>
      </div>
      {ministryData && <MinistryReview ministryId={ministryData._id} projects={projects}
        key={[ministryData._id, ministryData.spentBudget, ...projects.map(p => p.updatedAt), ...complaints.map(c => c.updatedAt)].join('|')}/>}
      <div hidden={planning}>
        <ComplaintDesk complaints={complaints} failed={loadError} refresh={fetchData}
          onSaved={updated => setComplaints(old => old.map(c => c._id === updated._id ? updated : c))}
          exportCSV={exportToCSV} exportPDF={exportToPDF}/>
      </div>
      <div hidden={!planning}>
      {/* Ministry Metrics & Budget Panel */}
      {ministryData && (
        <div className="bg-white rounded-lg shadow p-6 mt-8 border-t-4 border-primary">
            <h2 className="text-lg font-bold text-gray-900 mb-6">Ministry budget</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div>
                     <div className="flex justify-between items-end mb-2">
                        <div>
                            <p className="text-sm text-gray-500 font-medium">Spent</p>
                            <p className="text-xl font-bold text-gray-900">₹{(ministryData.spentBudget || 0).toLocaleString()}</p>
                        </div>
                        <div className="text-center px-4 border-l border-r border-gray-200">
                             <p className="text-sm text-gray-500 font-medium whitespace-nowrap">Avg. resolution time</p>
                             <p className="text-xl font-bold text-indigo-600">
                                {(() => {
                                   const resolved = complaints.filter(c => c.status === 'Resolved' && c.resolvedAt);
                                   if (resolved.length === 0) return '-';
                                   const totalMs = resolved.reduce((acc, curr) => acc + (new Date(curr.resolvedAt) - new Date(curr.createdAt)), 0);
                                   const avgHours = totalMs / resolved.length / (1000 * 60 * 60);
                                   return `${avgHours.toFixed(1)} hrs`;
                                })()}
                             </p>
                        </div>
                        <div className="text-right">
                             <p className="text-sm text-gray-500 font-medium">Total Allocated</p>
                             <p className="text-xl font-bold text-gray-900">₹{(ministryData.totalBudget || 0).toLocaleString()}</p>
                        </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3 mt-4 overflow-hidden mb-2">
                        <div 
                        className={`h-3 rounded-full transition-all duration-1000 ${((ministryData.spentBudget / (ministryData.totalBudget || 1)) * 100) > 90 ? 'bg-red-500' : 'bg-primary'}`} 
                        style={{ width: `${Math.min(100, (ministryData.spentBudget / (ministryData.totalBudget || 1)) * 100)}%` }}
                        ></div>
                    </div>
                    <p className="text-xs text-right text-gray-500">
                        {Math.round((ministryData.spentBudget / (ministryData.totalBudget || 1)) * 100)}% Utilized
                    </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <form onSubmit={handleBudgetUpdate} className="flex flex-col sm:flex-row gap-4 items-end">
                        <div className="w-full">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Update Spent Amount (₹)</label>
                            <input 
                                type="number" 
                                min="0"
                                max={ministryData.totalBudget}
                                value={updateSpent}
                                onChange={(e) => setUpdateSpent(e.target.value)}
                                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary"
                            />
                        </div>
                        <button type="submit" className="bg-primary hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium shrink-0 shadow-sm transition">
                             Update Budget
                        </button>
                    </form>
                </div>
            </div>

        </div>
      )}

      {/* Project Planning */}
      <div className="bg-white rounded-lg shadow p-6 mt-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900">Project Planning</h2>
          <button
            type="button"
            onClick={() => {
              resetProjectForm();
              setShowProjectForm(prev => !prev);
            }}
            className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-700 transition text-sm"
          >
            <Plus className="h-4 w-4" />
            {showProjectForm ? 'Close' : 'Add Project'}
          </button>
        </div>

        {showProjectForm && (
          <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6">
            <h3 className="text-md font-semibold text-gray-900 mb-4">
              {selectedProject ? 'Edit Project' : 'New Project'}
            </h3>
            <form onSubmit={handleProjectSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Project Name</label>
                  <input
                    type="text"
                    required
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Working Area</label>
                  <input
                    type="text"
                    value={projectForm.workingArea}
                    onChange={(e) => setProjectForm({ ...projectForm, workingArea: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  rows={3}
                  value={projectForm.description}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Total Budget (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={projectForm.projectBudget}
                    onChange={(e) => setProjectForm({ ...projectForm, projectBudget: Number(e.target.value) })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Spent (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={projectForm.spentAmount}
                    onChange={(e) => setProjectForm({ ...projectForm, spentAmount: Number(e.target.value) })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <select
                    value={projectForm.status}
                    onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value,
                      completionPercentage: e.target.value === 'Completed' ? 100 : Math.min(99, projectForm.completionPercentage) })}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md"
                  >
                    <option value="Planned">Planned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Completion (%)</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={projectForm.completionPercentage}
                    onChange={(e) => setProjectForm({ ...projectForm, completionPercentage: Number(e.target.value),
                      status: Number(e.target.value) === 100 ? 'Completed' : projectForm.status === 'Completed' ? 'In Progress' : projectForm.status })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pending Work</label>
                  <textarea
                    rows={2}
                    value={projectForm.pendingWork}
                    onChange={(e) => setProjectForm({ ...projectForm, pendingWork: e.target.value })}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-primary focus:border-primary sm:text-sm"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="bg-primary text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
                >
                  {selectedProject ? 'Update Project' : 'Create Project'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    resetProjectForm();
                    setShowProjectForm(false);
                  }}
                  className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Working Area</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Spent</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Progress vs. plan</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Updated</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {projectError && <tr><td colSpan={8} className="p-4 text-red-700" role="alert">{projectError}</td></tr>}
              {projects.map((project) => (
                <tr key={project._id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{project.title}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{project.workingArea || '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">₹{(project.projectBudget || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">₹{(project.spentAmount || 0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{project.status}</td>
                  <td className="px-4 py-3"><ProjectProgress project={project}/></td>
                  <td className="px-4 py-3 text-sm text-gray-500">{format(new Date(project.updatedAt), 'MMM dd')}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditProject(project)}
                        className="p-1 rounded-md text-gray-600 hover:bg-gray-100"
                        title="Edit project"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project._id)}
                        className="p-1 rounded-md text-red-500 hover:bg-red-50"
                        title="Delete project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      </div>
    </div>
  );
};

export default MinistryDashboard;
