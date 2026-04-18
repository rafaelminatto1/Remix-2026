/**
 * DocumentScanner — OCR de documentos médicos
 *
 * Digitaliza receitas, laudos, encaminhamentos e exames em papel.
 * Usa Gemini Vision via Cloud Functions como principal e
 * Google Cloud Vision API como alternativa.
 */

import type React from "react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { vision } from "../services/vision";
import { CameraIcon, CheckCircleIcon, CopyIcon, SparklesIcon, XIcon } from "./Icons";

interface DocumentScannerProps {
  onExtracted?: (text: string, fields: Record<string, any>) => void;
  onClose?: () => void;
  compact?: boolean;
}

export default function DocumentScanner({
  onExtracted,
  onClose,
  compact = false,
}: DocumentScannerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string; structured: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleScan = async () => {
    if (!file) return;
    setLoading(true);
    try {
      // Usa Gemini Vision (sem custo extra, usa chave já configurada)
      const res = await vision.ocrWithGemini(file);
      setResult(res);

      // Tenta parsear os campos estruturados
      let fields: Record<string, any> = {};
      try {
        fields = JSON.parse(res.structured);
      } catch {
        fields = {};
      }

      onExtracted?.(res.text, fields);
      toast.success("Documento digitalizado com sucesso!");
    } catch (err: any) {
      toast.error(`Erro ao digitalizar: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyText = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.text);
    toast.success("Texto copiado!");
  };

  const formatStructured = (raw: string): string => {
    try {
      const obj = JSON.parse(raw);
      return Object.entries(obj)
        .filter(([, v]) => v && (Array.isArray(v) ? (v as any[]).length > 0 : true))
        .map(([k, v]) => `**${k}:** ${Array.isArray(v) ? (v as any[]).join(", ") : v}`)
        .join("\n");
    } catch {
      return raw;
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={handleFile}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 border border-violet-200 bg-violet-50 px-3 py-1.5 rounded-lg hover:bg-violet-100 transition-colors disabled:opacity-50"
        >
          <CameraIcon className="w-3.5 h-3.5" />
          {file ? `${file.name.slice(0, 20)}...` : "Escanear Documento"}
        </button>
        {file && !result && (
          <button
            type="button"
            onClick={handleScan}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-bold text-white bg-violet-600 px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                Lendo...
              </>
            ) : (
              <>
                <SparklesIcon className="w-3.5 h-3.5" /> Extrair Texto
              </>
            )}
          </button>
        )}
        {result && (
          <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircleIcon className="w-3.5 h-3.5" /> Extraído
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-violet-50 to-indigo-50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white">
            <CameraIcon className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Scanner de Documentos</h3>
            <p className="text-[10px] text-slate-500">
              Digitaliza receitas, laudos e exames com Gemini AI
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-5 space-y-4">
        {/* Upload area */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className={`
                        border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all
                        ${preview ? "border-violet-300 bg-violet-50/30" : "border-slate-200 hover:border-violet-300 hover:bg-violet-50/20"}
                    `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="hidden"
            onChange={handleFile}
          />
          {preview ? (
            <div className="flex flex-col items-center gap-2">
              <img
                src={preview}
                alt="Documento"
                className="max-h-40 rounded-lg shadow object-contain border border-slate-200"
              />
              <p className="text-xs text-violet-600 font-medium">{file?.name}</p>
              <p className="text-[10px] text-slate-400">Clique para trocar o arquivo</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-400">
              <CameraIcon className="w-8 h-8 opacity-40" />
              <p className="text-sm font-medium">Clique para selecionar</p>
              <p className="text-xs">Foto de receita, laudo, exame ou PDF</p>
            </div>
          )}
        </div>

        {/* Botão de scan */}
        {file && !result && (
          <button
            onClick={handleScan}
            disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50 shadow-sm"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />{" "}
                Analisando documento...
              </>
            ) : (
              <>
                <SparklesIcon className="w-4 h-4" /> Extrair Texto com Gemini AI
              </>
            )}
          </button>
        )}

        {/* Resultado */}
        {result && (
          <div className="space-y-3">
            {/* Campos estruturados */}
            {result.structured && result.structured !== result.text && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-bold text-emerald-700">Campos Identificados</span>
                </div>
                <div className="text-xs text-slate-700 space-y-1">
                  {formatStructured(result.structured)
                    .split("\n")
                    .map((line, i) => (
                      <p
                        key={i}
                        dangerouslySetInnerHTML={{
                          __html: line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>"),
                        }}
                      />
                    ))}
                </div>
              </div>
            )}

            {/* Texto completo */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-600">Texto Extraído</span>
                <button
                  onClick={copyText}
                  className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-xs"
                >
                  <CopyIcon className="w-3.5 h-3.5" /> Copiar
                </button>
              </div>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                {result.text}
              </pre>
            </div>

            {/* Botão para novo scan */}
            <button
              onClick={() => {
                setFile(null);
                setPreview(null);
                setResult(null);
              }}
              className="w-full py-2 text-xs font-semibold text-slate-500 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
            >
              Digitalizar outro documento
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
