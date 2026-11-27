'use client';

import React, { useRef } from 'react';
import { Box, Button, Typography } from '@mui/material';
import ReactQuill from 'react-quill-new';

export interface EmailTemplateVariable {
  key: string;
  label: string;
}

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  variables?: EmailTemplateVariable[];
  placeholder?: string;
}

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    [{ size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    [{ color: [] }, { background: [] }],
    ['blockquote', 'link'],
    ['clean'],
  ],
};

const formats = [
  'header',
  'size',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'indent',
  'align',
  'color',
  'background',
  'blockquote',
  'link',
];

export default function RichTextEditor({
  value,
  onChange,
  variables = [],
  placeholder = 'Soạn nội dung...',
}: RichTextEditorProps) {
  const editorRef = useRef<ReactQuill | null>(null);

  const insertVariable = (key: string) => {
    const editor = editorRef.current?.getEditor();
    if (!editor) return;
    const token = `{{${key}}}`;
    const selection = editor.getSelection(true);
    const index = selection?.index ?? Math.max(0, editor.getLength() - 1);
    editor.insertText(index, token, 'user');
    editor.setSelection(index + token.length, 0, 'user');
  };

  return (
    <Box>
      <Box
        sx={{
          '& .ql-toolbar.ql-snow': { borderColor: '#E4E4E7', borderRadius: '8px 8px 0 0' },
          '& .ql-container.ql-snow': { borderColor: '#E4E4E7', borderRadius: '0 0 8px 8px' },
          '& .ql-editor': { minHeight: 180, color: '#27272A', fontSize: '0.875rem' },
          '& .ql-editor.ql-blank::before': { color: '#A1A1AA', fontStyle: 'normal' },
        }}
      >
        <ReactQuill
          ref={editorRef}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
        />
      </Box>
      {variables.length > 0 && (
        <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.75 }}>
          <Typography variant="caption" sx={{ color: '#71717A', mr: 0.25 }}>
            Chèn biến:
          </Typography>
          {variables.map((variable) => (
            <Button
              key={variable.key}
              size="small"
              variant="outlined"
              onClick={() => insertVariable(variable.key)}
              sx={{
                minWidth: 0,
                px: 1,
                py: 0.25,
                borderColor: '#E4E4E7',
                color: '#52525B',
                fontSize: '0.6875rem',
                textTransform: 'none',
              }}
            >
              {variable.label}
            </Button>
          ))}
        </Box>
      )}
    </Box>
  );
}
