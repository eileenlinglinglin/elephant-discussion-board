import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import jsQR from 'jsqr';
import { QRCodeSVG } from 'qrcode.react';
import { Camera, Check, Copy, ImageUp, QrCode, X } from 'lucide-react';
import { TRACK_LABELS } from '../data/curriculum';
import type { TrackFilter, TrackTag } from '../types/discussion';
import { buildJoinUrl, parseJoinUrl, type ParsedJoinParams } from '../utils/qrJoin';

interface JoinQrModalProps {
  isOpen: boolean;
  activeFilter: TrackFilter;
  selectedPostId: string | null;
  onClose: () => void;
  onJoinDetected: (params: ParsedJoinParams) => void;
}

export function JoinQrModal({
  isOpen,
  activeFilter,
  selectedPostId,
  onClose,
  onJoinDetected,
}: JoinQrModalProps) {
  const [tab, setTab] = useState<'show' | 'scan'>('show');
  const [targetTrack, setTargetTrack] = useState<TrackFilter>(activeFilter);
  const [includePost, setIncludePost] = useState(false);
  const [copied, setCopied] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setTargetTrack(activeFilter);
  }, [activeFilter]);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (!isOpen || tab !== 'scan') {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, tab, stopCamera]);

  const joinUrl = useMemo(() => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return buildJoinUrl(base, targetTrack, includePost ? selectedPostId : null);
  }, [targetTrack, includePost, selectedPostId]);

  const handleDecodedText = useCallback(
    (decodedText: string) => {
      const parsed = parseJoinUrl(decodedText);
      if (!parsed.isValidJoin) {
        setScanError('掃描到的 QR Code 不是本討論平台的有效加入連結。');
        return;
      }
      stopCamera();
      onJoinDetected(parsed);
      onClose();
    },
    [onClose, onJoinDetected, stopCamera],
  );

  const startCamera = async () => {
    setScanError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setScanError('目前瀏覽器不支援相機存取，請改用下方「選擇圖片掃描」或直接複製連結。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      const scanFrame = () => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas || !streamRef.current) return;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code?.data) {
              handleDecodedText(code.data);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setScanError('無法開啟相機（請確認權限），或改用「選擇 QR Code 圖片掃描」。');
      stopCamera();
    }
  };

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    setScanError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setScanError('無法解析圖片內容。');
        return;
      }
      ctx.drawImage(bitmap, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      if (!code?.data) {
        setScanError('圖片中未偵測到有效的 QR Code，請換一張清晰的圖片。');
        return;
      }
      handleDecodedText(code.data);
    } catch {
      setScanError('讀取圖片失敗，請確認檔案格式為 PNG 或 JPG。');
    } finally {
      e.target.value = '';
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(joinUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="掃描 QR Code 加入課堂討論"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-[#4A6B53]" />
            <h2 className="text-lg font-bold text-stone-900">QR Code 加入討論</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="cursor-pointer rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setTab('show')}
            className={`cursor-pointer rounded-lg py-1.5 text-sm font-semibold transition ${
              tab === 'show'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            顯示課堂 QR Code
          </button>
          <button
            type="button"
            onClick={() => setTab('scan')}
            className={`cursor-pointer rounded-lg py-1.5 text-sm font-semibold transition ${
              tab === 'scan'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            掃描 QR Code 加入
          </button>
        </div>

        {tab === 'show' ? (
          <div className="mt-4 space-y-4">
            <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-[#FAF8F4] p-5">
              <div className="rounded-xl bg-white p-3 shadow-xs">
                <QRCodeSVG value={joinUrl} size={184} level="M" />
              </div>
              <p className="mt-3 text-center text-xs text-stone-600">
                請學生使用手機相機掃描此 QR Code，即可直接進入對應討論區並引導登入。
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-stone-700">
                指定掃描後進入的討論分類
              </label>
              <select
                value={targetTrack}
                onChange={(e) => setTargetTrack(e.target.value as TrackFilter)}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 focus:border-[#4A6B53] focus:outline-none"
              >
                <option value="all">全部討論</option>
                {(Object.keys(TRACK_LABELS) as TrackTag[]).map((key) => (
                  <option key={key} value={key}>
                    {TRACK_LABELS[key]}
                  </option>
                ))}
              </select>

              {selectedPostId && (
                <label className="flex items-center gap-2 pt-1 text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={includePost}
                    onChange={(e) => setIncludePost(e.target.checked)}
                    className="rounded border-stone-300 text-[#4A6B53]"
                  />
                  同時鎖定目前選中的討論串
                </label>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={joinUrl}
                aria-label="課堂加入連結"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-600"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#4A6B53] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#3d5945]"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? '已複製' : '複製'}
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <div className="relative flex min-h-[220px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-stone-300 bg-stone-950/90 text-white">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`h-56 w-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
              />
              <canvas ref={canvasRef} className="hidden" />
              {!cameraActive && (
                <div className="flex flex-col items-center p-5 text-center">
                  <Camera className="mb-2 h-8 w-8 text-stone-300" />
                  <p className="text-xs text-stone-300">
                    點擊下方按鈕開啟相機，將鏡頭對準老師展示的 QR Code
                  </p>
                  <button
                    type="button"
                    onClick={startCamera}
                    className="mt-3 cursor-pointer rounded-xl bg-[#4A6B53] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3d5945]"
                  >
                    開啟相機掃描
                  </button>
                </div>
              )}
            </div>

            <label className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-xs font-semibold text-stone-700 hover:bg-stone-100">
              <ImageUp className="h-4 w-4" />
              或選擇 QR Code 圖片進行掃描
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>

            {scanError && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                {scanError}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
