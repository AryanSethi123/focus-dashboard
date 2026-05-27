"use client";

import { useState } from "react";
import { Plus, Trash2, Check } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Progress } from "@/components/ui/Progress";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { genId, todayISO } from "@/lib/utils";
import type { Goal } from "@/types";
import { cn } from "@/lib/utils";

type Priority = Goal["priority"];

/* Priority visual config */
const PRIORITY = {
  high: {
    badge:       "red"    as const,
    label:       "High",
    dot:         "bg-red-400",
    border:      "border-l-red-500/60",
    activePill:  "bg-red-500/12 border-red-500/30 text-red-300",
  },
  medium: {
    badge:       "yellow" as const,
    label:       "Medium",
    dot:         "bg-amber-400",
    border:      "border-l-amber-500/60",
    activePill:  "bg-amber-500/12 border-amber-500/30 text-amber-300",
  },
  low: {
    badge:       "zinc"   as const,
    label:       "Low",
    dot:         "bg-zinc-500",
    border:      "border-l-zinc-600",
    activePill:  "bg-white/[0.06] border-[--border-default] text-[--text-secondary]",
  },
};

export function DailyGoals() {
  const [goals, setGoals] = useLocalStorage<Goal[]>("daily-goals", []);
  const [newText, setNewText] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [showAdd, setShowAdd] = useState(false);

  const today       = todayISO();
  const todayGoals  = goals.filter(g => g.createdAt.startsWith(today));
  const completed   = todayGoals.filter(g => g.completed).length;
  const pct         = todayGoals.length > 0 ? Math.round((completed / todayGoals.length) * 100) : 0;

  const addGoal = () => {
    if (!newText.trim()) return;
    setGoals(prev => [...prev, { id: genId(), text: newText.trim(), completed: false, priority, createdAt: new Date().toISOString() }]);
    setNewText("");
    setShowAdd(false);
  };

  const toggleGoal = (id: string) =>
    setGoals(prev => prev.map(g => g.id === id ? { ...g, completed: !g.completed } : g));

  const removeGoal = (id: string) =>
    setGoals(prev => prev.filter(g => g.id !== id));

  const priorityOrder: Record<Priority, number> = { high: 0, medium: 1, low: 2 };
  const sorted = [...todayGoals].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  return (
    <Card interactive>
      <CardHeader>
        <CardTitle>Daily Goals</CardTitle>
        <div className="flex items-center gap-2">
          {todayGoals.length > 0 && <Badge color="green">{completed}/{todayGoals.length}</Badge>}
          <Button variant="ghost" size="sm" onClick={() => setShowAdd(s => !s)}>
            <Plus className="h-3 w-3" />Add
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-4">
        {/* Progress */}
        {todayGoals.length > 0 && (
          <div className="mb-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[--text-muted]">Completion</span>
              <span className="font-mono text-[11px] text-[--text-secondary]">{pct}%</span>
            </div>
            <Progress value={pct} color="emerald" size="sm" />
          </div>
        )}

        {/* Add form */}
        {showAdd && (
          <div className="mb-5 rounded-[10px] p-4 space-y-3"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-default)" }}>
            <input
              autoFocus
              type="text"
              placeholder="What do you want to accomplish today?"
              value={newText}
              onChange={e => setNewText(e.target.value)}
              onKeyDown={e => e.key === "Enter" && addGoal()}
              className="input-base"
            />
            {/* Priority pills */}
            <div className="flex gap-2">
              {(["high", "medium", "low"] as Priority[]).map(p => {
                const cfg = PRIORITY[p];
                const isActive = priority === p;
                return (
                  <button key={p} onClick={() => setPriority(p)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full px-2.5 py-[5px] text-[10px] font-medium border transition-all",
                      isActive ? cfg.activePill : "border-[--border-subtle] text-[--text-muted] hover:border-[--border-default]"
                    )}>
                    <span className={cn("h-1 w-1 rounded-full", cfg.dot)} />
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addGoal} disabled={!newText.trim()}>Add goal</Button>
              <Button size="sm" variant="ghost" onClick={() => setShowAdd(false)}>Cancel</Button>
            </div>
          </div>
        )}

        {/* Empty state */}
        {todayGoals.length === 0 && !showAdd && (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-2xl" style={{ background: "var(--bg-elevated)" }}>🎯</div>
            <div>
              <p className="text-[13px] font-medium text-[--text-secondary]">No goals yet</p>
              <p className="mt-0.5 text-[11px] text-[--text-muted]">Add your first goal for today</p>
            </div>
          </div>
        )}

        {/* Goal list */}
        <div className="space-y-1.5">
          {sorted.map(goal => {
            const cfg = PRIORITY[goal.priority];
            return (
              <div key={goal.id}
                className={cn(
                  "group flex items-center gap-3 rounded-[9px] border-l-2 pl-3 pr-3 py-3 transition-all duration-150",
                  goal.completed
                    ? "border-l-transparent opacity-50"
                    : cfg.border,
                  "hover:bg-white/[0.025]",
                )}
                style={{ border: "1px solid var(--border-subtle)", borderLeftWidth: "2px" }}
              >
                {/* Custom checkbox */}
                <button onClick={() => toggleGoal(goal.id)}
                  className={cn(
                    "flex h-[18px] w-[18px] flex-shrink-0 items-center justify-center rounded-[5px] border transition-all duration-150 active:scale-95",
                    goal.completed
                      ? "bg-emerald-500 border-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.25)]"
                      : "border-[--border-strong] hover:border-emerald-500/60"
                  )}>
                  {goal.completed && <Check className="h-2.5 w-2.5 text-white" strokeWidth={3} />}
                </button>

                {/* Text */}
                <p className={cn("flex-1 text-[13px] transition-all", goal.completed ? "line-through text-[--text-muted]" : "text-[--text-primary]")}>
                  {goal.text}
                </p>

                {/* Badge (desktop) */}
                <Badge color={cfg.badge} className="hidden sm:inline-flex">
                  <span className={cn("h-1 w-1 rounded-full", cfg.dot)} />
                  {cfg.label}
                </Badge>

                {/* Delete */}
                <button onClick={() => removeGoal(goal.id)}
                  className="opacity-0 group-hover:opacity-100 text-[--text-disabled] hover:text-red-400 transition-all ml-1">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
