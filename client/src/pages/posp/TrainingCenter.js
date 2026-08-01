import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTrainingModulesApi, getTrainingProgressApi, updateTrainingProgressApi } from '../../services/api';
import { FaPlay, FaGraduationCap, FaAward, FaBookOpen } from 'react-icons/fa';

export const TrainingCenter = () => {
  const navigate = useNavigate();
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [courseStarted, setCourseStarted] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [videoSrc, setVideoSrc] = useState('');

  useEffect(() => {
    setVideoEnded(false);
    if (activeModule) {
      const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
      const url = activeModule.metadata?.videoUrl?.startsWith('http')
        ? activeModule.metadata?.videoUrl
        : `${getBackendUrl()}${activeModule.metadata?.videoUrl}`;
      setVideoSrc(url);
    }
  }, [activeModule]);

  const loadData = () => {
    getTrainingModulesApi().then(res => {
      setModules(res.data);
    }).catch(err => console.error(err));

    getTrainingProgressApi().then(res => {
      setProgress(res.data);
    }).catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const getModuleProgress = (modId) => {
    const prog = progress.find(p => p.moduleId === modId);
    return prog ? prog.progressPercent : 0;
  };

  const handleCompleteModule = (moduleId) => {
    updateTrainingProgressApi({ moduleId, progressPercent: 100, timeSpentSeconds: 15 * 60 })
      .then(() => {
        loadData();
      })
      .catch(err => console.error(err));
  };

  const trainingCompleted = modules.length > 0 && progress.filter(p => p.isCompleted).length === modules.length;

  return (
    <div className="w-100 mt-2">
      {/* GIIB Header navigation buttons */}
      <div className="d-flex justify-content-end gap-2 mb-3 bg-white p-2 rounded shadow-sm">
        <button className="btn btn-sm btn-outline-dark" onClick={() => navigate('/posp/exam')} disabled={!trainingCompleted}>
          <FaGraduationCap className="me-1" /> Assessment
        </button>
        <button className="btn btn-sm btn-outline-dark" onClick={() => navigate('/posp/certificate')}>
          <FaAward className="me-1" /> CERTIFICATE
        </button>
      </div>

      <div className="row g-3">
        {/* Left Side: General Insurance Topics */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 bg-dark text-white rounded overflow-hidden">
            <div className="bg-danger text-center py-2 fw-bold text-white small">GENERAL INSURANCE</div>
            <div className="list-group list-group-flush small" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {modules.map(mod => {
                const isDone = getModuleProgress(mod.id) >= 100;
                return (
                  <button key={mod.id} className={`list-group-item list-group-item-action bg-dark text-light border-secondary small py-2 px-3 text-start ${activeModule?.id === mod.id ? 'active bg-primary' : ''}`} onClick={() => { setActiveModule(mod); setCourseStarted(true); }}>
                    {isDone ? '✓ ' : '• '} {mod.name.replace('Module ', '')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Center: iLearn instructions or Video Player */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0 p-4 bg-white h-100">
            {!courseStarted ? (
              <div className="text-center">
                <h4 className="fw-bold mb-3 font-heading text-dark">Welcome to iLearn</h4>
                <div className="text-start border p-3 rounded bg-light mb-4 small" style={{ lineHeight: '1.7' }}>
                  <h6 className="fw-bold mb-2">Instructions:</h6>
                  <ul>
                    <li>The minimum duration of the course is 15 hrs.</li>
                    <li>You have to spend time on each chapter to unlock the final exam.</li>
                    <li>MCQ Assessment consists of 30 questions to be cleared within 40 minutes.</li>
                    <li>Minimum pass percentage required is 50%.</li>
                  </ul>
                </div>
                <button className="btn btn-success text-white px-4 py-2 fw-bold" onClick={() => { if (modules.length > 0) { setActiveModule(modules[0]); setCourseStarted(true); } }}>
                  <FaPlay className="me-2 small" /> Start Course
                </button>
              </div>
            ) : (
              activeModule && (() => {
                const getBackendUrl = () => API.defaults.baseURL.replace('/api', '');
                const pdfUrl = activeModule.metadata?.pdfUrl?.startsWith('http')
                  ? activeModule.metadata?.pdfUrl
                  : `${getBackendUrl()}${activeModule.metadata?.pdfUrl}`;
                
                return (
                  <div>
                    <h5 className="fw-bold text-dark mb-3 font-heading">{activeModule.name}</h5>
                    <div className="ratio ratio-16x9 mb-3 bg-dark rounded overflow-hidden">
                      <video 
                        src={videoSrc}
                        controls 
                        key={activeModule.id} 
                        preload="auto"
                        playsInline
                        onEnded={() => setVideoEnded(true)}
                        onError={() => {
                          console.warn('Local video failed to load, loading fallback stream');
                          setVideoSrc('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
                        }}
                      />
                    </div>
                    <div className="d-flex align-items-center justify-content-between border-top pt-3">
                      <span className="text-muted small"><FaBookReader className="me-1" /> Reference PDF: <a href={pdfUrl} target="_blank" rel="noreferrer" className="text-decoration-none">Open Link</a></span>
                      {getModuleProgress(activeModule.id) < 100 && (activeModule.allowVideoSkip || videoEnded) && (
                        <button 
                          className="btn btn-sm btn-success text-white fw-semibold" 
                          onClick={() => handleCompleteModule(activeModule.id)}
                        >
                          Mark Chapter Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const FaBookReader = FaBookOpen;
export default TrainingCenter;
