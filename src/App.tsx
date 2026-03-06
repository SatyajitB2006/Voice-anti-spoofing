import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Mic, Upload, Activity, AlertCircle, Loader2 } from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { FileUploader } from './components/FileUploader';
import { AnalysisResultView } from './components/AnalysisResultView';
import { analyzeAudio, AnalysisResult } from './services/analysisService';

function App() {
  const [activeTab, setActiveTab] = useState<'upload' | 'record'>('upload');
  const [audioFile, setAudioFile] = useState<File | Blob | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setAudioFile(file);
    setResult(null);
    setError(null);
  };

  const handleRecordingComplete = (blob: Blob) => {
    setAudioFile(blob);
    setResult(null);
    setError(null);
  };

  const fileToBase64 = (file: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!audioFile) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const base64 = await fileToBase64(audioFile);
      const mimeType = audioFile.type || 'audio/wav'; // Default to wav if blob type is missing
      const analysisResult = await analyzeAudio(base64, mimeType);
      setResult(analysisResult);
    } catch (err) {
      console.error(err);
      setError("Analysis failed. Please try again or use a different file.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">VoiceGuard</span>
          </div>
          <div className="text-sm font-medium text-slate-500">
            AI Anti-Spoofing System
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12 space-y-8">
        
        {/* Intro */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Verify Voice Authenticity
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Detect AI-generated voices and deepfakes with our advanced analysis engine.
            Upload a clip or record directly to get started.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
                activeTab === 'upload'
                  ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                  : 'bg-slate-50 text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Upload className="w-4 h-4" />
                <span>Upload File</span>
              </div>
            </button>
            <button
              onClick={() => setActiveTab('record')}
              className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
                activeTab === 'record'
                  ? 'bg-white text-indigo-600 border-b-2 border-indigo-600'
                  : 'bg-slate-50 text-slate-500 hover:text-slate-700'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <Mic className="w-4 h-4" />
                <span>Record Audio</span>
              </div>
            </button>
          </div>

          {/* Content */}
          <div className="p-8">
            <AnimatePresence mode="wait">
              {activeTab === 'upload' ? (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                >
                  <FileUploader onFileSelect={handleFileSelect} />
                </motion.div>
              ) : (
                <motion.div
                  key="record"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <AudioRecorder onRecordingComplete={handleRecordingComplete} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Button */}
            <div className="mt-8 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={!audioFile || isAnalyzing}
                className={`
                  relative overflow-hidden group flex items-center space-x-2 px-8 py-3 rounded-full font-semibold text-white shadow-md transition-all
                  ${!audioFile || isAnalyzing ? 'bg-slate-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:-translate-y-0.5'}
                `}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <Activity className="w-5 h-5" />
                    <span>Analyze Audio</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center space-x-3 text-red-700"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        {/* Results */}
        <AnimatePresence>
          {result && (
            <div className="mt-8">
              <AnalysisResultView result={result} />
            </div>
          )}
        </AnimatePresence>

      </main>

      <footer className="bg-white border-t border-slate-200 py-8 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>Powered by Google Gemini 2.5 Flash Multimodal Analysis</p>
          <p className="mt-2">
            &copy; {new Date().getFullYear()} VoiceGuard Security Systems. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
