import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import PhotoButton from '../components/PhotoButton';
import { PriorityPreview } from '../components/ComplaintPriority';
import { Send, AlertCircle, LocateFixed, MapPin, LoaderCircle } from 'lucide-react';

const SubmitComplaint = () => {
  const [ministries, setMinistries] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    ministryId: '',
    projectType: 'General',
    location: '',
    attachments: [],
  });
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(true);
  const [locationHint, setLocationHint] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!locating) return;
    let active = true;
    const finish = (message, location) => {
      if (!active) return;
      active = false;
      if (location) setFormData(previous => ({ ...previous, location }));
      setLocationHint(message);
      setLocating(false);
    };
    const unavailable = 'Location unavailable. Enter a place manually or try again.';
    // The browser's own timeout may exclude time waiting for permission.
    const deadline = setTimeout(() => finish(unavailable), 15000);
    const start = setTimeout(() => {
      if (!navigator.geolocation) {
        finish('This browser cannot detect your location. Enter a place manually.');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          const point = [coords.latitude, coords.longitude].map(n => n.toFixed(5)).join(', ');
          finish(`Estimated accuracy: ${Math.ceil(coords.accuracy)} m. Edit or clear this location before submitting if needed.`, point);
        },
        error => finish(error.code === 1
          ? 'Location access is blocked. Enter a place manually or allow location in your browser settings.'
          : unavailable),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
      );
    }, 0);
    return () => {
      active = false;
      clearTimeout(start);
      clearTimeout(deadline);
    };
  }, [locating]);

  useEffect(() => {
    const fetchMinistries = async () => {
      try {
        const { data } = await api.get('/ministries');
        setMinistries(data);
        if (!data.length) setError('No ministries are accepting complaints yet. A government administrator must add a ministry first.');
      } catch (err) {
        console.error('Failed to load ministries', err);
        setError('Failed to load ministries. Please try again later.');
      }
    };
    fetchMinistries();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'location') {
      setLocating(false);
      setLocationHint('');
    }
    setFormData(previous => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (locating) return;
    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/complaints', {
        title: formData.title,
        description: formData.description,
        ministryId: formData.ministryId,
        location: formData.location,
        projectType: formData.projectType,
        attachments: formData.attachments,
      });
      navigate('/dashboard', { state: { submitted: data._id }, replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-primary/5 px-6 py-8 border-b border-primary/10">
          <div className="flex items-center justify-center mb-4">
             <div className="bg-primary/20 p-3 rounded-full">
               <Send className="h-8 w-8 text-primary" />
             </div>
          </div>
          <h2 className="text-3xl font-extrabold text-center text-gray-900">File a New Complaint</h2>
          <p className="mt-2 text-center text-gray-600">
            Your complaint will be securely routed to the assigned ministry.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
          <p className="text-sm text-slate-600">
            Priority is checked automatically as you type. Your draft title and description may be sent to Google Gemini before submission. Leave out personal details.
          </p>
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 rounded bg-red-50 flex items-start">
               <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
               <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Complaint Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title" name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
              placeholder="Brief summary of your issue"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Detailed Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description" name="description"
              required
              rows={5}
              value={formData.description}
              onChange={handleChange}
              className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm transition"
              placeholder="Please provide as much detail as possible to help us resolve the issue quickly..."
            />
          </div>

          <PriorityPreview title={formData.title} description={formData.description} submitting={loading}
            ministryId={formData.ministryId}
            onChoose={ministryId => setFormData(previous => ({ ...previous, ministryId }))}/>

          <div>
            <label htmlFor="ministryId" className="block text-sm font-medium text-gray-700 mb-1">
              Select Ministry <span className="text-red-500">*</span>
            </label>
            <select
              id="ministryId" name="ministryId"
              required
              value={formData.ministryId}
              onChange={handleChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm rounded-md transition"
            >
              <option value="" disabled>Select the relevant department</option>
              {ministries.map(ministry => (
                <option key={ministry._id} value={ministry._id}>{ministry.name}</option>
              ))}
            </select>
          </div>

          <div>
              <label htmlFor="projectType" className="block text-sm font-medium text-gray-700 mb-1">Type of Project</label>
              <select
                id="projectType" name="projectType"
                value={formData.projectType}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-primary rounded-md shadow-sm placeholder-gray-400 focus:border-primary sm:text-sm rounded-md transition"
              >
                <option value="General">General</option>
                <option value="Infrastructure">Infrastructure</option>
                <option value="Education">Education</option>
                <option value="Health">Health</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Other">Other</option>
              </select>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label htmlFor="location" className="text-sm font-semibold text-gray-700">Location (optional)</label>
              <button type="button" disabled={loading} onClick={() => {
                setLocationHint('');
                setLocating(!locating);
              }} className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-primary hover:bg-blue-100">
                {locating ? <><LoaderCircle size={16} className="animate-spin"/>Cancel detection</>
                  : <><LocateFixed size={16}/>Use my location</>}
              </button>
            </div>
            <div className="relative">
              <MapPin size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true"/>
              <input type="text" id="location" name="location" value={formData.location} onChange={handleChange}
                aria-describedby="location-hint"
                className="block w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:border-primary sm:text-sm"
                placeholder="Address, area or landmark"/>
            </div>
            <p id="location-hint" role="status" className="mt-2 text-xs leading-5 text-slate-600">
              {locating ? 'Finding your location… You can type the issue location instead.'
                : locationHint || 'Enter where the issue occurred. Leave blank to submit without a location.'}
            </p>
          </div>

          <div>
            <label htmlFor="attachment" className="block text-sm font-medium text-gray-700 mb-1">Photo (optional, up to 5 MB)</label>
            <input
              id="attachment" type="file" disabled={uploading || loading || !ministries.length}
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                setUploading(true);
                setError('');
                const formDataUpload = new FormData();
                formDataUpload.append('file', file);

                try {
                  const res = await api.post('/complaints/upload', formDataUpload, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                  });

                  setFormData((prev) => ({
                    ...prev,
                    attachments: [...(prev.attachments || []), res.data.url],
                  }));
                } catch (err) {
                  console.error('Upload failed', err);
                  setError(err.response?.data?.message || 'Failed to upload photo. Please try again.');
                } finally {
                  setUploading(false);
                }
              }}
              className="block w-full text-sm text-gray-600 
file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 
file:text-sm file:font-semibold 
file:bg-primary file:text-white 
file:cursor-pointer 
hover:file:bg-[#1f3575] transition"
/>
            {formData.attachments && formData.attachments.length > 0 && (
              <div className="mt-3 space-y-2">
                {formData.attachments.map((url) => (
                  <div key={url} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                    <PhotoButton fileKey={url}>View uploaded photo</PhotoButton>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({
                        ...prev,
                        attachments: prev.attachments.filter((item) => item !== url),
                      }))}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4">
            <button
  type="submit"
  disabled={uploading || loading || locating || !ministries.length}
  className={`w-full flex justify-center items-center py-3 px-4 rounded-lg shadow-md text-sm font-semibold text-white ${
    loading
      ? 'bg-blue-400 cursor-not-allowed'
      : 'bg-primary hover:bg-[#1f3575] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2E4897]'
  } transition duration-200`}
>
              {uploading ? 'Uploading photo...' : loading ? 'Submitting...' : locating ? 'Finding location…' : 'Submit Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitComplaint;
