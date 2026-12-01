import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addQuizQuestion, applySemesterWeights, batchRecordQuizScores, createTeacherQuiz, createTeacherSubjectOffering, deleteQuizQuestion, deleteSemesterGrade, deleteSubjectFile, deleteTeacherQuiz, deleteTeacherQuizActivity, deleteTeacherSubject, generateQuizAIAnalysis, getAdvisoryStudents, getQuizItemAnalysis, getQuizQuestions, getQuizStudentSubmissions, getRecentQuizGrades, getSemesterGrades, getStudentDetail, getStudentSemesterSummary, getSubjectActivityScores, getSubjectFiles, getTeacherAdvisoryDetail, getTeacherPendingGrading, getTeacherQuiz, getTeacherQuizAttempts, getTeacherQuizzes, getTeacherSubject, getTeacherSubjectActivities, getTeacherSubjectGrades, getTeacherSubjectQuizzes, getTeacherSubjects, getTeacherSubjectStudents, getTeacherSubjectSubmissionDetail, getTeacherSubmissionsSummary, gradeQuizAnswer, saveBulkSemesterGrades, saveSemesterGrade, updateQuizQuestion, updateQuizStatus, updateQuizTimes, uploadSubjectFile } from "../api/teacherApi";
import { Semester, SemesterGrade, TeacherQuiz } from "../types/teacherTypes";

export function useTeacherSubjects() {
  return useQuery({
    queryKey: ["teacher", "subjects"],
    queryFn: getTeacherSubjects,
    staleTime: 30 * 1000,
  });
}

export function useCreateSubjectOffering() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTeacherSubjectOffering,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["teacher", "subjects"],
      });
    },
  });
}

export function useDeleteTeacherSubject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTeacherSubject,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["teacher", "subjects"],
      });
    },
  });
}

export function useTeacherSubject(subjectId: number) {
  return useQuery({
    queryKey: ["teacher", "subjects", subjectId],

    queryFn: () => getTeacherSubject(subjectId),

    enabled: subjectId > 0,

    staleTime: 10 * 60 * 1000,
  });
}




export function useTeacherSubjectQuizzes(subjectId: number) {
  return useQuery({
    queryKey: ["teacher", "subjects", subjectId, "quizzes"],
    queryFn: () => getTeacherSubjectQuizzes(subjectId),
    enabled: subjectId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useTeacherSubjectQuizAttempts(subjectOrQuizzes: number | TeacherQuiz[]) {
  const subjectId = typeof subjectOrQuizzes === "number" ? subjectOrQuizzes : 0;
  const quizIds = Array.isArray(subjectOrQuizzes)
    ? subjectOrQuizzes.map((q) => q.id).sort().join(",")
    : "";

  return useQuery({
    queryKey: ["teacher", "quizzes", "attempts-map", subjectId > 0 ? subjectId : quizIds],
    queryFn: async () => {
      if (subjectId > 0) {
        return getSubjectActivityScores(subjectId);
      }
      const quizzes = subjectOrQuizzes as TeacherQuiz[];
      const map: Record<number, Record<number, number | null>> = {};
      await Promise.all(
        quizzes.map(async (quiz) => {
          try {
            const attempts = await getTeacherQuizAttempts(quiz.id);
            for (const att of attempts) {
              if (att.status === "SUBMITTED" || att.status === "GRADED") {
                if (!map[att.student]) {
                  map[att.student] = {};
                }
                const prev = map[att.student][quiz.id];
                if (prev === undefined || (att.score !== null && (prev === null || att.score > prev))) {
                  map[att.student][quiz.id] = att.score;
                }
              }
            }
          } catch (e) {
            console.error(`Failed to load attempts for quiz ${quiz.id}:`, e);
          }
        })
      );
      return map;
    },
    enabled: typeof subjectOrQuizzes === "number" ? subjectOrQuizzes > 0 : subjectOrQuizzes.length > 0,
    staleTime: 2 * 60 * 1000,
  });
}

export function useRecentQuizGrades(subjectId: number) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "recent-quiz-grades",
    ],
    queryFn: () => getRecentQuizGrades(subjectId),
    enabled: subjectId > 0,
    staleTime: 2 * 60 * 1000,
  });
}

export function useSubjectFiles(subjectId: number) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "files",
    ],
    queryFn: () => getSubjectFiles(subjectId),
    enabled: subjectId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUploadSubjectFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadSubjectFile,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "files",
        ],
      });
    },
  });
}

export function useDeleteSubjectFile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSubjectFile,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "files",
        ],
      });
    },
  });
}

