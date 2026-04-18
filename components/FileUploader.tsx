"use client";

import { useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import { useAuth } from "../hooks/useAuth";
import { storageService } from "../services/storage";
import {
  AlertCircleIcon,
  CheckCircleIcon,
  FileTextIcon,
  UploadCloudIcon,
  VideoIcon,
  XIcon,
} from "./Icons";

interface FileUploaderProps {
  patientId?: string;
  sessionId?: string;
  onUploadComplete?: (asset: any) => void;
  allowedTypes?: Array<"image" | "video" | "pdf">;
}

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: "hashing" | "generating_thumb" | "uploading" | "completed" | "error";
  thumbnail?: string;
  hash?: string;
  error?: string;
}

const MAX_SIZES = {
  image: 15 * 1024 * 1024,
  video: 150 * 1024 * 1024, // MVP 80MB requested, limit set higher but checked
  pdf: 30 * 1024 * 1024,
};

export default function FileUploader({
  patientId,
  sessionId,
  onUploadComplete,
  allowedTypes = ["image", "video", "pdf"],
}: FileUploaderProps) {
  const { profile } = useAuth();
  const [uploads, setUploads] = useState<UploadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Helpers ---

  const calculateHash = async (file: File): Promise<string> => {
    const buffer = await file.arrayBuffer();
    const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
  };

  const generateVideoThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.src = objectUrl;
      video.currentTime = 1;
      video.onloadeddata = () => {
        if (video.readyState >= 2) video.currentTime = 1;
      };
      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth / 4;
        canvas.height = video.videoHeight / 4;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL("image/webp", 0.7));
      };
      video.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve("");
      };
    });
  };

  const _generatePdfThumbnail = async (_file: File): Promise<string> => {
    // requires pdf.js, using fallback icon for now to keep code dependency-free in this snippet
    return "";
  };

  const generateImageThumbnail = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = objectUrl;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const scale = 200 / Math.max(img.width, img.height);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        resolve(canvas.toDataURL("image/webp", 0.8));
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve("");
      };
    });
  };

  const processUpload = async (uploadId: string, file: File) => {
    try {
      // 1. Hash Calculation
      setUploads((prev) =>
        prev.map((u) => (u.id === uploadId ? { ...u, status: "hashing", progress: 10 } : u))
      );
      const hash = await calculateHash(file);

      // 2. Thumbnail Generation
      setUploads((prev) =>
        prev.map((u) =>
          u.id === uploadId ? { ...u, status: "generating_thumb", progress: 20, hash } : u
        )
      );
      let thumbnail = "";
      if (file.type.startsWith("video/")) thumbnail = await generateVideoThumbnail(file);
      else if (file.type.startsWith("image/")) thumbnail = await generateImageThumbnail(file);
      // else if (pdf) ...

      // 3. Upload Main File
      setUploads((prev) =>
        prev.map((u) =>
          u.id === uploadId ? { ...u, status: "uploading", progress: 30, thumbnail } : u
        )
      );

      if (!profile?.clinicId) {
        throw new Error("Perfil da clínica indisponível para upload.");
      }

      setUploads((prev) => prev.map((u) => (u.id === uploadId ? { ...u, progress: 90 } : u)));

      const assetData = await storageService.uploadClinicalAsset({
        file,
        filename: file.name,
        mimeType: file.type,
        clinicId: profile.clinicId,
        patientId,
        sessionId,
        hash,
        thumbnailDataUrl: thumbnail,
        metadata: { originalName: file.name },
      });

      setUploads((prev) =>
        prev.map((u) => (u.id === uploadId ? { ...u, status: "completed", progress: 100 } : u))
      );
      if (onUploadComplete) onUploadComplete(assetData);
    } catch (error: any) {
      setUploads((prev) =>
        prev.map((u) => (u.id === uploadId ? { ...u, status: "error", error: error.message } : u))
      );
    }
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;

    Array.from(files).forEach((file) => {
      let type: "image" | "video" | "pdf" | undefined;
      if (file.type.startsWith("image/")) type = "image";
      else if (file.type.startsWith("video/")) type = "video";
      else if (file.type === "application/pdf") type = "pdf";

      const id = uuidv4();

      if (!type || !allowedTypes.includes(type)) {
        setUploads((prev) => [
          ...prev,
          { id, file, progress: 0, status: "error", error: `Tipo não permitido: ${file.name}` },
        ]);
        return;
      }

      if (file.size > MAX_SIZES[type]) {
        const maxMb = Math.round(MAX_SIZES[type] / 1024 / 1024);
        setUploads((prev) => [
          ...prev,
          {
            id,
            file,
            progress: 0,
            status: "error",
            error: `Arquivo muito grande (máx ${maxMb}MB): ${file.name}`,
          },
        ]);
        return;
      }

      setUploads((prev) => [...prev, { id, file, progress: 0, status: "hashing" }]);
      processUpload(id, file);
    });
  };

  return (
    <div className="w-full space-y-4">
      <div
        className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center transition-colors cursor-pointer ${isDragging ? "border-primary bg-primary/5" : "border-slate-300 hover:border-slate-400 bg-slate-50"}`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
          <UploadCloudIcon className="w-6 h-6 text-primary" />
        </div>
        <p className="text-sm font-semibold text-slate-700">Clique ou arraste arquivos aqui</p>
        <p className="text-xs text-slate-500 mt-1">JPG, PNG, MP4, PDF (Máx 150MB)</p>
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple
          accept="image/*,video/*,application/pdf"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* List */}
      <div className="space-y-2">
        {uploads.map((u) => (
          <div
            key={u.id}
            className="bg-white border border-slate-200 rounded-xl p-3 flex items-center gap-3 shadow-sm relative overflow-hidden"
          >
            {/* Progress Bar Background */}
            <div
              className={`absolute left-0 top-0 bottom-0 bg-primary/5 transition-all duration-300 z-0`}
              style={{ width: `${u.progress}%` }}
            ></div>

            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center z-10 shrink-0 overflow-hidden">
              {u.thumbnail ? (
                <img src={u.thumbnail} className="w-full h-full object-cover" />
              ) : u.file.type.includes("pdf") ? (
                <FileTextIcon className="w-5 h-5 text-red-500" />
              ) : u.file.type.includes("video") ? (
                <VideoIcon className="w-5 h-5 text-blue-500" />
              ) : (
                <UploadCloudIcon className="w-5 h-5 text-slate-400" />
              )}
            </div>

            <div className="flex-1 min-w-0 z-10">
              <div className="flex justify-between items-center mb-1">
                <p className="text-sm font-medium text-slate-900 truncate">{u.file.name}</p>
                <span className="text-xs font-bold text-slate-500">
                  {u.status === "completed"
                    ? "100%"
                    : u.status === "error"
                      ? "Erro"
                      : `${u.progress}%`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${u.status === "error" ? "bg-red-500" : u.status === "completed" ? "bg-emerald-500" : "bg-primary"}`}
                    style={{ width: `${u.progress}%` }}
                  ></div>
                </div>
                {u.status === "error" && u.error ? (
                  <span
                    className="text-[10px] text-red-500 font-medium min-w-[60px] text-right truncate max-w-[120px]"
                    title={u.error}
                  >
                    {u.error}
                  </span>
                ) : (
                  <span className="text-[10px] uppercase text-slate-400 font-bold min-w-[60px] text-right">
                    {u.status === "hashing"
                      ? "Validando"
                      : u.status === "generating_thumb"
                        ? "Processando"
                        : u.status === "uploading"
                          ? "Enviando"
                          : u.status === "completed"
                            ? "Pronto"
                            : "Falha"}
                  </span>
                )}
              </div>
            </div>

            {u.status === "completed" ? (
              <CheckCircleIcon className="w-5 h-5 text-emerald-500 z-10" />
            ) : u.status === "error" ? (
              <button
                onClick={() => setUploads((prev) => prev.filter((x) => x.id !== u.id))}
                className="text-red-400 hover:text-red-600 z-10"
                title={u.error || "Erro"}
              >
                <XIcon className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setUploads((prev) => prev.filter((x) => x.id !== u.id))}
                className="text-slate-400 hover:text-red-500 z-10"
              >
                <XIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
