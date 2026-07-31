import React, { useState, useEffect } from 'react';
import API from '../../services/api';
import { FaTrash, FaPlus, FaVideo, FaInfoCircle } from 'react-icons/fa';

export const VideoManagement = () => {
  const [modules, setModules] = useState([]);
  const [name, setName] = useState('');
  const [videoFile, setVideoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [isError, setIsError] = useState(false);
  const [previewVideoUrl, setPreviewVideoUrl] = useState(null);

  const fetchModules = async () => {
    try {
      const res = await API.get('/training/modules');
      setModules(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchModules();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !videoFile) {
      setIsError(true);
      setMessage('Please enter a subject name and select a video file.');
      return;
    }

    setLoading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('video', videoFile);

    try {
      await API.post('/admin/training/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setIsError(false);
      setMessage('Video training module uploaded successfully!');
      setName('');
      setVideoFile(null);
      e.target.reset();
      fetchModules();
    } catch (err) {
      setIsError(true);
      setMessage(err.response?.data?.message || 'Failed to upload video.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video module?')) return;
    try {
      await API.delete(`/admin/training/modules/${id}`);
      fetchModules();
    } catch (err) {
      alert('Failed to delete training module');
    }
  };

  return (
    <div className="container-fluid p-4">
      <div className="d-flex align-items-center gap-2 mb-4 border-bottom pb-2">
        <FaVideo className="text-primary fs-4" />
        <h4 className="fw-bold mb-0 text-dark font-heading">Manage Training Videos</h4>
      </div>

      <div className="row g-4">
        {/* Upload Form */}
        <div className="col-md-5">
          <div className="card shadow-sm border p-4 bg-white">
            <h6 className="fw-bold mb-3 text-dark d-flex align-items-center gap-2">
              <FaPlus className="text-success small" /> Add New Training Module
            </h6>
            <form onSubmit={handleSubmit}>
              <div className="mb-3 small">
                <label className="form-label fw-semibold">Subject / Module Title</label>
                <input type="text" className="form-control form-control-sm" placeholder="e.g. Chapter 1: Motor Insurance" value={name} onChange={e => setName(e.target.value)} />
              </div>
              <div className="mb-3 small">
                <label className="form-label fw-semibold">Video File (MP4)</label>
                <input type="file" className="form-control form-control-sm" accept="video/mp4" onChange={e => setVideoFile(e.target.files[0])} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm w-100 fw-bold d-flex align-items-center justify-content-center gap-2" disabled={loading}>
                {loading ? 'Uploading...' : 'Upload Video'}
              </button>
            </form>
            {message && (
              <div className={`alert mt-3 mb-0 p-2 small ${isError ? 'alert-danger' : 'alert-success'}`}>
                {message}
              </div>
            )}
          </div>
        </div>

        <div className="col-md-7">
          <div className="card shadow-sm border p-4 bg-white">
            <h6 className="fw-bold mb-3 text-dark">Active Video Modules</h6>
            {modules.length === 0 ? (
              <div className="text-muted text-center py-4 small">
                <FaInfoCircle className="me-1" /> No active video training modules found.
              </div>
            ) : (
              <div className="table-responsive small">
                <table className="table table-hover align-middle border">
                  <thead className="table-light">
                    <tr>
                      <th className="fw-bold py-2">Subject / Title</th>
                      <th className="fw-bold py-2">Video File Path</th>
                      <th className="fw-bold py-2 text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modules.map(mod => (
                      <tr key={mod.id}>
                        <td className="fw-semibold">{mod.name}</td>
                        <td className="text-truncate" style={{ maxWidth: '200px' }}>
                          {mod.metadata?.videoUrl ? (() => {
                            const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
                            const videoUrl = mod.metadata.videoUrl.startsWith('http')
                              ? mod.metadata.videoUrl
                              : `${getBackendUrl()}${mod.metadata.videoUrl}`;
                            return (
                              <button 
                                type="button" 
                                onClick={() => setPreviewVideoUrl(videoUrl)} 
                                className="btn btn-link btn-sm text-primary p-0 fw-semibold text-decoration-none"
                                title="Click to watch training video"
                              >
                                🎥 Watch Video
                              </button>
                            );
                          })() : (
                            <span className="text-muted">No Video</span>
                          )}
                        </td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-outline-danger border-0" onClick={() => handleDelete(mod.id)}>
                            <FaTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Video Preview Modal */}
      {previewVideoUrl && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(3px)', zIndex: 1055 }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content border-0 shadow-lg" style={{ borderRadius: '12px' }}>
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold font-heading text-dark m-0">Video Preview</h5>
                <button type="button" onClick={() => setPreviewVideoUrl(null)} className="btn-close" aria-label="Close"></button>
              </div>
              <div className="modal-body p-4 bg-dark text-center">
                <div className="ratio ratio-16x9 rounded overflow-hidden">
                  <video src={previewVideoUrl} controls autoPlay preload="auto" playsInline style={{ width: '100%', height: '100%' }} />
                </div>
              </div>
              <div className="modal-footer border-top bg-light px-4 py-2">
                <button type="button" onClick={() => setPreviewVideoUrl(null)} className="btn btn-secondary btn-sm px-3">Close Preview</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoManagement;