export function useTeacherSubjectActivities(
  subjectId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "activities",
    ],
    queryFn: () =>
      getTeacherSubjectActivities(subjectId),
    enabled: subjectId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useDeleteTeacherQuizActivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTeacherQuizActivity,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "quizzes",
        ],
        exact: true,
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "activities",
        ],
        exact: true,
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          "attempts-map",
          variables.subjectId,
        ],
        exact: true,
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "semester-grades",
        ],
      });
    },
  });
}

export function useTeacherSubjectGrades(
  subjectId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "grades",
    ],

    queryFn: () =>
      getTeacherSubjectGrades(subjectId),

    enabled: subjectId > 0,

    staleTime: 5 * 60 * 1000,
  });
}

export function useTeacherSubjectStudents(
  subjectId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "students",
    ],

    queryFn: () =>
      getTeacherSubjectStudents(subjectId),

    enabled: subjectId > 0,

    staleTime: 10 * 60 * 1000,
  });
}

export function useTeacherQuizzes() {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
    ],

    queryFn: getTeacherQuizzes,

    staleTime: 5 * 60 * 1000,
  });
}

export function useTeacherPendingGrading() {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
      "pending-grading",
    ],

    queryFn: getTeacherPendingGrading,

    staleTime: 30 * 1000,
    refetchInterval: 15 * 1000,
  });
}

export function useDeleteTeacherQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTeacherQuiz,

    onSuccess: () => {
      // Main teacher quiz/activity list
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
        ],
      });

      // Subject-related quiz/activity queries may
      // also contain the deleted quiz
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
        ],
      });
    },
  });
}

export function useQuizItemAnalysis(
  quizId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
      quizId,
      "item-analysis",
    ],
    queryFn: () =>
      getQuizItemAnalysis(quizId),
    enabled: quizId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useGenerateQuizAIAnalysis() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: generateQuizAIAnalysis,

    onSuccess: (data, quizId) => {
      queryClient.setQueryData(
        [
          "teacher",
          "quizzes",
          quizId,
          "item-analysis",
        ],
        data
      );
    },
  });
}

export function useTeacherQuiz(
  quizId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
      quizId,
    ],
    queryFn: () =>
      getTeacherQuiz(quizId),
    enabled: quizId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useQuizStudentSubmissions(
  quizId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
      quizId,
      "submissions",
    ],
    queryFn: () =>
      getQuizStudentSubmissions(quizId),
    enabled: quizId > 0,
    staleTime: 2 * 60 * 1000,
  });
}

export function useGradeQuizAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: gradeQuizAnswer,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
          "submissions",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
          "item-analysis",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });
    },
  });
}

// create quiz

export function useQuizQuestions(
  quizId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "quizzes",
      quizId,
      "questions",
    ],
    queryFn: () =>
      getQuizQuestions(quizId),
    enabled: quizId > 0,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateQuizTimes() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: updateQuizTimes,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
        ],
      });
    },
  });
}

export function useUpdateQuizStatus() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: updateQuizStatus,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
        ],
      });
    },
  });
}

export function useAddQuizQuestion() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: addQuizQuestion,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
          "questions",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });
    },
  });
}

export function useUpdateQuizQuestion() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: updateQuizQuestion,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
          "questions",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });
    },
  });
}

export function useDeleteQuizQuestion() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn: deleteQuizQuestion,

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
          "questions",
        ],
      });

      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "quizzes",
          variables.quizId,
        ],
      });
    },
  });
}

export function useCreateTeacherQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTeacherQuiz,

    onSuccess: (_, variables) => {
      if (variables?.SubjectOffering) {
        queryClient.invalidateQueries({
          queryKey: [
            "teacher",
            "subjects",
            variables.SubjectOffering,
            "quizzes",
          ],
          exact: true,
        });
        queryClient.invalidateQueries({
          queryKey: [
            "teacher",
            "subjects",
            variables.SubjectOffering,
            "activities",
          ],
          exact: true,
        });
      }
    },
  });
}

// gradebook

export function useSemesterGrades(
  subjectId: number,
  semester: Semester
) {
  return useQuery({
    queryKey: [
      "teacher",
      "subjects",
      subjectId,
      "semester-grades",
      semester,
    ],

    queryFn: () =>
      getSemesterGrades(
        subjectId,
        semester
      ),

    enabled: subjectId > 0,

    staleTime: 2 * 60 * 1000,
  });
}

