import { useState, useTransition } from "react";
import { addComment, deleteComment } from "@/lib/actions/comments";
import { Send, Trash2, MessageCircle } from "lucide-react";

interface Comment {
  id: string;
  body: string;
  created_at: string;
  is_edited: boolean;
  author_id: string;
  profiles: { first_name: string; last_name: string; avatar_url: string | null } | null;
}

interface CommentThreadProps {
  comments: Comment[];
  parentType: "assignment" | "ojt_submission" | "quiz_attempt" | "evidence";
  parentId: string;
  currentUserId: string;
}

export function CommentThread({ comments, parentType, parentId, currentUserId }: CommentThreadProps) {
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    if (!body.trim()) return;
    startTransition(async () => {
      await addComment({ parentType, parentId, body: body.trim() });
      setBody("");
    });
  };

  const handleDelete = (commentId: string) => {
    startTransition(async () => {
      await deleteComment(commentId);
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
        <MessageCircle className="w-4 h-4 text-[#004F9F]" />
        ความคิดเห็น ({comments.length})
      </h3>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#004F9F]/10 flex items-center justify-center shrink-0">
                {c.profiles?.avatar_url ? (
                  <img src={c.profiles.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
                ) : (
                  <span className="text-[#004F9F] font-bold text-[10px]">
                    {c.profiles?.first_name?.[0]}{c.profiles?.last_name?.[0]}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="bg-slate-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-slate-900">
                      {c.profiles?.first_name} {c.profiles?.last_name}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(c.created_at).toLocaleDateString("th", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </span>
                    {c.is_edited && <span className="text-[10px] text-slate-400">(แก้ไขแล้ว)</span>}
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{c.body}</p>
                </div>
                {c.author_id === currentUserId && (
                  <button
                    onClick={() => handleDelete(c.id)}
                    disabled={isPending}
                    className="text-[10px] text-slate-400 hover:text-red-500 mt-1 flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    ลบ
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 text-center py-4">ยังไม่มีความคิดเห็น</p>
      )}

      {/* Add Comment */}
      <div className="flex gap-2">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
          placeholder="เขียนความคิดเห็น..."
          className="flex-1 rounded-lg border-slate-200 bg-slate-50 text-sm focus:border-[#004F9F] focus:ring-[#004F9F] p-2.5"
          disabled={isPending}
        />
        <button
          onClick={handleSubmit}
          disabled={isPending || !body.trim()}
          className="px-3 py-2 bg-[#004F9F] text-white rounded-lg hover:bg-[#004F9F]/90 transition-colors disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
