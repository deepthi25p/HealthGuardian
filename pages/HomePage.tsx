import React, { useState, useEffect } from 'react';
import type { HealthFormData, HealthReport, HealthReportRecord } from '../types';
import { HealthReportForm } from '../components/HealthReportForm';
import { HealthReportDisplay } from '../components/HealthReportDisplay';
import { Chatbot } from '../components/Chatbot';
import { BreathingExercise } from '../components/BreathingExercise';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';
import { generateHealthReport } from '../services/geminiService';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabase';

const RiskBadge: React.FC<{ score: number }> = ({ score }) => {
  const getBadgeClass = (value: number) => {
    if (value < 40) return 'bg-green-100 text-green-800';
    if (value < 70) return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-800';
  };
  return (
    <span className={`px-2.5 py-1 text-xs font-medium rounded-full ${getBadgeClass(score)}`}>
      {score}
    </span>
  );
};


const HealthReportHistory: React.FC<{
  reports: HealthReportRecord[];
  onSelectReport: (report: HealthReportRecord) => void;
  currentReportId: number | null;
  isLoading: boolean;
}> = ({ reports, onSelectReport, currentReportId, isLoading }) => {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-xl shadow-lg border border-gray-200">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center">Report History</h3>
      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : reports.length > 0 ? (
        <ul className="space-y-3">
          {reports.map((rec) => (
            <li key={rec.id}>
              <button
                onClick={() => onSelectReport(rec)}
                className={`w-full text-left p-4 rounded-lg transition-all border-2 ${
                  rec.id === currentReportId
                    ? 'bg-teal-50 border-teal-500 shadow-md'
                    : 'hover:bg-gray-100 border-transparent hover:border-gray-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">
                    {new Date(rec.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 hidden sm:inline">Risk Score:</span>
                    <RiskBadge score={rec.risk_score} />
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center py-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            <p className="mt-4 text-gray-500">No past reports found. Generate one to get started!</p>
        </div>
      )}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const [report, setReport] = useState<HealthReport | null>(null);
  const [currentReportId, setCurrentReportId] = useState<number | null>(null);
  const [pastReports, setPastReports] = useState<HealthReportRecord[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRelaxModalOpen, setIsRelaxModalOpen] = useState(false);
  const [chatInitialMessage, setChatInitialMessage] = useState<string | undefined>(undefined);
  const { user } = useAuth();

  useEffect(() => {
    const fetchReports = async () => {
      if (!user) return;
      setIsLoadingHistory(true);
      const { data, error } = await supabase
        .from('health_reports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setError('Could not fetch past reports.');
        console.error(error);
      } else if (data) {
        setPastReports(data as HealthReportRecord[]);
      }
      setIsLoadingHistory(false);
    };

    fetchReports();
  }, [user]);

  const handleFormSubmit = async (data: HealthFormData) => {
    if (!user) {
      setError("You must be logged in to generate a report.");
      return;
    }
    setIsGenerating(true);
    setError(null);
    setReport(null);
    setCurrentReportId(null);
    try {
      const generatedReport = await generateHealthReport(data);

      const { data: newReportRecord, error: insertError } = await supabase
        .from('health_reports')
        .insert({
          user_id: user.id,
          report_data: generatedReport,
          risk_score: generatedReport.riskScore,
        })
        .select()
        .single();

      if (insertError) {
        throw new Error(`Failed to save report: ${insertError.message}`);
      }
      
      setPastReports(prev => [newReportRecord as HealthReportRecord, ...prev]);
      setReport(generatedReport);
      setCurrentReportId(newReportRecord.id);

      if (data.reportImage) {
        setChatInitialMessage("I see you've uploaded a health report. Could you please summarize the key points or ask any specific questions you have about it?");
      } else {
        setChatInitialMessage("Your new report is ready! Feel free to ask any questions about it.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectReport = (selectedRecord: HealthReportRecord) => {
    setReport(selectedRecord.report_data);
    setCurrentReportId(selectedRecord.id);
    setChatInitialMessage("You are viewing a past report. Feel free to ask me anything about it!");
  };

  return (
    <main className="py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-gray-900">Your Personal Health Dashboard</h1>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">Track your well-being, generate new reports, and chat with your AI-powered HealthGuardian.</p>
        </div>
        
        <div className="mb-10 text-center">
            <Button variant="secondary" onClick={() => setIsRelaxModalOpen(true)} className="max-w-xs mx-auto !py-3">
                Feeling Stressed? Try a Relaxation Exercise
            </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
          <div className="space-y-8">
            <HealthReportForm onSubmit={handleFormSubmit} isLoading={isGenerating} />
            <HealthReportHistory 
                reports={pastReports} 
                onSelectReport={handleSelectReport}
                currentReportId={currentReportId}
                isLoading={isLoadingHistory}
            />
          </div>
          <div className="space-y-8 sticky top-24">
            {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg" role="alert"><p className="font-bold">Error</p><p>{error}</p></div>}
            
            {!isGenerating && !report && (
                <div className="text-center p-12 bg-white rounded-xl shadow-lg border border-gray-200">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                    <h3 className="mt-4 text-xl font-semibold text-gray-700">Your Report Will Appear Here</h3>
                    <p className="mt-2 text-gray-500">Fill out the form to generate your first health report.</p>
                </div>
            )}
            
            {isGenerating && (
                 <div className="text-center p-12 bg-white rounded-xl shadow-lg border border-gray-200">
                    <svg className="animate-spin mx-auto h-12 w-12 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <h3 className="mt-6 text-xl font-semibold text-gray-700">Generating Your Report...</h3>
                    <p className="mt-2 text-gray-500">The AI is analyzing your data. This may take a moment.</p>
                </div>
            )}

            {report && !isGenerating && <HealthReportDisplay report={report} />}
            <Chatbot key={currentReportId} initialMessage={chatInitialMessage} />
          </div>
        </div>

        <Modal isOpen={isRelaxModalOpen} onClose={() => setIsRelaxModalOpen(false)} title="Quick Relaxation">
            <BreathingExercise />
        </Modal>
      </div>
    </main>
  );
};