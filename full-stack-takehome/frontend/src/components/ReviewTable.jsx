import React, { useState, useEffect } from 'react';
import { ReviewRow } from './ReviewRow';
import { Save, CheckSquare } from 'lucide-react';
import axios from 'axios';

export function ReviewTable({ profile, ticker, onReset }) {
  // Add 'status', 'finalValue', 'finalSource' to local state
  const [fields, setFields] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setFields(profile.map(p => ({ ...p, status: p.status || null })));
    }
  }, [profile]);

  const handleAction = (fieldId, action, finalValue, finalSource) => {
    setFields(prev => prev.map(f => {
      if (f.field === fieldId) {
        if (action === 'reset') return { ...f, status: null, finalValue: undefined, finalSource: undefined };
        return { ...f, status: action, finalValue, finalSource };
      }
      return f;
    }));
    setSaveSuccess(false); // reset save state on new edits
  };

  const handleBulkAccept = () => {
    setFields(prev => prev.map(f => {
      // Don't auto-accept conflicts or low confidence
      if (!f.status && !f.conflict && (f.confidence >= 0.6 || f.confidence === 0)) {
        return { ...f, status: 'accepted' };
      }
      return f;
    }));
    setSaveSuccess(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // We only save fields that are explicitly accepted or rejected.
      // But for simplicity of persistence in this takehome, we save the entire annotated state.
      await axios.post('http://localhost:5000/api/profile/save', {
        ticker,
        profile: fields
      });
      setSaveSuccess(true);
    } catch (error) {
      console.error("Failed to save", error);
      alert("Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const pendingCount = fields.filter(f => !f.status).length;
  const acceptedCount = fields.filter(f => f.status === 'accepted').length;

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden mt-6">
      <div className="bg-gray-50 border-b border-gray-200 p-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Review Profile: {ticker}</h2>
          <p className="text-sm text-gray-500">
            {pendingCount} fields pending review. {acceptedCount} accepted.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={handleBulkAccept}
            className="flex items-center px-3 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors"
          >
            <CheckSquare className="w-4 h-4 mr-2 text-gray-500" />
            Accept Safe Fields
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg text-sm font-medium transition-colors disabled:bg-green-400"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : (saveSuccess ? 'Saved!' : 'Save Profile')}
          </button>
        </div>
      </div>

      <div className="divide-y divide-gray-200 max-h-[70vh] overflow-y-auto">
        {fields.map((field, idx) => (
          <ReviewRow 
            key={`${field.field}-${idx}`} 
            fieldData={field} 
            onAction={handleAction} 
          />
        ))}
      </div>
      
      <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end">
         <button onClick={onReset} className="text-sm text-gray-500 hover:text-gray-700 hover:underline">Start New Ticker</button>
      </div>
    </div>
  );
}
