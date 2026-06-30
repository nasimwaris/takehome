import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export function useProfileBuild() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'done' | 'failed'
  const [progress, setProgress] = useState(0);
  const [jobId, setJobId] = useState(null);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [currentTicker, setCurrentTicker] = useState(null);
  
  const timerRef = useRef(null);

  const startJob = async (ticker) => {
    try {
      setStatus('running');
      setProgress(0);
      setProfile(null);
      setError(null);
      setCurrentTicker(ticker);
      
      // Phase 2 addition: Check for saved profile first
      try {
        const savedRes = await axios.get(`http://localhost:5000/api/profile/saved/${ticker}`);
        if (savedRes.data && savedRes.data.profile) {
          setProfile(savedRes.data.profile);
          setProgress(100);
          setStatus('done');
          return; // Exit early, no need to run stub job
        }
      } catch (e) {
        // 404 or other error means not saved, proceed to create new job
      }

      // Start new job
      const res = await axios.post('http://localhost:5000/api/profile/start', { ticker });
      setJobId(res.data.job_id);
    } catch (err) {
      setStatus('failed');
      setError(err.response?.data?.error || 'Failed to start job.');
    }
  };

  const pollStatus = async () => {
    if (!jobId || status !== 'running') return;
    
    try {
      const res = await axios.get(`http://localhost:5000/api/profile/status/${jobId}`);
      const data = res.data;
      
      setProgress(data.progress);
      
      if (data.status === 'done') {
        setStatus('done');
        setProfile(data.profile);
      } else if (data.status === 'failed') {
        setStatus('failed');
        setError(data.error || 'Job failed mid-way.');
      }
    } catch (err) {
      setStatus('failed');
      setError('Error while checking job status.');
    }
  };

  useEffect(() => {
    if (status === 'running' && jobId) {
      timerRef.current = setInterval(pollStatus, 1500);
    } else {
      clearInterval(timerRef.current);
    }
    
    return () => clearInterval(timerRef.current);
  }, [status, jobId]);

  const reset = () => {
    setStatus('idle');
    setProgress(0);
    setJobId(null);
    setProfile(null);
    setError(null);
    setCurrentTicker(null);
  };

  return { status, progress, profile, error, currentTicker, startJob, reset };
}
