"use client";

import { useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const execFormat = (tag: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const selected = value.substring(start, end);
    const before = value.substring(0, start);
    const after = value.substring(end);
    let replacement = "";
    if (tag === "bold") replacement = `**${selected}**`;
    else if (tag === "italic") replacement = `_${selected}_`;
    else if (tag === "underline") replacement = `__${selected}__`;
    else if (tag === "ul") replacement = `\n• ${selected}`;
    else if (tag === "ol") replacement = `\n1. ${selected}`;
    else if (tag === "h3") replacement = `\n### ${selected}`;
    onChange(before + replacement + after);
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + replacement.length, start + replacement.length);
    }, 0);
  };

  const ToolbarBtn = ({ label, tag, title }: { label: string; tag: string; title: string }) => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        execFormat(tag);
      }}
      className="px-2 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors border border-transparent hover:border-slate-200"
    >
      {label}
    </button>
  );

  return (
    <div className="rich-text-editor-container h-full flex flex-col border border-slate-200 rounded-lg overflow-hidden">
      <div className="flex items-center gap-1 px-2 py-1.5 bg-slate-50 border-b border-slate-200 flex-wrap">
        <ToolbarBtn label="H3" tag="h3" title="Título" />
        <span className="text-slate-300">|</span>
        <ToolbarBtn label="N" tag="bold" title="Negrito (**texto**)" />
        <ToolbarBtn label="I" tag="italic" title="Itálico (_texto_)" />
        <ToolbarBtn label="S" tag="underline" title="Sublinhado (__texto__)" />
        <span className="text-slate-300">|</span>
        <ToolbarBtn label="• Lista" tag="ul" title="Lista com marcadores" />
        <ToolbarBtn label="1. Lista" tag="ol" title="Lista numerada" />
      </div>
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 resize-none p-4 text-sm text-slate-800 bg-white outline-none leading-relaxed min-h-[180px]"
      />
    </div>
  );
}
