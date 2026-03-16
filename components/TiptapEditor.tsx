"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List, ListOrdered, Heading2, Undo, Redo } from "lucide-react";
import { useEffect } from "react";

interface TiptapEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export default function TiptapEditor({ value, onChange, disabled }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Rédigez votre article..." }),
    ],
    content: value,
    editable: !disabled,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  useEffect(() => {
    if (editor && value === "") editor.commands.clearContent();
  }, [value, editor]);

  if (!editor) return null;

  const btn = (action: () => boolean, isActive: boolean, icon: React.ReactNode) => (
    <button
      type="button"
      onMouseDown={(e) => { e.preventDefault(); action(); }}
      className={`p-1.5 rounded hover:bg-gray-200 transition-colors ${isActive ? "bg-gray-200 text-[#074020]" : "text-gray-600"}`}
    >
      {icon}
    </button>
  );

  return (
    <div className={`mt-1 border rounded-xl overflow-hidden ${disabled ? "opacity-60 pointer-events-none" : "border-gray-200 focus-within:border-[#074020] focus-within:ring-2 focus-within:ring-[#074020]/20"}`}>
      <div className="flex flex-wrap gap-1 p-2 border-b border-gray-200 bg-gray-50">
        {btn(() => editor.chain().focus().toggleBold().run(), editor.isActive("bold"), <Bold className="w-4 h-4" />)}
        {btn(() => editor.chain().focus().toggleItalic().run(), editor.isActive("italic"), <Italic className="w-4 h-4" />)}
        {btn(() => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive("heading", { level: 2 }), <Heading2 className="w-4 h-4" />)}
        {btn(() => editor.chain().focus().toggleBulletList().run(), editor.isActive("bulletList"), <List className="w-4 h-4" />)}
        {btn(() => editor.chain().focus().toggleOrderedList().run(), editor.isActive("orderedList"), <ListOrdered className="w-4 h-4" />)}
        <div className="w-px bg-gray-300 mx-1" />
        {btn(() => editor.chain().focus().undo().run(), false, <Undo className="w-4 h-4" />)}
        {btn(() => editor.chain().focus().redo().run(), false, <Redo className="w-4 h-4" />)}
      </div>
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-3 min-h-[200px] focus:outline-none"
      />
    </div>
  );
}
