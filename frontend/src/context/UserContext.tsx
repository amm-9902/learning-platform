import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import api from "../api/client";
import type { Enrollment, User } from "../types";
import { useAuth } from "./AuthContext";

type UserContextType = {
  user: User | null;
  ready: boolean;
  credits: number;
  enrollments: Enrollment[];
  addCredits: (amount: number) => void;
  spendCredits: (amount: number) => boolean;
  refreshEnrollments: () => Promise<void>;
  isEnrolled: (courseId: string) => boolean;
  getEnrollment: (courseId: string) => Enrollment | undefined;
};

const UserContext = createContext<UserContextType | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const { user: authUser, updateUserCredits } = useAuth();
  const [ready, setReady] = useState(false);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [localCredits, setLocalCredits] = useState(() => {
    const stored = localStorage.getItem("lumina_credits");
    return stored ? Number(stored) : 0;
  });

  const user = authUser;
  const credits = authUser?.credits ?? localCredits;

  const persistCredits = (value: number) => {
    localStorage.setItem("lumina_credits", String(value));
    return value;
  };

  const addCredits = (amount: number) => {
    if (authUser) {
      updateUserCredits(authUser.credits + amount);
      return;
    }

    setLocalCredits((prev) => persistCredits(prev + amount));
  };

  const spendCredits = (amount: number) => {
    if (credits < amount) return false;
    addCredits(-amount);
    return true;
  };

  const refreshEnrollments = useCallback(async () => {
    if (!user) {
      setEnrollments([]);
      return;
    }

    try {
      const { data } = await api.get(`/users/${user.id}`);
      setEnrollments(data.enrollments ?? []);
    } catch (error) {
      console.error(error);
      setEnrollments([]);
    }
  }, [user]);

  useEffect(() => {
    if (!user) {
      setEnrollments([]);
      setReady(true);
      return;
    }

    setReady(false);
    refreshEnrollments().finally(() => setReady(true));
  }, [user, refreshEnrollments]);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem("lumina_credits", String(user.credits));
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      ready,
      credits,
      enrollments,
      addCredits,
      spendCredits,
      refreshEnrollments,
      isEnrolled: (courseId: string) =>
        enrollments.some((enrollment) => enrollment.courseId === courseId),
      getEnrollment: (courseId: string) =>
        enrollments.find((enrollment) => enrollment.courseId === courseId),
    }),
    [user, ready, credits, enrollments, refreshEnrollments],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) throw new Error("useUser must be used within UserProvider");
  return context;
}
