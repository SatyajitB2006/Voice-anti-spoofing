import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, AlertTriangle, XCircle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { AnalysisResult } from '../services/analysisService';

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export function AnalysisResultView({ result }: AnalysisResultViewProps) {
  const isSynthetic = result.isSynthetic;
  const confidence = result.confidence;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-100"
    >
      <div className={`p-6 ${isSynthetic ? 'bg-red-50' : 'bg-emerald-50'} border-b ${isSynthetic ? 'border-red-100' : 'border-emerald-100'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-full ${isSynthetic ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
              {isSynthetic ? <ShieldAlert className="w-8 h-8" /> : <ShieldCheck className="w-8 h-8" />}
            </div>
            <div>
              <h2 className={`text-2xl font-bold ${isSynthetic ? 'text-red-900' : 'text-emerald-900'}`}>
                {isSynthetic ? 'Potential Spoof Detected' : 'Voice Appears Genuine'}
              </h2>
              <p className={`text-sm font-medium ${isSynthetic ? 'text-red-700' : 'text-emerald-700'}`}>
                Confidence: {confidence}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
            Analysis Reasoning
          </h3>
          <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
            {result.reasoning}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
            Key Indicators
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.indicators.map((indicator, index) => (
              <div key={index} className="flex items-start space-x-2 p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                {isSynthetic ? (
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                )}
                <span className="text-slate-700 text-sm">{indicator}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
