'use client';

/**
 * RichTextEditor Component
 * Rich Text Editor สำหรับเขียนบทความโดยใช้ Tiptap
 * รองรับ: Headings, Bold, Italic, Links, Lists, Code blocks, Images, YouTube embeds
 */

import React, { useMemo } from 'react';
import { useEditor, EditorContent, Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Youtube from '@tiptap/extension-youtube';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { common, createLowlight } from 'lowlight';
import { cn } from '@/lib/utils';

// สร้าง lowlight instance สำหรับ syntax highlighting
const lowlight = createLowlight(common);

/**
 * Props สำหรับ RichTextEditor
 */
export interface RichTextEditorProps {
  /** เนื้อหา HTML ปัจจุบัน */
  content: string;
  /** Callback เมื่อเนื้อหาเปลี่ยนแปลง */
  onChange: (_html: string) => void;
  /** แสดงในโหมดอ่านอย่างเดียว */
  readOnly?: boolean;
  /** ข้อความ placeholder */
  placeholder?: string;
  /** CSS classes เพิ่มเติม */
  className?: string;
  /** แสดงแค่ toolbar (ไม่มี editor) */
  toolbarOnly?: boolean;
  /** Editor instance ที่จะใช้ (ถ้ามี) */
  editor?: Editor | null;
}

/**
 * ฟังก์ชันสำหรับ set link
 */
const setLink = (editor: Editor) => {
  const previousUrl = editor.getAttributes('link').href;
  const url = window.prompt('ใส่ URL:', previousUrl);

  // ถ้ายกเลิกจะไม่ทำอะไร
  if (url === null) {
    return;
  }

  // ถ้าใส่ค่าว่างจะลบ link
  if (url === '') {
    editor.chain().focus().extendMarkRange('link').unsetLink().run();
    return;
  }

  // ใส่ link ใหม่
  editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
};

/**
 * ฟังก์ชันสำหรับ set image
 */
const setImage = (editor: Editor) => {
  const url = window.prompt('ใส่ URL รูปภาพ:');
  if (url) {
    editor.chain().focus().setImage({ src: url }).run();
  }
};

/**
 * ฟังก์ชันสำหรับ set YouTube video
 */
const setYoutubeVideo = (editor: Editor) => {
  const url = window.prompt('ใส่ URL วิดีโอ YouTube:');
  if (url) {
    editor.chain().focus().setYoutubeVideo({ src: url }).run();
  }
};

/**
 * สร้าง editor extensions
 */
function createExtensions() {
  return [
    // Starter kit พร้อมฟีเจอร์พื้นฐาน
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3],
      },
      codeBlock: false, // ใช้ CodeBlockLowlight แทน
    }),
    // Link extension
    Link.configure({
      openOnClick: false,
      HTMLAttributes: {
        target: '_blank',
        rel: 'noopener noreferrer',
      },
    }),
    // Image extension
    Image.configure({
      HTMLAttributes: {
        class: 'rounded-lg max-w-full h-auto',
      },
    }),
    // YouTube embed extension
    Youtube.configure({
      controls: true,
      nocookie: true,
      HTMLAttributes: {
        class: 'rounded-lg my-4',
      },
    }),
    // Code block พร้อม syntax highlighting
    CodeBlockLowlight.configure({
      lowlight,
      HTMLAttributes: {
        class: 'rounded-lg bg-gray-900 text-gray-100 p-4 font-mono text-sm overflow-x-auto',
      },
    }),
  ];
}

/**
 * Toolbar Button Component
 */
interface ToolbarButtonProps {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}

function ToolbarButton({ onClick, isActive, disabled, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'p-2 rounded-lg transition-colors',
        'hover:bg-gray-100',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        isActive && 'bg-primary-100 text-primary-600'
      )}
    >
      {children}
    </button>
  );
}

/**
 * Divider Component สำหรับแยกกลุ่ม toolbar
 */
function ToolbarDivider() {
  return <div className="w-px h-6 bg-gray-200 mx-1" />;
}

/**
 * Toolbar Component
 */
interface ToolbarProps {
  editor: Editor | null;
}

