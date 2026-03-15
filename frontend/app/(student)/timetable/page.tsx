"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Clock, MapPin, Users } from "lucide-react";
import {
  fetchSemesterTimetable,
  fetchSemesters,
  type SemesterTimetableItem,
  type Semester,
} from "@/lib/api";

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-gray-200 ${className}`} />;
}

const DAY_ORDER = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const DAY_LABEL: Record<string, string> = {
  monday: "Monday", tuesday: "Tuesday", wednesday: "Wednesday",
  thursday: "Thursday", friday: "Friday", saturday: "Saturday",
};

const examTypeBadge: Record<string, string> = {
  monday: "bg-blue-50 text-blue-700",
  tuesday: "bg-purple-50 text-purple-700",
  wednesday: "bg-emerald-50 text-emerald-700",
  thursday: "bg-amber-50 text-amber-700",
  friday: "bg-pink-50 text-pink-700",
  saturday: "bg-gray-50 text-gray-700",
};

export default function TimetablePage() {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState<number | "">("");
  const [data, setData] = useState<SemesterTimetableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSemesters()
      .then((r) => {
        setSemesters(r.data);
        if (r.data.length > 0) setSemesterId(r.data[0].id);
        else setLoading(false);
      })
      .catch(() => { setError("Failed to load semesters"); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!semesterId) return;
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchSemesterTimetable(typeof semesterId === "number" ? semesterId : undefined)
      .then((r) => { if (mounted) setData(r.data); })
      .catch((e) => { if (mounted) setError(e instanceof Error ? e.message : "Failed to load"); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [semesterId]);

  // Group by day
  const grouped = DAY_ORDER.reduce<Record<string, SemesterTimetableItem[]>>((acc, day) => {
    acc[day] = data.filter((d) => d.dayOfWeek === day);
    return acc;
  }, {});

  const activeDays = DAY_ORDER.filter((d) => grouped[d].length > 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-4xl space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-gray-400">Home <span className="mx-1.5 text-gray-300">/</span> Timetable</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-gray-900">Class Timetable</h1>
          <p className="mt-1 text-sm text-gray-500">Your weekly class schedule for the selected semester.</p>
        </div>
        <select
          value={semesterId}
          onChange={(e) => setSemesterId(e.target.value ? Number(e.target.value) : "")}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
        >
          {semesters.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-gray-200 bg-white p-5">
              <Skeleton className="h-5 w-32 mb-4" />
              {[1, 2].map((j) => <Skeleton key={j} className="mb-2 h-14 w-full" />)}
            </div>
          ))}
        </div>
      ) : activeDays.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <Calendar className="mx-auto h-12 w-12 text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No timetable data for this semester.</p>
          <p className="mt-1 text-xs text-gray-400">Contact your administrator to set up the timetable.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeDays.map((day) => (
            <div key={day} className="rounded-xl border border-gray-200 bg-white shadow-sm overflow-hidden">
              <div className={`px-5 py-3 border-b border-gray-100 flex items-center gap-2 ${examTypeBadge[day]}`}>
                <Calendar className="h-4 w-4" />
                <span className="text-sm font-semibold">{DAY_LABEL[day]}</span>
                <span className="ml-auto text-xs opacity-70">{grouped[day].length} class{grouped[day].length !== 1 ? "es" : ""}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {grouped[day].map((item) => (
                  <div key={item.timetableId} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/60 transition-colors">
                    <div className="flex items-center gap-1.5 text-xs text-gray-400 min-w-[90px]">
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {item.startTime}–{item.endTime}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.subjectName}</p>
                      <p className="text-xs text-gray-400">{item.subjectCode} · {item.facultyName}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      {item.roomNumber && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {item.roomNumber}
                        </span>
                      )}
                      {item.batchName && (
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {item.batchName}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
