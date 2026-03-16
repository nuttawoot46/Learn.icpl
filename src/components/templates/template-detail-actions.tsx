import { useTransition } from "react";
import { useNavigate } from "react-router";
import { deleteTemplate, updateTemplate } from "@/lib/actions/templates";
import { Trash2 } from "lucide-react";

export function TemplateDetailActions({
  templateId,
  isActive,
  basePath = "/manager/templates",
}: {
  templateId: string;
  isActive: boolean;
  basePath?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const navigate = useNavigate();

  function handleDelete() {
    if (!confirm("ต้องการลบเทมเพลตนี้หรือไม่?")) return;
    startTransition(async () => {
      await deleteTemplate(templateId);
      navigate(basePath);
    });
  }

  function handleToggleActive() {
    startTransition(async () => {
      await updateTemplate(templateId, {
        title: "",
        jobTitle: "",
        isActive: !isActive,
      });
    });
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleDelete}
        disabled={isPending}
        className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
        title="ลบเทมเพลต"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );
}
