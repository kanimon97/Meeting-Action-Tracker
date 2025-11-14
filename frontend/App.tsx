import React, { useState, useCallback } from 'react';
import { ActionItem } from './types';
import { processTranscriptFile, sendActionItemsEmail } from './services/apiService';
import FileUploader from './components/FileUploader';
import ActionTable from './components/ActionTable';
import EmailModal from './components/EmailModal';
import { DownloadIcon, CsvIcon, TrashIcon, AlertTriangleIcon, EmailIcon } from './components/Icons';

type AppState = 'idle' | 'loading' | 'success' | 'error';

const App: React.FC = () => {
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [appState, setAppState] = useState<AppState>('idle');
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleFileProcess = useCallback(async (file: File) => {
    setAppState('loading');
    setErrorMessage('');
    setActionItems([]);

    try {
      const items = await processTranscriptFile(file);
      setActionItems(items);
      setAppState('success');
    } catch (error) {
      console.error('Processing error:', error);
      const message = error instanceof Error ? error.message : 'An unknown error occurred.';
      setErrorMessage(`Failed to process the file. ${message}`);
      setAppState('error');
    }
  }, []);

  const handleReset = () => {
    setActionItems([]);
    setErrorMessage('');
    setAppState('idle');
  };

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJSON = () => {
    const jsonContent = JSON.stringify({ actions: actionItems }, null, 2);
    downloadFile(jsonContent, 'action-items.json', 'application/json');
  };

  const handleDownloadCSV = () => {
    const header = 'owner,task\n';
    const rows = actionItems.map(item => `"${item.owner.replace(/"/g, '""')}","${item.task.replace(/"/g, '""')}"`).join('\n');
    const csvContent = header + rows;
    downloadFile(csvContent, 'action-items.csv', 'text/csv');
  };

  const handleOpenEmailModal = () => {
    setIsEmailModalOpen(true);
    setNotification(null);
  };

  const handleCloseEmailModal = () => {
    setIsEmailModalOpen(false);
  };

  const handleSendEmail = async (email: string) => {
    setIsEmailSending(true);
    setNotification(null);

    try {
      const result = await sendActionItemsEmail(email, actionItems);
      setNotification({ type: 'success', message: result.message });
      setIsEmailModalOpen(false);
      
      // Clear notification after 5 seconds
      setTimeout(() => setNotification(null), 5000);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to send email';
      setNotification({ type: 'error', message });
    } finally {
      setIsEmailSending(false);
    }
  };

  const renderContent = () => {
    switch (appState) {
      case 'loading':
        return (
          <div className="text-center p-8">
            <h2 className="text-2xl font-bold font-mono text-foreground animate-pulse">ANALYSING...</h2>
            <p className="text-foreground mt-2">Gemini is processing your file. This may take a moment.</p>
          </div>
        );
      case 'success':
        return (
          <>
            <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
              <h2 className="text-3xl font-bold font-mono text-foreground">ACTION ITEMS</h2>
              <div className="flex items-center gap-3 flex-wrap">
                <button onClick={handleOpenEmailModal} className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 border-2 border-border shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm">
                  <EmailIcon /> EMAIL
                </button>
                <button onClick={handleDownloadJSON} className="flex items-center gap-2 bg-foreground text-background px-4 py-2 border-2 border-border shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm">
                  <DownloadIcon /> JSON
                </button>
                <button onClick={handleDownloadCSV} className="flex items-center gap-2 bg-foreground text-background px-4 py-2 border-2 border-border shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm">
                  <CsvIcon /> CSV
                </button>
                <button onClick={handleReset} className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 border-2 border-border shadow-hard-sm hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all font-bold text-sm">
                  <TrashIcon /> New File
                </button>
              </div>
            </div>
            <ActionTable actions={actionItems} />
          </>
        );
      case 'error':
        return (
          <div className="bg-red-200 border-2 border-border p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertTriangleIcon />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-bold text-red-900">ERROR</h3>
                <div className="mt-2 text-sm text-red-800">
                  <p>{errorMessage}</p>
                </div>
                <div className="mt-4">
                   <button onClick={handleReset} className="text-sm font-bold text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 border-2 border-border shadow-hard-sm hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none">
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      case 'idle':
      default:
        return (
          <>
            <div className="text-center mb-8">
              <h1 className="text-5xl font-extrabold text-foreground tracking-tighter font-mono">Meeting Action Tracker</h1>
              <p className="mt-2 text-lg text-foreground/80">Upload a meeting transcript (.txt) to extract action items with AI.</p>
            </div>
            <FileUploader onFileSelect={handleFileProcess} isLoading={false} acceptedFileTypes={['.txt']} />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <main className="w-full max-w-4xl mx-auto bg-white border-2 border-border shadow-hard p-6 sm:p-8 md:p-10 transition-all duration-300">
        {notification && (
          <div className={`mb-4 p-4 border-2 border-border ${notification.type === 'success' ? 'bg-green-100' : 'bg-red-100'}`}>
            <p className={`font-bold ${notification.type === 'success' ? 'text-green-900' : 'text-red-900'}`}>
              {notification.message}
            </p>
          </div>
        )}
        {renderContent()}
      </main>
      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={handleCloseEmailModal}
        onSend={handleSendEmail}
        isLoading={isEmailSending}
      />
    </div>
  );
};

export default App;