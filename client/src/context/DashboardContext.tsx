import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";
import { loadDashboard, saveDashboard } from "../services/api";
import { useToast } from "@/hooks/use-toast";

export interface WidgetConfig {
  id: string;
  type: "bar" | "line" | "area" | "scatter" | "pie" | "table" | "kpi";
  title: string;
  config: Record<string, any>;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DashboardContextType {
  widgets: WidgetConfig[];
  setWidgets: (widgets: WidgetConfig[]) => void;
  addWidget: (widget: WidgetConfig) => void;
  updateWidget: (id: string, updates: Partial<WidgetConfig>) => void;
  removeWidget: (id: string) => void;
  loadFromServer: () => Promise<void>;
  saveToServer: () => Promise<void>;
  dateFilter: string;
  setDateFilter: (filter: string) => void;
  isLoading: boolean;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const addWidget = useCallback((widget: WidgetConfig) => {
    setWidgets(prev => [...prev, widget]);
  }, []);

  const updateWidget = useCallback((id: string, updates: Partial<WidgetConfig>) => {
    setWidgets(prev => prev.map(w => w.id === id ? { ...w, ...updates } : w));
  }, []);

  const removeWidget = useCallback((id: string) => {
    setWidgets(prev => prev.filter(w => w.id !== id));
  }, []);

  const loadFromServer = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await loadDashboard();
      if (data && data.layout) {
        setWidgets(data.layout as WidgetConfig[]);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dashboard",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const saveToServer = useCallback(async () => {
    setIsLoading(true);
    try {
      await saveDashboard({ name: "Default Dashboard", layout: widgets });
      toast({
        title: "Success",
        description: "Dashboard saved successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save dashboard",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [widgets, toast]);

  return (
    <DashboardContext.Provider value={{
      widgets,
      setWidgets,
      addWidget,
      updateWidget,
      removeWidget,
      loadFromServer,
      saveToServer,
      dateFilter,
      setDateFilter,
      isLoading,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}
