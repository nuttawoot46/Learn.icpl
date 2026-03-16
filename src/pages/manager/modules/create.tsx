import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { supabase } from "@/lib/supabase";
import { CreateModuleForm } from "@/components/manager/create-module-form";
import { ChevronRight } from "lucide-react";

export default function CreateModulePage() {
  const { data: tracks, isLoading } = useQuery({
    queryKey: ["tracks-for-module-create"],
    queryFn: async () => {
      const { data } = await supabase
        .from("training_tracks")
        .select("id, title, description")
        .order("created_at");
      return data || [];
    },
  });

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="loader" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 page-enter">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-sm font-medium text-slate-500 mb-6">
        <Link to="/manager" className="hover:text-[#004F9F]">
          Manager
        </Link>
        <ChevronRight className="w-4 h-4" />
        <span className="text-slate-900 font-semibold">New Training Module</span>
      </nav>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div className="space-y-1">
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Create Training Module
          </h2>
          <p className="text-slate-500">
            Define the core content and requirements for this new learning task.
          </p>
        </div>
      </div>

      <CreateModuleForm tracks={tracks || []} />
    </div>
  );
}
