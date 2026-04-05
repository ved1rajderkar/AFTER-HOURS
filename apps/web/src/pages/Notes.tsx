import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Plus, ArrowLeft, Trash2, Edit2, Save, X } from "lucide-react";
import { useCollabStore } from "../store/collabStore";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface Note {
  _id: string;
  title: string;
  content: string;
  yjsDocId: string;
  meetingId?: string;
  channelId?: string;
  createdBy: string;
  collaborators: string[];
  createdAt: string;
  updatedAt: string;
}

export default function NotesPage() {
  const navigate = useNavigate();
  const { notes, setNotes, activeNote, setActiveNote, addNote, updateNote, removeNote } = useCollabStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await fetch(`${API_URL}/api/notes`);
        if (res.ok) {
          const data = await res.json();
          setNotes(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch notes:", err);
      }
      setIsLoading(false);
    };
    fetchNotes();
  }, [setNotes]);

  const createNote = async () => {
    if (!newTitle.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.trim() }),
      });
      if (res.ok) {
        const note = await res.json();
        addNote(note);
        setNewTitle("");
        setShowCreate(false);
      }
    } catch (err) {
      console.error("Failed to create note:", err);
    }
  };

  const deleteNote = async (noteId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/notes/${noteId}`, { method: "DELETE" });
      if (res.ok) {
        removeNote(noteId);
        if (activeNote === noteId) setActiveNote(null);
      }
    } catch (err) {
      console.error("Failed to delete note:", err);
    }
  };

  const saveEdit = async (noteId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/notes/${noteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editContent }),
      });
      if (res.ok) {
        updateNote(noteId, { content: editContent });
        setEditingId(null);
      }
    } catch (err) {
      console.error("Failed to save note:", err);
    }
  };

  const activeNoteData = notes.find((n: Note) => n._id === activeNote);

  return (
    <div className="flex h-screen bg-slate-950 text-white">
      <div className="flex w-80 flex-col border-r border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/dashboard")} className="text-slate-400 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h2 className="font-semibold">Notes</h2>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="rounded-lg bg-cyan-600 p-1.5 text-white transition hover:bg-cyan-500"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {showCreate && (
          <div className="border-b border-slate-700 p-3">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              autoFocus
              onKeyDown={(e) => e.key === "Enter" && createNote()}
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={createNote}
                disabled={!newTitle.trim()}
                className="flex-1 rounded-lg bg-cyan-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-cyan-500 disabled:opacity-50"
              >
                Create
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {isLoading ? (
            <p className="px-3 text-sm text-slate-500">Loading...</p>
          ) : notes.length === 0 ? (
            <p className="px-3 text-sm text-slate-500">No notes yet. Create one!</p>
          ) : (
            notes.map((note: Note) => (
              <button
                key={note._id}
                onClick={() => setActiveNote(note._id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                  activeNote === note._id
                    ? "bg-slate-700 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{note.title}</p>
                  <p className="truncate text-xs text-slate-500">
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteNote(note._id);
                  }}
                  className="shrink-0 text-slate-500 transition hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {activeNoteData ? (
          <>
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="text-lg font-semibold">{activeNoteData.title}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Last updated {new Date(activeNoteData.updatedAt).toLocaleString()}
              </p>
            </div>
            <div className="flex-1 p-6">
              {editingId === activeNoteData._id ? (
                <div className="space-y-3">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="w-full rounded-lg border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-white focus:border-cyan-500 focus:outline-none"
                    rows={20}
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveEdit(activeNoteData._id)}
                      className="flex items-center gap-1.5 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-500"
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-700"
                    >
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="whitespace-pre-wrap rounded-lg border border-slate-700/50 bg-slate-800/30 px-4 py-3 text-sm text-slate-300">
                    {activeNoteData.content || (
                      <span className="text-slate-500">No content yet. Click edit to start writing.</span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setEditingId(activeNoteData._id);
                      setEditContent(activeNoteData.content);
                    }}
                    className="mt-3 flex items-center gap-1.5 rounded-lg bg-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-600"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center">
              <FileText className="mx-auto mb-4 h-12 w-12 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400">Select a note</h3>
              <p className="mt-1 text-sm text-slate-500">Choose a note from the sidebar or create a new one</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
