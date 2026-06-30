import React, { useState } from 'react';
import { AlertTriangle, Check, X, Edit2, Info } from 'lucide-react';

export function ReviewRow({ fieldData, onAction }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(fieldData.value || '');
  const [selectedCandidate, setSelectedCandidate] = useState(0);

  const {
    section, field, label, value, source, source_url, source_date, confidence, note, conflict, candidates, status
  } = fieldData;

  const isLowConfidence = confidence < 0.6 && confidence > 0;
  const isMissing = value === null && note;
  
  // Status styling
  let rowStyle = "bg-white border-b hover:bg-gray-50 transition-colors";
  let borderLeft = "";
  if (status === 'accepted') borderLeft = "border-l-4 border-green-500";
  else if (status === 'rejected') borderLeft = "border-l-4 border-red-500 opacity-60";
  else if (isLowConfidence) borderLeft = "border-l-4 border-yellow-400 bg-yellow-50";
  else if (conflict) borderLeft = "border-l-4 border-orange-500 bg-orange-50";
  else borderLeft = "border-l-4 border-transparent";

  const handleAccept = () => {
    let finalValue = value;
    let finalSource = source;
    if (isEditing) {
      finalValue = editValue;
      finalSource = 'Manual Edit';
    } else if (conflict) {
      finalValue = candidates[selectedCandidate].value;
      finalSource = candidates[selectedCandidate].source;
    }
    onAction(field, 'accept', finalValue, finalSource);
    setIsEditing(false);
  };

  const handleReject = () => {
    onAction(field, 'reject');
    setIsEditing(false);
  };

  return (
    <div className={`${rowStyle} ${borderLeft} p-4 flex flex-col md:flex-row gap-4 items-start md:items-center`}>
      {/* Label & Section */}
      <div className="w-full md:w-1/4">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{section}</div>
        <div className="text-sm font-bold text-gray-900">{label}</div>
        {isLowConfidence && !status && (
          <div className="flex items-center text-yellow-600 text-xs mt-1 font-medium">
            <AlertTriangle className="w-3 h-3 mr-1" /> Low Confidence
          </div>
        )}
      </div>

      {/* Value & Source Area */}
      <div className="w-full md:w-1/2 flex-grow">
        {conflict && !status ? (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-orange-600 mb-1 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" /> Conflict Detected - Choose one
            </div>
            {candidates.map((cand, idx) => (
              <label key={idx} className={`flex items-start p-2 rounded border cursor-pointer ${selectedCandidate === idx ? 'border-orange-500 bg-orange-100' : 'border-gray-200 bg-white'}`}>
                <input 
                  type="radio" 
                  name={`conflict-${field}`} 
                  checked={selectedCandidate === idx} 
                  onChange={() => setSelectedCandidate(idx)}
                  className="mt-1 mr-2"
                />
                <div>
                  <div className="text-sm font-medium text-gray-900">{cand.value}</div>
                  <div className="text-xs text-gray-500">Source: <a href={cand.source_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{cand.source}</a> (Conf: {cand.confidence})</div>
                </div>
              </label>
            ))}
          </div>
        ) : isEditing ? (
          <div className="flex flex-col">
            <textarea 
              value={editValue} 
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full border border-blue-300 rounded p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
              rows={3}
            />
          </div>
        ) : isMissing ? (
          <div className="text-sm text-gray-500 flex items-start italic bg-gray-100 p-2 rounded">
             <Info className="w-4 h-4 mr-2 mt-0.5" />
             {note}
          </div>
        ) : (
          <div className="flex flex-col">
            <div className="text-sm text-gray-900 font-medium whitespace-pre-wrap">
              {status === 'accepted' ? fieldData.finalValue || value : value}
            </div>
            <div className="text-xs text-gray-500 mt-1 flex flex-wrap gap-2 items-center">
              <span>Source: <a href={source_url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">{status === 'accepted' ? fieldData.finalSource || source : source}</a></span>
              {source_date && <span className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded text-[10px]">News: {source_date}</span>}
              {!isMissing && <span className="text-[10px] bg-gray-100 px-1.5 py-0.5 rounded border">Conf: {confidence}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="w-full md:w-1/4 flex gap-2 justify-end">
        {status === 'accepted' || status === 'rejected' ? (
          <button onClick={() => onAction(field, 'reset')} className="text-xs text-gray-500 hover:text-gray-700 underline">
            Undo
          </button>
        ) : (
          <>
            {!conflict && !isMissing && (
              <button 
                onClick={() => setIsEditing(!isEditing)} 
                className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                title="Edit"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <button 
              onClick={handleReject} 
              className="flex items-center px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded transition-colors text-sm font-medium"
            >
              <X className="w-4 h-4 mr-1" /> Reject
            </button>
            <button 
              onClick={handleAccept} 
              className="flex items-center px-3 py-1.5 bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors text-sm font-medium"
            >
              <Check className="w-4 h-4 mr-1" /> {isEditing ? 'Save' : 'Accept'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
