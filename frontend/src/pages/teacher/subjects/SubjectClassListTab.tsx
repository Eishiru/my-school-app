import { useState, useMemo, useEffect } from "react";
import { useParams } from "react-router-dom";
import {
  RefreshCw,
  UserRound,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useTeacherSubjectStudents,
} from "../../../hooks/useTeacherSubjects";

export default function SubjectClassListTab() {
  const { id } = useParams<{ id: string }>();

  const subjectId = Number(id || 0);

  const {
    data: students = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useTeacherSubjectStudents(subjectId);

  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const STUDENTS_PER_PAGE = 10;

  const filteredStudents = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return students;
    return students.filter(
      (s) =>
        s.first_name?.toLowerCase().includes(needle) ||
        s.last_name?.toLowerCase().includes(needle) ||
        s.school_id?.toLowerCase().includes(needle) ||
        s.email?.toLowerCase().includes(needle)
    );
  }, [students, q]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / STUDENTS_PER_PAGE));
  const paginatedStudents = useMemo(() => {
    const start = (page - 1) * STUDENTS_PER_PAGE;
    return filteredStudents.slice(start, start + STUDENTS_PER_PAGE);
  }, [filteredStudents, page]);

  useEffect(() => {
    setPage(1);
  }, [q]);

  if (!subjectId) {
    return (
      <div className="p-6 text-rose-600">
        Invalid subject ID.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6 text-slate-600">
        Loading class list…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <div className="font-bold text-rose-700">
          Failed to load class list.
        </div>

        <p className="mt-1 text-sm text-rose-600">
          {error instanceof Error
            ? error.message
            : "Something went wrong."}
        </p>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="mt-4 text-sm font-bold text-rose-700 hover:underline disabled:opacity-50"
        >
          {isFetching
            ? "Retrying..."
            : "Try again"}
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest">
            Class List
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            {filteredStudents.length} of {students.length}{" "}
            {students.length === 1
              ? "student"
              : "students"}{" "}
            enrolled
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search students..."
              className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all w-44 sm:w-56"
            />
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              size={14}
              className={
                isFetching
                  ? "animate-spin"
                  : ""
              }
            />

            {isFetching
              ? "Refreshing"
              : "Refresh"}
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredStudents.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
            <UserRound size={20} />
          </div>

          <div className="mt-3 font-bold text-slate-900">
            No students found
          </div>

          <p className="mt-1 text-sm text-slate-500">
            {students.length === 0
              ? "There are currently no students assigned to this subject."
              : "No students match your search criteria."}
          </p>
        </div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {paginatedStudents.map((student) => (
              <div
                key={student.id}
                className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors"
              >
                {/* Avatar */}
                <div className="h-10 w-10 shrink-0 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm">
                  {student.first_name
                    ?.charAt(0)
                    .toUpperCase()}

                  {student.last_name
                    ?.charAt(0)
                    .toUpperCase()}
                </div>

                {/* Student Info */}
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-slate-800 truncate">
                    {student.last_name},{" "}
                    {student.first_name}
                  </div>

                  <div className="mt-0.5 text-xs text-slate-500 truncate">
                    {student.school_id} •{" "}
                    {student.email}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs text-slate-600">
              <span>
                Showing <strong className="text-slate-800">{(page - 1) * STUDENTS_PER_PAGE + 1}</strong> to{" "}
                <strong className="text-slate-800">
                  {Math.min(page * STUDENTS_PER_PAGE, filteredStudents.length)}
                </strong>{" "}
                of <strong className="text-slate-800">{filteredStudents.length}</strong> students
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  <ChevronLeft size={14} />
                  Prev
                </button>
                <span className="px-2 font-bold text-slate-700">
                  {page} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-100 disabled:opacity-40 transition-colors"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}