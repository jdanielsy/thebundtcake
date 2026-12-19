import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { apiClient } from '../services/api';
import { LogOut, Zap, CheckCircle, XCircle, History } from 'lucide-react';

declare const jsQR: any;

export const Scanner = () => {
  const { user, logout } = useAuth();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scanning, setScanning] = useState(true);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [recentScans, setRecentScans] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err: any) {
        setError('Camera access denied');
      }
    };

    startCamera();

    return () => {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!scanning || !videoRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scan = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        ctx.drawImage(videoRef.current, 0, 0);

        // Check if jsQR is loaded
        if (typeof jsQR !== 'undefined') {
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code) {
            handleQRCode(code.data);
          }
        }
      }

      if (scanning) {
        requestAnimationFrame(scan);
      }
    };

    scan();
  }, [scanning]);

  const handleQRCode = async (qrData: string) => {
    setScanning(false);
    setResult(null);

    try {
      const scanResult = await apiClient.scanQR(qrData, user?.locationId || '');
      setResult(scanResult);

      setRecentScans((prev) => [
        { ...scanResult, timestamp: new Date().toLocaleTimeString() },
        ...prev.slice(0, 9),
      ]);

      setTimeout(() => {
        setResult(null);
        setScanning(true);
      }, 2000);
    } catch (err: any) {
      setError(err.message);
      setScanning(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-jordy-blue/5 via-gray-50 to-periwinkle/5 p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-8 animate-fadeIn">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent">
            📱 Scanner
          </h1>
          <p className="text-gray-600 text-sm mt-1">👤 {user?.fullName} · {user?.locationId}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="p-3 hover:bg-gray-200 hover:scale-110 rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <History size={24} className="text-gray-600" />
          </button>
          <button
            onClick={() => logout()}
            className="p-3 hover:bg-gray-200 hover:scale-110 rounded-full transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <LogOut size={24} className="text-gray-600" />
          </button>
        </div>
      </div>

      {error && (
        <div className="card bg-red-50 border-2 border-red-300 mb-6 shadow-lg animate-slideInRight">
          <p className="text-red-700 font-semibold">⚠️ {error}</p>
        </div>
      )}

      {showHistory ? (
        // History View
        <div className="max-w-2xl mx-auto animate-fadeIn">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-jordy-blue to-periwinkle bg-clip-text text-transparent mb-6">
            📊 Recent Scans ({recentScans.length})
          </h2>
          <div className="space-y-3">
            {recentScans.length === 0 ? (
              <div className="card text-center py-12 text-gray-500 bg-gradient-to-br from-gray-50 to-gray-100 border-2 border-dashed border-gray-300">
                <p className="text-lg">No scans yet</p>
                <p className="text-sm mt-2">Start scanning QR codes to see them here!</p>
              </div>
            ) : (
              recentScans.map((scan, idx) => (
                <div
                  key={idx}
                  className={`card flex items-center justify-between hover:shadow-lg hover:scale-[1.02] transition-all duration-300 transform border-2 ${
                    scan.success
                      ? 'bg-gradient-to-r from-green-50 to-green-50/50 border-green-300'
                      : 'bg-gradient-to-r from-red-50 to-red-50/50 border-red-300'
                  }`}
                  style={{ transitionDelay: `${idx * 50}ms` }}
                >
                  <div className="flex-1">
                    <p className="font-bold text-gray-900 text-lg">{scan.customerName || 'Unknown'}</p>
                    <p className="text-sm text-gray-600">🕐 {scan.timestamp}</p>
                  </div>
                  <div className="text-right">
                    {scan.success ? (
                      <div className="flex items-center gap-3">
                        <CheckCircle className="text-green-600 animate-pulse" size={24} />
                        <span className="font-bold text-green-600 text-lg">+{scan.pointsAdded}⭐</span>
                      </div>
                    ) : (
                      <XCircle className="text-red-600 animate-pulse" size={24} />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          <button
            onClick={() => setShowHistory(false)}
            className="w-full mt-6 btn-secondary hover:scale-105 transform transition-all duration-200 shadow-md"
          >
            ← Back to Scanner
          </button>
        </div>
      ) : (
        // Scanner View
        <div className="max-w-2xl mx-auto animate-fadeIn">
          <div className="mb-6">
            <div className="scanner-frame relative bg-black shadow-2xl ring-4 ring-jordy-blue/30 hover:ring-jordy-blue/50 transition-all duration-300">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full"
              />
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              {scanning && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="border-4 border-transparent border-t-jordy-blue border-r-jordy-blue rounded-lg w-48 h-48 animate-spin"></div>
                </div>
              )}
            </div>
            <p className="text-center text-gray-600 mt-4 text-sm font-medium">
              🎯 Position the QR code in the center to scan
            </p>
          </div>

          {/* Result Display */}
          {result && (
            <div
              className={`card mb-6 shadow-xl ring-4 transform transition-all duration-300 animate-fadeIn ${
                result.success
                  ? 'bg-gradient-to-br from-green-50 to-green-50/50 border-2 border-green-500 ring-green-500/30'
                  : 'bg-gradient-to-br from-red-50 to-red-50/50 border-2 border-red-500 ring-red-500/30'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className={`font-bold text-xl ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                  {result.success ? '✅ Success!' : '❌ Error'}
                </h3>
                {result.success ? (
                  <CheckCircle className="text-green-600 animate-bounce" size={32} />
                ) : (
                  <XCircle className="text-red-600 animate-bounce" size={32} />
                )}
              </div>
              <p className="text-gray-900 font-bold text-lg">{result.customerName}</p>
              <p className="text-sm text-gray-600 mb-4">{result.message}</p>
              {result.pointsAdded && (
                <div className="flex items-center gap-2 font-bold text-green-600 text-lg">
                  <Zap size={20} />
                  +{result.pointsAdded} points
                </div>
              )}
            </div>
          )}

          {/* Quick Stats */}
          <div className="card bg-gradient-to-br from-jordy-blue/5 to-periwinkle/5">
            <div className="text-center">
              <p className="text-gray-600 text-sm">Total Scans Today</p>
              <p className="text-3xl font-bold text-jordy-blue">
                {recentScans.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