export function useSaveSemesterGrade() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveSemesterGrade,
    onSuccess: (savedGrade, variables) => {
      // Invalidate specifically this subject offering's semester grades
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.SubjectOffering,
          "semester-grades",
          variables.semester,
        ],
        exact: true,
      });

      // Optimistically update the cache with the server-returned SemesterGrade
      queryClient.setQueryData<SemesterGrade[]>(
        [
          "teacher",
          "subjects",
          variables.SubjectOffering,
          "semester-grades",
          variables.semester,
        ],
        (old) => {
          if (!old) return [savedGrade];
          const exists = old.some(
            (g) =>
              g.id === savedGrade.id ||
              (g.student === savedGrade.student && g.semester === savedGrade.semester)
          );
          if (exists) {
            return old.map((g) =>
              g.id === savedGrade.id ||
              (g.student === savedGrade.student && g.semester === savedGrade.semester)
                ? savedGrade
                : g
            );
          }
          return [...old, savedGrade];
        }
      );
    },
  });
}

export function useSaveBulkSemesterGrades() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveBulkSemesterGrades,
    onSuccess: (savedGrades, variables) => {
      if (savedGrades && savedGrades.length > 0 && variables.grades.length > 0) {
        const first = variables.grades[0];
        queryClient.invalidateQueries({
          queryKey: [
            "teacher",
            "subjects",
            first.SubjectOffering,
            "semester-grades",
            first.semester,
          ],
          exact: true,
        });

        queryClient.setQueryData<SemesterGrade[]>(
          [
            "teacher",
            "subjects",
            first.SubjectOffering,
            "semester-grades",
            first.semester,
          ],
          (old) => {
            if (!old) return savedGrades;
            const map = new Map<number, SemesterGrade>();
            for (const g of old) map.set(g.id, g);
            for (const sg of savedGrades) map.set(sg.id, sg);
            return Array.from(map.values());
          }
        );
      }
    },
  });
}

export function useBatchRecordQuizScores() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: batchRecordQuizScores,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["teacher", "quizzes", "attempts-map"],
      });
      queryClient.invalidateQueries({
        queryKey: ["teacher", "quiz-attempts"],
      });
    },
  });
}

export function useDeleteSemesterGrade() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn:
      deleteSemesterGrade,
    
    onSuccess: (
      _,
      variables
    ) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "semester-grades",
          variables.semester,
        ],
      });
    },
  });
}

export function useApplySemesterWeights() {
  const queryClient =
    useQueryClient();

  return useMutation({
    mutationFn:
      applySemesterWeights,

    onSuccess: (
      _,
      variables
    ) => {
      queryClient.invalidateQueries({
        queryKey: [
          "teacher",
          "subjects",
          variables.subjectId,
          "semester-grades",
          variables.semester,
        ],
      });
    },
  });
}

export function useTeacherSubmissionsSummary() {
  return useQuery({
    queryKey: [
      "teacher",
      "submissions",
      "summary",
    ],

    queryFn:
      getTeacherSubmissionsSummary,

    staleTime:
      2 * 60 * 1000,
  });
}

export function useTeacherSubjectSubmissionDetail(
  subjectId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "submissions",
      "subject",
      subjectId,
    ],

    queryFn: () =>
      getTeacherSubjectSubmissionDetail(
        subjectId
      ),

    enabled:
      subjectId > 0,

    staleTime:
      2 * 60 * 1000,
  });
}

// advisory class
export function useTeacherAdvisoryDetail(
  teacherId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "advisory",
      teacherId,
    ],

    queryFn: () =>
      getTeacherAdvisoryDetail(
        teacherId
      ),

    enabled: teacherId > 0,

    staleTime:
      10 * 60 * 1000,
  });
}

export function useAdvisoryStudents(
  sectionId: number
) {
  return useQuery({
    queryKey: [
      "teacher",
      "advisory",
      "section",
      sectionId,
      "students",
    ],

    queryFn: () =>
      getAdvisoryStudents(
        sectionId
      ),

    enabled: sectionId > 0,

    staleTime:
      5 * 60 * 1000,
  });
}

export function useStudentSemesterSummary(
  studentId: number,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "teacher",
      "advisory",
      "student",
      studentId,
      "semester-summary",
    ],

    queryFn: () =>
      getStudentSemesterSummary(
        studentId
      ),

    enabled:
      enabled &&
      studentId > 0,

    staleTime:
      5 * 60 * 1000,
  });
}

export function useStudentDetail(
  studentId: number,
  enabled = true
) {
  return useQuery({
    queryKey: [
      "student",
      "detail",
      studentId,
    ],

    queryFn: () =>
      getStudentDetail(
        studentId
      ),

    enabled:
      enabled &&
      studentId > 0,

    staleTime:
      5 * 60 * 1000,
  });
}