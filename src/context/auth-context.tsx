import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

export interface Profile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  role: "employee" | "manager" | "hr_admin";
  job_title: string | null;
  avatar_url: string | null;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (userId: string) => {
    const { data } = await supabase
      .from("profiles")
      .select("id, first_name, last_name, role, job_title, avatar_url")
      .eq("id", userId)
      .single();
    setProfile(data as Profile | null);
  }, []);

  const storeProviderToken = useCallback(
    async (session: Session) => {
      if (!session.provider_token || !session.user) return;
      try {
        let expiresAt: string;
        try {
          const payload = JSON.parse(atob(session.provider_token.split(".")[1]));
          expiresAt = new Date(payload.exp * 1000).toISOString();
        } catch {
          expiresAt = new Date(Date.now() + 3600 * 1000).toISOString();
        }
        await supabase.from("microsoft_tokens").upsert(
          {
            user_id: session.user.id,
            access_token: session.provider_token,
            refresh_token: session.provider_refresh_token || null,
            expires_at: expiresAt,
            scopes:
              "email profile openid Calendars.ReadWrite offline_access",
          },
          { onConflict: "user_id" }
        );
      } catch {
        // Token storage failed — non-critical
      }
    },
    []
  );

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        fetchProfile(u.id);
      }
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        fetchProfile(u.id);
        if (session && session.provider_token) {
          storeProviderToken(session);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile, storeProviderToken]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
