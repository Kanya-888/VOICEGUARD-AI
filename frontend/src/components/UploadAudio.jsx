import React, { useState, useRef } from 'react';
import { UploadCloud, FileAudio, CheckCircle2, AlertCircle, Play } from 'lucide-react';

export const UploadAudio = ({ onFileUpload, isUploading, uploadProgress }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const inputRef = useRef(null);

  const allowedExtensions = ['wav', 'mp3', 'm4a', 'ogg', 'webm'];
  const maxMb = 25;

  const validateAndSetFile = (file) => {
    setErrorMsg(null);
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setErrorMsg(`Invalid file type '.${ext}'. Allowed formats: ${allowedExtensions.join(', ')}`);
      return;
    }

    if (file.size > maxMb * 1024 * 1024) {
      setErrorMsg(`File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds maximum allowed ${maxMb} MB limit.`);
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleAnalyzeClick = () => {
    if (selectedFile) {
      onFileUpload(selectedFile);
    }
  };

  return (
    <div className="glass-card" style={{ textAlign: 'center' }}>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
        <UploadCloud size={20} color="var(--secondary)" /> Upload Audio File
      </h3>

      {/* Drag & Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          border: `2px dashed ${dragActive ? 'var(--secondary)' : 'var(--border-color)'}`,
          borderRadius: 'var(--radius-sm)',
          padding: '2rem 1.5rem',
          background: dragActive ? 'rgba(6, 182, 212, 0.05)' : 'rgba(15, 23, 42, 0.6)',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
          marginBottom: '1rem'
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".wav,.mp3,.m4a,.ogg,.webm"
          onChange={handleChange}
          style={{ display: 'none' }}
        />

        <FileAudio size={40} color={selectedFile ? 'var(--success)' : 'var(--text-muted)'} style={{ marginBottom: '0.75rem' }} />
        
        {selectedFile ? (
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.35rem' }}>
              <CheckCircle2 size={16} color="var(--success)" /> {selectedFile.name}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)', marginTop: '0.25rem' }}>
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for analysis
            </div>
          </div>
        ) : (
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-main)' }}>
              Drag & drop your audio file here or <span style={{ color: 'var(--secondary)' }}>Browse</span>
            </div>
            <div style={{ fontSize: '0.775rem', color: 'var(--text-subtle)', marginTop: '0.35rem' }}>
              Supports WAV, MP3, M4A, OGG, WebM (Max {maxMb} MB)
            </div>
          </div>
        )}
      </div>

      {/* Error Banner */}
      {errorMsg && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: 'var(--radius-sm)',
          padding: '0.75rem',
          color: 'var(--danger)',
          fontSize: '0.85rem',
          marginBottom: '1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          <AlertCircle size={18} /> {errorMsg}
        </div>
      )}

      {/* Upload Progress Bar */}
      {isUploading && (
        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem', color: 'var(--text-muted)' }}>
            <span>Uploading & Extracting Features...</span>
            <span>{uploadProgress}%</span>
          </div>
          <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ width: `${uploadProgress}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary), var(--secondary))', transition: 'width 0.2s ease' }} />
          </div>
        </div>
      )}

      {/* Audio Preview */}
      {previewUrl && (
        <div style={{ marginBottom: '1rem' }}>
          <audio src={previewUrl} controls style={{ width: '100%', height: '36px' }} />
        </div>
      )}

      <button
        className="btn btn-primary"
        style={{ width: '100%' }}
        disabled={!selectedFile || isUploading}
        onClick={handleAnalyzeClick}
      >
        <UploadCloud size={18} /> {isUploading ? 'Analyzing Pipeline...' : 'Start Voice Analysis'}
      </button>
    </div>
  );
};
