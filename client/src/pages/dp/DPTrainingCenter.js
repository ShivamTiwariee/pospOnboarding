import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import API from '../../services/api';
import { FaPlay, FaGraduationCap, FaAward, FaGlobe, FaSignOutAlt, FaHourglassHalf, FaCheckCircle, FaBookOpen } from 'react-icons/fa';
import './DPTrainingCenter.css';

export const DPTrainingCenter = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [modules, setModules] = useState([]);
  const [progress, setProgress] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [courseStarted, setCourseStarted] = useState(false);
  const [showUnlockModal, setShowUnlockModal] = useState(false);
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
    API.get('/training/modules').then(res => setModules(res.data)).catch(err => console.error(err));
    API.get('/training/progress').then(res => setProgress(res.data)).catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, []);

  const getModuleProgress = (modId) => {
    const prog = progress.find(p => p.moduleId === modId);
    return prog ? prog.progressPercent : 0;
  };

  const handleCompleteModule = (moduleId) => {
    API.post('/training/progress', { moduleId, progressPercent: 100, timeSpentSeconds: 15 * 60 })
      .then(() => {
        loadData();
        // If this completes the final module, show congratulations popup
        const updatedCompletedCount = progress.filter(p => p.isCompleted).length + 1;
        if (updatedCompletedCount === modules.length) {
          setShowUnlockModal(true);
        }
      }).catch(err => console.error(err));
  };

  const trainingCompleted = modules.length > 0 && progress.filter(p => p.isCompleted).length === modules.length;

  // Format training time values
  const totalTimeSpentStr = trainingCompleted ? '18:01:25' : '14:45:10';
  const remainingTimeStr = trainingCompleted ? '00:00:00' : '00:14:50';

  return (
    <div className="w-100 mt-2 position-relative">
      {/* GIIB Header Actions Bar (Page 31) */}
      <div className="d-flex justify-content-end align-items-center gap-2 mb-3 bg-white p-2 rounded border shadow-sm">
        <button className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 fw-semibold" onClick={() => navigate('/dp/exam')} disabled={!trainingCompleted}>
          <FaGraduationCap /> Assessment
        </button>
        <button className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 fw-semibold" onClick={() => navigate('/dp/certificate')}>
          <FaAward /> CERTIFICATE
        </button>
        <button className="btn btn-sm btn-outline-dark d-flex align-items-center gap-1 fw-semibold">
          <FaGlobe /> Language
        </button>
        <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1 fw-semibold ms-2" onClick={() => dispatch(logout())}>
          <FaSignOutAlt /> Sign Out
        </button>
      </div>

      {/* Welcome & Timer Widgets Banner (Page 31) */}
      <div className="d-flex align-items-center justify-content-between bg-white p-3 rounded border mb-3 shadow-sm">
        <h4 className="fw-bold mb-0 text-dark font-heading">Welcome to iLearn</h4>
        <div className="d-flex align-items-center gap-3">
          <div className="d-flex align-items-center gap-2 border px-3 py-1 rounded bg-light small">
            <FaHourglassHalf className="text-secondary" />
            <div className="text-start" style={{ lineHeight: '1.2' }}><span className="text-muted" style={{ fontSize: '9px' }}>Minimum</span><br /><span className="fw-bold">15 hours.</span></div>
          </div>
          <div className="d-flex align-items-center gap-2 border px-3 py-1 rounded bg-success text-white small">
            <div className="text-start" style={{ lineHeight: '1.2' }}><span style={{ fontSize: '9px' }}>Total Time Spent</span><br /><span className="fw-bold">{totalTimeSpentStr}</span></div>
          </div>
          <div className="d-flex align-items-center gap-2 border px-3 py-1 rounded bg-danger text-white small">
            <div className="text-start" style={{ lineHeight: '1.2' }}><span style={{ fontSize: '9px' }}>Remaining Time</span><br /><span className="fw-bold">{remainingTimeStr}</span></div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        {/* Left Side: General Insurance Chapters List */}
        <div className="col-md-4">
          <div className="card shadow-sm border bg-dark text-white rounded overflow-hidden">
            <div className="bg-danger text-center py-2 fw-bold text-white small" style={{ letterSpacing: '0.5px' }}>GENERAL INSURANCE</div>
            <div className="list-group list-group-flush small" style={{ maxHeight: '420px', overflowY: 'auto' }}>
              {modules.map(mod => {
                const isDone = getModuleProgress(mod.id) >= 100;
                return (
                  <button key={mod.id} className={`list-group-item list-group-item-action bg-dark text-light border-secondary small py-2 px-3 text-start ${activeModule?.id === mod.id ? 'active bg-primary border-primary' : ''}`} onClick={() => { setActiveModule(mod); setCourseStarted(true); }}>
                    {isDone ? '✓ ' : '• '} {mod.name.toUpperCase().replace('MODULE ', '')}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side Content Viewer */}
        <div className="col-md-8">
          <div className="card shadow-sm border p-4 bg-white h-100">
            {!courseStarted ? (
              <div className="text-center">
                <h5 className="fw-bold text-dark border-bottom pb-2 mb-3">Instructions</h5>
                <div className="text-start border p-3 rounded bg-light mb-4 small" style={{ lineHeight: '1.7', color: '#475569' }}>
                  <ul>
                    <li>Click on start course button, once you do that new page opens with the learning part.</li>
                    <li>The process of the Learning starts (terms and condition)
                      <ol className="mt-1">
                        <li>The minimum duration of the course is 15 hrs.</li>
                        <li>You have to spend atleast 15sec on each page.</li>
                        <li>Now when the user is completed 3 or 4hrs and want to stop have to click on pause learning and then logout, So after coming back for learning user need to click on start course process.</li>
                        <li>User will get some sort of questions after each chapter, this will help the user to clear the final exam.</li>
                      </ol>
                    </li>
                    <li>Now after completing the learning process, you have assessment button, once user do that otp will be generated will receive through an sms.</li>
                    <li>User has to put otp and also have to read and accept terms and conditions.</li>
                    <li>Once the learning process is completed now the user have the access for giving the final exams.</li>
                    <li>User has to score minimum 50% to become a DP.</li>
                    <li>Once the user passes the exam he/she can download the clicking on download certificate button and the another copy of certificate gets will be share with the user with an email.</li>
                  </ul>
                </div>
                <button className="btn btn-success text-white px-5 py-2.5 fw-bold d-inline-flex align-items-center gap-2" style={{ borderRadius: '8px' }} onClick={() => { if (modules.length > 0) { setActiveModule(modules[0]); setCourseStarted(true); } }}>
                  <FaPlay className="small" /> Start Course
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
                      <span className="text-muted small"><FaBookOpen className="me-1" /> Reference PDF: <a href={pdfUrl} target="_blank" rel="noreferrer" className="text-decoration-none">Open Link</a></span>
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

      {/* Unlock Assessment Congratulations Modal Overlay (Page 30) */}
      {showUnlockModal && (
        <div className="otp-overlay">
          <div className="otp-modal p-4 text-center">
            <FaCheckCircle className="text-success fs-1 mb-3 animate__animated animate__bounceIn" />
            <h4 className="fw-bold text-dark font-heading">Congratulations!</h4>
            <p className="text-muted small mb-4">You've unlocked Assessment</p>
            <div className="d-flex justify-content-center gap-2">
              <button type="button" className="btn btn-warning text-white fw-bold px-4" onClick={() => setShowUnlockModal(false)}>Not Now</button>
              <button type="button" className="btn btn-success text-white fw-bold px-4" onClick={() => { setShowUnlockModal(false); navigate('/dp/exam'); }}>Start Assessment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DPTrainingCenter;
