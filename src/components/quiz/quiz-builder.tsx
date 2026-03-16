import { useState } from "react";
import { FileQuestion, Trash2, ChevronUp, ChevronDown, Check, X, Plus, PlusCircle, CheckCircle } from "lucide-react";

interface Option {
  text: string;
  isCorrect: boolean;
}

interface Question {
  questionText: string;
  questionType: "multiple_choice" | "true_false";
  explanation: string;
  points: number;
  options: Option[];
}

export function QuizBuilder({
  value,
  onChange,
}: {
  value: Question[];
  onChange: (questions: Question[]) => void;
}) {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  function addQuestion() {
    const newQuestion: Question = {
      questionText: "",
      questionType: "multiple_choice",
      explanation: "",
      points: 1,
      options: [
        { text: "", isCorrect: true },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
        { text: "", isCorrect: false },
      ],
    };
    onChange([...value, newQuestion]);
    setEditingIndex(value.length);
  }

  function addTrueFalse() {
    const newQuestion: Question = {
      questionText: "",
      questionType: "true_false",
      explanation: "",
      points: 1,
      options: [
        { text: "ถูก", isCorrect: true },
        { text: "ผิด", isCorrect: false },
      ],
    };
    onChange([...value, newQuestion]);
    setEditingIndex(value.length);
  }

  function updateQuestion(index: number, updated: Partial<Question>) {
    const newQuestions = [...value];
    newQuestions[index] = { ...newQuestions[index], ...updated };
    onChange(newQuestions);
  }

  function removeQuestion(index: number) {
    onChange(value.filter((_, i) => i !== index));
    if (editingIndex === index) setEditingIndex(null);
  }

  function updateOption(qIndex: number, oIndex: number, text: string) {
    const q = value[qIndex];
    const newOptions = [...q.options];
    newOptions[oIndex] = { ...newOptions[oIndex], text };
    updateQuestion(qIndex, { options: newOptions });
  }

  function setCorrectOption(qIndex: number, oIndex: number) {
    const q = value[qIndex];
    const newOptions = q.options.map((opt, i) => ({
      ...opt,
      isCorrect: i === oIndex,
    }));
    updateQuestion(qIndex, { options: newOptions });
  }

  function addOption(qIndex: number) {
    const q = value[qIndex];
    if (q.options.length >= 6) return;
    updateQuestion(qIndex, {
      options: [...q.options, { text: "", isCorrect: false }],
    });
  }

  function removeOption(qIndex: number, oIndex: number) {
    const q = value[qIndex];
    if (q.options.length <= 2) return;
    const newOptions = q.options.filter((_, i) => i !== oIndex);
    if (!newOptions.some((o) => o.isCorrect)) newOptions[0].isCorrect = true;
    updateQuestion(qIndex, { options: newOptions });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
          <FileQuestion className="w-5 h-5 text-[#004F9F]" />
          แบบทดสอบ ({value.length} ข้อ)
        </h3>
      </div>

      {/* Question List */}
      {value.map((q, qi) => (
        <div
          key={qi}
          className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden"
        >
          <div
            className="flex items-center justify-between p-4 cursor-pointer hover:bg-slate-100 transition-colors"
            onClick={() => setEditingIndex(editingIndex === qi ? null : qi)}
          >
            <div className="flex items-center gap-3">
              <span className="bg-[#004F9F] text-white text-xs font-bold rounded-full w-7 h-7 flex items-center justify-center">
                {qi + 1}
              </span>
              <div>
                <p className="text-sm font-semibold truncate max-w-md">
                  {q.questionText || "คำถามใหม่"}
                </p>
                <p className="text-[10px] text-slate-400 uppercase">
                  {q.questionType === "true_false" ? "ถูก/ผิด" : "หลายตัวเลือก"} | {q.points} คะแนน
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeQuestion(qi);
                }}
                className="p-1 text-red-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              {editingIndex === qi ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </div>
          </div>

          {/* Expanded Edit Form */}
          {editingIndex === qi && (
            <div className="px-4 pb-4 space-y-4 border-t border-slate-200 pt-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">คำถาม</label>
                <textarea
                  value={q.questionText}
                  onChange={(e) => updateQuestion(qi, { questionText: e.target.value })}
                  className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-3 text-sm"
                  rows={2}
                  placeholder="พิมพ์คำถาม..."
                />
              </div>

              <div className="flex gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">คะแนน</label>
                  <input
                    type="number"
                    value={q.points}
                    onChange={(e) =>
                      updateQuestion(qi, { points: Math.max(1, parseInt(e.target.value) || 1) })
                    }
                    className="w-20 rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2 text-sm"
                    min={1}
                  />
                </div>
              </div>

              {/* Options */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  ตัวเลือก (เลือกคำตอบที่ถูกต้อง)
                </label>
                <div className="space-y-2">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCorrectOption(qi, oi)}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                          opt.isCorrect
                            ? "border-emerald-500 bg-emerald-500"
                            : "border-slate-300 hover:border-emerald-400"
                        }`}
                      >
                        {opt.isCorrect && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </button>
                      <input
                        value={opt.text}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        className="flex-1 rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2 text-sm"
                        placeholder={`ตัวเลือก ${oi + 1}`}
                        readOnly={q.questionType === "true_false"}
                      />
                      {q.questionType !== "true_false" && q.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(qi, oi)}
                          className="p-1 text-slate-400 hover:text-red-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {q.questionType !== "true_false" && q.options.length < 6 && (
                  <button
                    type="button"
                    onClick={() => addOption(qi)}
                    className="mt-2 text-xs text-[#004F9F] hover:underline font-medium flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    เพิ่มตัวเลือก
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  คำอธิบาย (แสดงหลังตอบ)
                </label>
                <input
                  value={q.explanation}
                  onChange={(e) => updateQuestion(qi, { explanation: e.target.value })}
                  className="w-full rounded-lg border-slate-200 bg-white focus:border-[#004F9F] focus:ring-[#004F9F] p-2 text-sm"
                  placeholder="อธิบายเพิ่มเติม (ไม่บังคับ)"
                />
              </div>
            </div>
          )}
        </div>
      ))}

      {/* Add Question Buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={addQuestion}
          className="flex-1 border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-[#004F9F]/50 hover:bg-[#004F9F]/5 transition-all"
        >
          <PlusCircle className="w-6 h-6 text-slate-400 mx-auto mb-1" />
          <span className="text-xs font-bold text-slate-500">หลายตัวเลือก</span>
        </button>
        <button
          type="button"
          onClick={addTrueFalse}
          className="flex-1 border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:border-[#004F9F]/50 hover:bg-[#004F9F]/5 transition-all"
        >
          <CheckCircle className="w-6 h-6 text-slate-400 mx-auto mb-1" />
          <span className="text-xs font-bold text-slate-500">ถูก/ผิด</span>
        </button>
      </div>
    </div>
  );
}
