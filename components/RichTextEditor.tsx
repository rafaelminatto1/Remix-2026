'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const modules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    ['link', 'clean']
  ],
};

const formats = [
  'header',
  'bold', 'italic', 'underline', 'strike',
  'list', 'bullet',
  'link'
];

export default function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  return (
    <div className="rich-text-editor-container h-full flex flex-col">
      <ReactQuill 
        theme="snow" 
        value={value} 
        onChange={onChange} 
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        className="flex-1 flex flex-col h-full"
      />
      <style>{`
        .rich-text-editor-container .quill {
          display: flex;
          flex-direction: column;
          height: 100%;
        }
        .rich-text-editor-container .ql-toolbar {
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
          border-color: #e2e8f0;
          background-color: #f8fafc;
        }
        .rich-text-editor-container .ql-container {
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
          border-color: #e2e8f0;
          flex: 1;
          display: flex;
          flex-direction: column;
          background-color: #ffffff;
          color: #0f172a;
          font-family: inherit;
          font-size: 1rem;
        }
        .rich-text-editor-container .ql-editor {
          flex: 1;
          overflow-y: auto;
          padding: 1.5rem;
        }
        .rich-text-editor-container .ql-editor.ql-blank::before {
          color: #94a3b8;
          font-style: normal;
        }
        .rich-text-editor-container .ql-snow .ql-stroke {
          stroke: #475569;
        }
        .rich-text-editor-container .ql-snow .ql-fill {
          fill: #475569;
        }
        .rich-text-editor-container .ql-snow .ql-picker {
          color: #475569;
        }
        .rich-text-editor-container .ql-snow.ql-toolbar button:hover .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar button:hover .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar button:focus .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar button:focus .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar button.ql-active .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar button.ql-active .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item:hover .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-stroke,
        .rich-text-editor-container .ql-snow.ql-toolbar button:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar button:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar button:focus .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar button:focus .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar button.ql-active .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar button.ql-active .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item:hover .ql-stroke-miter,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-stroke-miter,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-stroke-miter {
          stroke: #2563eb;
        }
        .rich-text-editor-container .ql-snow.ql-toolbar button:hover .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar button:hover .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar button:focus .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar button:focus .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar button.ql-active .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar button.ql-active .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label:hover .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label:hover .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label.ql-active .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item:hover .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item:hover .ql-fill,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item.ql-selected .ql-fill,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item.ql-selected .ql-fill {
          fill: #2563eb;
        }
        .rich-text-editor-container .ql-snow.ql-toolbar button:hover,
        .rich-text-editor-container .ql-snow .ql-toolbar button:hover,
        .rich-text-editor-container .ql-snow.ql-toolbar button:focus,
        .rich-text-editor-container .ql-snow .ql-toolbar button:focus,
        .rich-text-editor-container .ql-snow.ql-toolbar button.ql-active,
        .rich-text-editor-container .ql-snow .ql-toolbar button.ql-active,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label:hover,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label:hover,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-label.ql-active,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-label.ql-active,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item:hover,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item:hover,
        .rich-text-editor-container .ql-snow.ql-toolbar .ql-picker-item.ql-selected,
        .rich-text-editor-container .ql-snow .ql-toolbar .ql-picker-item.ql-selected {
          color: #2563eb;
        }
      `}</style>
    </div>
  );
}