function Toolbar({ editor }: ToolbarProps) {
  // ถ้าไม่มี editor จะไม่แสดง toolbar
  if (!editor) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 bg-gray-50 rounded-t-lg">
      {/* Text Formatting */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBold().run()}
        isActive={editor.isActive('bold')}
        title="ตัวหนา (Ctrl+B)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleItalic().run()}
        isActive={editor.isActive('italic')}
        title="ตัวเอียง (Ctrl+I)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 4h4m-2 0v16m-4 0h8" transform="skewX(-10)" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleStrike().run()}
        isActive={editor.isActive('strike')}
        title="ขีดทับ"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.5 12h-15m11.667-4H6.5a3 3 0 100 6h7a3 3 0 110 6H5.5" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Headings */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        isActive={editor.isActive('heading', { level: 1 })}
        title="หัวข้อ 1"
      >
        <span className="font-bold text-sm">H1</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        isActive={editor.isActive('heading', { level: 2 })}
        title="หัวข้อ 2"
      >
        <span className="font-bold text-sm">H2</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        isActive={editor.isActive('heading', { level: 3 })}
        title="หัวข้อ 3"
      >
        <span className="font-bold text-sm">H3</span>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Lists */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        isActive={editor.isActive('bulletList')}
        title="รายการแบบ bullet"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          <circle cx="2" cy="6" r="1" fill="currentColor" />
          <circle cx="2" cy="12" r="1" fill="currentColor" />
          <circle cx="2" cy="18" r="1" fill="currentColor" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        isActive={editor.isActive('orderedList')}
        title="รายการแบบตัวเลข"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          <text x="0" y="8" fontSize="8" fill="currentColor">1</text>
          <text x="0" y="14" fontSize="8" fill="currentColor">2</text>
          <text x="0" y="20" fontSize="8" fill="currentColor">3</text>
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        isActive={editor.isActive('blockquote')}
        title="Blockquote"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Code */}
      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCode().run()}
        isActive={editor.isActive('code')}
        title="Inline code"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        isActive={editor.isActive('codeBlock')}
        title="Code block"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          <rect x="2" y="4" width="20" height="16" rx="2" strokeWidth="2" />
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Link & Media */}
      <ToolbarButton
        onClick={() => setLink(editor)}
        isActive={editor.isActive('link')}
        title="ใส่ลิงก์"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => setImage(editor)}
        title="ใส่รูปภาพ"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => setYoutubeVideo(editor)}
        title="ใส่วิดีโอ YouTube"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
        </svg>
      </ToolbarButton>

      <ToolbarDivider />

      {/* Undo/Redo */}
      <ToolbarButton
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title="เลิกทำ (Ctrl+Z)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
        </svg>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title="ทำซ้ำ (Ctrl+Y)"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2M21 10l-6 6m6-6l-6-6" />
        </svg>
      </ToolbarButton>
    </div>
  );
}

/**
 * RichTextEditor Component
 * Rich text editor สำหรับเขียนบทความ
 */
export default function RichTextEditor({
  content,
  onChange,
  readOnly = false,
  placeholder = 'เริ่มเขียนบทความของคุณ...',
  className,
}: RichTextEditorProps) {
  // สร้าง extensions เพียงครั้งเดียว
  const extensions = useMemo(() => createExtensions(), []);

  // สร้าง editor instance
  const editor = useEditor({
    extensions,
    content,
    editable: !readOnly,
    onUpdate: ({ editor }) => {
      // ส่ง HTML content กลับไปยัง parent
      const html = editor.getHTML();
      onChange(html);
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm sm:prose lg:prose-lg max-w-none',
          'focus:outline-none min-h-[300px] p-4',
          className
        ),
      },
    },
  });

  // ถ้าเป็น readOnly mode จะแสดงแค่ content
  if (readOnly) {
    return (
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div
          className="prose prose-sm sm:prose lg:prose-lg max-w-none p-4"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      {/* Toolbar */}
      <Toolbar editor={editor} />

      {/* Editor */}
      <EditorContent
        editor={editor}
        placeholder={placeholder}
        className="bg-white"
      />
    </div>
  );
}
