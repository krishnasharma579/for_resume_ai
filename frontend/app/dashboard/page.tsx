"use client";

import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";

interface Education {
  institution: string;
  degree: string;
  years: string;
  percentage: string;
  details: string;
}

interface Experience {
  company: string;
  role: string;
  duration: string;
  details: string[];
}

interface Project {
  name: string;
  technologies: string[];
  description: string;
}

interface Certification {
  title: string;
  date: string;
}

interface ResumeInfo {
  name: string;
  skills: string[];
  education: Education[];
  experience: Experience[];
  projects: Project[];
  certifications: Certification[];
}

interface MatchingExplanation {
  match_score?: number;
  summary?: string;
  matched_reasons?: string[];
  missing_reasons?: string[];
  semantic_reasons?: string[];
  overall_explanation?: string;
}

interface MatchingResult {
  matched_skills: string[];
  missing_skills: string[];
  verified_matches: string[];
  unverified_matches: string[];
  match_percentage: number;
}

interface ResumeRecord {
  id: string;
  original_filename: string;
  secure_filename: string;
  resume_data: ResumeInfo;
  created_at: string;
}

interface JobInfo {
  job_title: string;
  required_skills: string[];
  experience_required: string;
  education_required: string;
  responsibilities: string[];
}

interface JobRecord {
  id: string;
  job_description: string;
  job_data: JobInfo;
  created_at: string;
}

interface MatchingResult {
  matched_skills: string[];
  missing_skills: string[];
  verified_matches: string[];
  unverified_matches: string[];
  match_percentage: number;
}

interface MatchingResponse {
  message: string;
  matching_result: MatchingResult;
  semantic_matching: unknown;
  skill_gap: unknown;
  explanation: unknown;
  fairness: unknown;
}

export default function Dashboard() {
  const [resume, setResume] = useState<File | null>(null);

  const [resumeInfo, setResumeInfo] =
    useState<ResumeInfo | null>(null);

  const [savedResumes, setSavedResumes] =
    useState<ResumeRecord[]>([]);

  const [jobDescription, setJobDescription] =
    useState("");

  const [jobInfo, setJobInfo] =
    useState<JobInfo | null>(null);

  const [savedJobs, setSavedJobs] =
    useState<JobRecord[]>([]);

  const [selectedResumeId, setSelectedResumeId] =
    useState("");

  const [selectedJobId, setSelectedJobId] =
    useState("");

  const [matchingResult, setMatchingResult] =
    useState<MatchingResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadingResumes, setLoadingResumes] =
    useState(false);

  const [loadingJobs, setLoadingJobs] =
    useState(false);

  const [analyzingJob, setAnalyzingJob] =
    useState(false);

  const [matching, setMatching] =
    useState(false);

  const [error, setError] = useState("");

  const token =
    typeof window !== "undefined"
      ? localStorage.getItem("access_token")
      : null;

  /* =====================================================
     FETCH RESUMES
  ===================================================== */

  async function fetchResumes() {
    if (!token) return;

    setLoadingResumes(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/my-resumes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSavedResumes(data.resumes || []);
      }
    } catch {
      setError("Unable to load saved resumes.");
    } finally {
      setLoadingResumes(false);
    }
  }

  /* =====================================================
     FETCH JOBS
  ===================================================== */

  async function fetchJobs() {
    if (!token) return;

    setLoadingJobs(true);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/my-jobs",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setSavedJobs(data.jobs || []);
      }
    } catch {
      setError("Unable to load saved jobs.");
    } finally {
      setLoadingJobs(false);
    }
  }

  useEffect(() => {
    fetchResumes();
    fetchJobs();
  }, []);

  /* =====================================================
     UPLOAD + ANALYZE RESUME
  ===================================================== */

  async function uploadResume() {
    if (!resume) {
      setError("Please select a resume first.");
      return;
    }

    if (!token) {
      setError("Please login first.");
      return;
    }

    setLoading(true);
    setError("");
    setResumeInfo(null);
    setMatchingResult(null);

    const formData = new FormData();

    formData.append("file", resume);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/upload-resume",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.detail ||
            data.message ||
            "Unable to analyze resume."
        );

        return;
      }

      setResumeInfo(data.resume_info);

      await fetchResumes();

    } catch {
      setError("Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  }

  /* =====================================================
     DELETE RESUME
  ===================================================== */

  async function deleteResume(resumeId: string) {
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/my-resumes/${resumeId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.detail ||
            data.message ||
            "Unable to delete resume."
        );

        return;
      }

      setSavedResumes((previous) =>
        previous.filter(
          (item) => item.id !== resumeId
        )
      );

      if (selectedResumeId === resumeId) {
        setSelectedResumeId("");
      }

    } catch {
      setError("Unable to connect to backend.");
    }
  }

  /* =====================================================
     VIEW RESUME
  ===================================================== */

  function viewResume(
    resumeData: ResumeInfo,
    resumeId?: string
  ) {
    setResumeInfo(resumeData);

    if (resumeId) {
      setSelectedResumeId(resumeId);
    }

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  }

  /* =====================================================
     ANALYZE JOB DESCRIPTION
  ===================================================== */

  async function analyzeJob() {
    if (!jobDescription.trim()) {
      setError("Please enter a job description.");
      return;
    }

    if (!token) {
      setError("Please login first.");
      return;
    }

    setAnalyzingJob(true);
    setError("");
    setJobInfo(null);
    setMatchingResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze-job",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            job_description: jobDescription,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.detail ||
            data.message ||
            "Unable to analyze job description."
        );

        return;
      }

      setJobInfo(data.job_info);

      await fetchJobs();

    } catch {
      setError("Unable to connect to backend.");
    } finally {
      setAnalyzingJob(false);
    }
  }

  /* =====================================================
     DELETE JOB
  ===================================================== */

  async function deleteJob(jobId: string) {
    if (!token) {
      setError("Please login first.");
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/my-jobs/${jobId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.detail ||
            data.message ||
            "Unable to delete job."
        );

        return;
      }

      setSavedJobs((previous) =>
        previous.filter(
          (item) => item.id !== jobId
        )
      );

      if (selectedJobId === jobId) {
        setSelectedJobId("");
      }

    } catch {
      setError("Unable to connect to backend.");
    }
  }

  /* =====================================================
     SELECT SAVED JOB
  ===================================================== */

  function viewJob(
    jobData: JobInfo,
    jobId: string,
    description: string
  ) {
    setJobInfo(jobData);
    setSelectedJobId(jobId);
    setJobDescription(description);

    setMatchingResult(null);
  }

  /* =====================================================
     MATCH RESUME WITH JOB
  ===================================================== */

  async function matchResume() {
    if (!selectedResumeId) {
      setError("Please select a resume first.");
      return;
    }

    if (!selectedJobId) {
      setError("Please select a job first.");
      return;
    }

    if (!token) {
      setError("Please login first.");
      return;
    }

    setMatching(true);
    setError("");
    setMatchingResult(null);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/match-resume",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            resume_id: selectedResumeId,
            job_id: selectedJobId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(
          data.detail ||
            data.message ||
            "Unable to match resume."
        );

        return;
      }

      setMatchingResult(data);

      setTimeout(() => {
        document
          .getElementById("matching-result")
          ?.scrollIntoView({
            behavior: "smooth",
          });
      }, 100);

    } catch {
      setError("Unable to connect to backend.");
    } finally {
      setMatching(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-8">
          <p className="text-sm font-medium text-gray-500">
            Foresume
          </p>

          <h1 className="mt-1 text-3xl font-bold tracking-tight text-gray-900">
            Resume Dashboard
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-gray-600">
            Upload your resume, analyze job descriptions,
            and match your profile against job requirements.
          </p>
        </div>

        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* =================================================
            RESUME + HOW IT WORKS
        ================================================= */}

        <div className="grid gap-6 lg:grid-cols-3">

          {/* Upload Resume */}

          <div className="rounded-xl border border-gray-200 bg-white p-6 lg:col-span-2">

            <h2 className="text-lg font-semibold text-gray-900">
              Upload Resume
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Supported formats: PDF and DOCX
            </p>

            <label className="mt-6 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-300 px-6 text-center transition hover:border-gray-400 hover:bg-gray-50">

              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">

                <svg
                  className="h-6 w-6 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M12 16V4m0 0L8 8m4-4 4 4M5 20h14"
                  />
                </svg>

              </div>

              <span className="text-sm font-medium text-gray-800">
                {resume
                  ? resume.name
                  : "Choose your resume"}
              </span>

              <span className="mt-1 text-xs text-gray-500">
                Click here to browse files
              </span>

              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => {

                  const file =
                    e.target.files?.[0];

                  if (file) {
                    setResume(file);
                    setError("");
                  }

                }}
              />

            </label>

            <button
              onClick={uploadResume}
              disabled={!resume || loading}
              className="mt-5 w-full rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {loading
                ? "Analyzing Resume..."
                : "Upload & Analyze"}
            </button>

          </div>

          {/* How It Works */}

          <div className="rounded-xl border border-gray-200 bg-white p-6">

            <h2 className="text-lg font-semibold text-gray-900">
              How it works
            </h2>

            <div className="mt-6 space-y-5">

              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold">
                  1
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Upload Resume
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Upload your existing resume.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold">
                  2
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Add Job
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Paste a job description and let AI
                    analyze its requirements.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-semibold">
                  3
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Match
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    Compare your resume skills with the
                    selected job.
                  </p>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* =================================================
            MY RESUMES
        ================================================= */}

        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                My Resumes
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select a resume for job matching.
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              {savedResumes.length}{" "}
              {savedResumes.length === 1
                ? "Resume"
                : "Resumes"}
            </span>

          </div>

          <div className="mt-5">

            {loadingResumes ? (

              <p className="py-8 text-center text-sm text-gray-500">
                Loading resumes...
              </p>

            ) : savedResumes.length === 0 ? (

              <div className="rounded-lg border border-dashed border-gray-200 px-6 py-10 text-center">

                <p className="text-sm font-medium text-gray-700">
                  No resumes yet
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Upload your first resume to get started.
                </p>

              </div>

            ) : (

              <div className="space-y-3">

                {savedResumes.map((item) => (

                  <div
                    key={item.id}
                    className={`flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      selectedResumeId === item.id
                        ? "border-black bg-gray-50"
                        : "border-gray-200"
                    }`}
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <input
                        type="radio"
                        name="selected-resume"
                        checked={
                          selectedResumeId === item.id
                        }
                        onChange={() =>
                          setSelectedResumeId(item.id)
                        }
                        className="h-4 w-4"
                      />

                      <div className="min-w-0">

                        <p className="truncate text-sm font-medium text-gray-900">
                          {item.original_filename}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Uploaded{" "}
                          {new Date(
                            item.created_at
                          ).toLocaleDateString()}
                        </p>

                      </div>

                    </div>

                    <div className="flex shrink-0 gap-2">

                      <button
                        onClick={() =>
                          viewResume(
                            item.resume_data,
                            item.id
                          )
                        }
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        View
                      </button>

                      <button
                        onClick={() =>
                          deleteResume(item.id)
                        }
                        className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>
        </div>

        {/* =================================================
            JOB DESCRIPTION
        ================================================= */}

        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Job Description
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Paste the job description you want to match
              against your resume.
            </p>
          </div>

          <textarea
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(e.target.value);
              setError("");
            }}
            placeholder="Paste the complete job description here..."
            rows={10}
            className="mt-5 w-full rounded-lg border border-gray-200 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:ring-1 focus:ring-gray-200"
          />

          <button
            onClick={analyzeJob}
            disabled={
              !jobDescription.trim() ||
              analyzingJob
            }
            className="mt-4 w-full rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {analyzingJob
              ? "Analyzing Job Description..."
              : "Analyze Job Description"}
          </button>

        </div>

        {/* =================================================
            CURRENT JOB ANALYSIS
        ================================================= */}

        {jobInfo && (

          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Job Analysis
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  AI-extracted requirements from the job description.
                </p>
              </div>

            </div>

            {/* Job Title */}

            <div className="mt-7 border-b border-gray-100 pb-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Job Title
              </p>

              <p className="mt-2 text-xl font-semibold text-gray-900">
                {jobInfo.job_title ||
                  "Job title not detected"}
              </p>

            </div>

            {/* Required Skills */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Required Skills
              </p>

              {jobInfo.required_skills.length > 0 ? (

                <div className="mt-4 flex flex-wrap gap-2">

                  {jobInfo.required_skills.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No required skills detected
                </p>

              )}

            </div>

            {/* Experience */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Experience Required
              </p>

              <p className="mt-3 text-sm text-gray-700">
                {jobInfo.experience_required ||
                  "Not specified"}
              </p>

            </div>

            {/* Education */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Education Required
              </p>

              <p className="mt-3 text-sm text-gray-700">
                {jobInfo.education_required ||
                  "Not specified"}
              </p>

            </div>

            {/* Responsibilities */}

            <div className="pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Responsibilities
              </p>

              {jobInfo.responsibilities.length > 0 ? (

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-gray-600">

                  {jobInfo.responsibilities.map(
                    (responsibility, index) => (

                      <li key={index}>
                        {responsibility}
                      </li>

                    )
                  )}

                </ul>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No responsibilities detected
                </p>

              )}

            </div>

          </div>

        )}

        {/* =================================================
            MY JOBS
        ================================================= */}

        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

          <div className="flex items-center justify-between">

            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                My Jobs
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Select a job for resume matching.
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              {savedJobs.length}{" "}
              {savedJobs.length === 1
                ? "Job"
                : "Jobs"}
            </span>

          </div>

          <div className="mt-5">

            {loadingJobs ? (

              <p className="py-8 text-center text-sm text-gray-500">
                Loading jobs...
              </p>

            ) : savedJobs.length === 0 ? (

              <div className="rounded-lg border border-dashed border-gray-200 px-6 py-10 text-center">

                <p className="text-sm font-medium text-gray-700">
                  No jobs yet
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  Analyze a job description to save it.
                </p>

              </div>

            ) : (

              <div className="space-y-3">

                {savedJobs.map((item) => (

                  <div
                    key={item.id}
                    className={`flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between ${
                      selectedJobId === item.id
                        ? "border-black bg-gray-50"
                        : "border-gray-200"
                    }`}
                  >

                    <div className="flex min-w-0 items-center gap-3">

                      <input
                        type="radio"
                        name="selected-job"
                        checked={
                          selectedJobId === item.id
                        }
                        onChange={() =>
                          viewJob(
                            item.job_data,
                            item.id,
                            item.job_description
                          )
                        }
                        className="h-4 w-4"
                      />

                      <div className="min-w-0">

                        <p className="truncate text-sm font-medium text-gray-900">
                          {item.job_data.job_title ||
                            "Untitled Job"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          Added{" "}
                          {new Date(
                            item.created_at
                          ).toLocaleDateString()}
                        </p>

                      </div>

                    </div>

                    <div className="flex shrink-0 gap-2">

                      <button
                        onClick={() =>
                          viewJob(
                            item.job_data,
                            item.id,
                            item.job_description
                          )
                        }
                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        View
                      </button>

                      <button
                        onClick={() =>
                          deleteJob(item.id)
                        }
                        className="rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        Delete
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )}

          </div>
        </div>

        {/* =================================================
            MATCH RESUME
        ================================================= */}

        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

          <div>

            <h2 className="text-xl font-semibold text-gray-900">
              Resume–Job Matching
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Select a resume and a job description to
              calculate the match.
            </p>

          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            {/* Resume Selection */}

            <div>

              <label className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Select Resume
              </label>

              <select
                value={selectedResumeId}
                onChange={(e) =>
                  setSelectedResumeId(e.target.value)
                }
                className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-gray-400"
              >

                <option value="">
                  Choose a resume
                </option>

                {savedResumes.map((item) => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.original_filename}
                  </option>

                ))}

              </select>

            </div>

            {/* Job Selection */}

            <div>

              <label className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Select Job
              </label>

              <select
                value={selectedJobId}
                onChange={(e) => {

                  const jobId = e.target.value;

                  setSelectedJobId(jobId);

                  const selectedJob =
                    savedJobs.find(
                      (job) => job.id === jobId
                    );

                  if (selectedJob) {
                    setJobInfo(
                      selectedJob.job_data
                    );

                    setJobDescription(
                      selectedJob.job_description
                    );
                  }

                }}
                className="mt-2 w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-gray-400"
              >

                <option value="">
                  Choose a job
                </option>

                {savedJobs.map((item) => (

                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.job_data.job_title ||
                      "Untitled Job"}
                  </option>

                ))}

              </select>

            </div>

          </div>

          {/* Selected information */}

          <div className="mt-5 grid gap-4 md:grid-cols-2">

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Selected Resume
              </p>

              <p className="mt-2 text-sm font-medium text-gray-800">
                {selectedResumeId
                  ? savedResumes.find(
                      (item) =>
                        item.id ===
                        selectedResumeId
                    )?.original_filename ||
                    "Resume selected"
                  : "No resume selected"}
              </p>

            </div>

            <div className="rounded-lg bg-gray-50 p-4">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Selected Job
              </p>

              <p className="mt-2 text-sm font-medium text-gray-800">
                {selectedJobId
                  ? savedJobs.find(
                      (item) =>
                        item.id ===
                        selectedJobId
                    )?.job_data.job_title ||
                    "Job selected"
                  : "No job selected"}
              </p>

            </div>

          </div>

          <button
            onClick={matchResume}
            disabled={
              !selectedResumeId ||
              !selectedJobId ||
              matching
            }
            className="mt-6 w-full rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {matching
              ? "Matching Resume..."
              : "Match Resume"}
          </button>

        </div>

        {/* =================================================
            MATCHING RESULT
        ================================================= */}

        {matchingResult && (

          <div
            id="matching-result"
            className="mt-8 rounded-xl border border-gray-200 bg-white p-6"
          >

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

              <div>

                <h2 className="text-xl font-semibold text-gray-900">
                  Matching Result
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Resume compatibility with the selected
                  job.
                </p>

              </div>

              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-gray-200">

                <span className="text-xl font-bold text-gray-900">
                  {matchingResult.matching_result.match_percentage}%
                </span>

              </div>

            </div>

            {/* Match Summary */}

            <div className="mt-7 grid gap-4 sm:grid-cols-3">

              <div className="rounded-lg bg-gray-50 p-4">

                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Matched
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {
                    matchingResult
                      .matching_result
                      .matched_skills
                      .length
                  }
                </p>

              </div>

              <div className="rounded-lg bg-gray-50 p-4">

                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Missing
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {
                    matchingResult
                      .matching_result
                      .missing_skills
                      .length
                  }
                </p>

              </div>

              <div className="rounded-lg bg-gray-50 p-4">

                <p className="text-xs uppercase tracking-wide text-gray-400">
                  Verified
                </p>

                <p className="mt-2 text-2xl font-bold text-gray-900">
                  {
                    matchingResult
                      .matching_result
                      .verified_matches
                      .length
                  }
                </p>

              </div>

            </div>

            {/* Matched Skills */}

            <div className="mt-7 border-t border-gray-100 pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Matched Skills
              </p>

              {matchingResult.matching_result.matched_skills.length > 0 ? (

                <div className="mt-3 flex flex-wrap gap-2">

                  {matchingResult.matching_result.matched_skills.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No exact skills matched.
                </p>

              )}

            </div>

            {/* Missing Skills */}

            <div className="mt-6 border-t border-gray-100 pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Missing Skills
              </p>

              {matchingResult.matching_result.missing_skills.length > 0 ? (

                <div className="mt-3 flex flex-wrap gap-2">

                  {matchingResult.matching_result.missing_skills.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No missing skills detected.
                </p>

              )}

            </div>

            {/* Verified Matches */}

            <div className="mt-6 border-t border-gray-100 pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Verified Matches
              </p>

              {matchingResult.matching_result.verified_matches.length > 0 ? (

                <div className="mt-3 flex flex-wrap gap-2">

                  {matchingResult.matching_result.verified_matches.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-800"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No verified matches yet.
                </p>

              )}

            </div>

            {/* Unverified Matches */}

            <div className="mt-6 border-t border-gray-100 pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Unverified Matches
              </p>

              {matchingResult.matching_result.unverified_matches.length > 0 ? (

                <div className="mt-3 flex flex-wrap gap-2">

                  {matchingResult.matching_result.unverified_matches.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No unverified matches.
                </p>

              )}

            </div>

            {/* Explanation */}

            <div className="mt-6 border-t border-gray-100 pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                AI Explanation
              </p>

              <div className="mt-3 rounded-lg bg-gray-50 p-4">

                <pre className="whitespace-pre-wrap text-sm leading-6 text-gray-700">
                  {typeof matchingResult.explanation ===
                  "string"
                    ? matchingResult.explanation
                    : JSON.stringify(
                        matchingResult.explanation,
                        null,
                        2
                      )}
                </pre>

              </div>

            </div>

          </div>

        )}

        {/* =================================================
            RESUME ANALYSIS
        ================================================= */}

        {resumeInfo && (

          <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">

            <div>

              <h2 className="text-xl font-semibold text-gray-900">
                Resume Analysis
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Information extracted from your resume.
              </p>

            </div>

            {/* Name */}

            <div className="mt-7 border-b border-gray-100 pb-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Name
              </p>

              <p className="mt-2 text-xl font-semibold text-gray-900">
                {resumeInfo.name ||
                  "Not detected"}
              </p>

            </div>

            {/* Skills */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Skills
              </p>

              {resumeInfo.skills.length > 0 ? (

                <div className="mt-4 flex flex-wrap gap-2">

                  {resumeInfo.skills.map(
                    (skill, index) => (

                      <span
                        key={`${skill}-${index}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700"
                      >
                        {skill}
                      </span>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No skills detected
                </p>

              )}

            </div>

            {/* Education */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Education
              </p>

              {resumeInfo.education.length > 0 ? (

                <div className="mt-4 grid gap-3 md:grid-cols-2">

                  {resumeInfo.education.map(
                    (education, index) => (

                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 p-4"
                      >

                        <h3 className="font-semibold text-gray-900">
                          {education.degree ||
                            "Degree not detected"}
                        </h3>

                        <p className="mt-1 text-sm text-gray-600">
                          {education.institution ||
                            "Institution not detected"}
                        </p>

                        {education.years && (
                          <p className="mt-2 text-xs text-gray-500">
                            {education.years}
                          </p>
                        )}

                        {education.percentage && (
                          <p className="mt-1 text-xs text-gray-500">
                            {education.percentage}
                          </p>
                        )}

                        {education.details && (
                          <p className="mt-2 text-sm leading-5 text-gray-600">
                            {education.details}
                          </p>
                        )}

                      </div>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No education information detected
                </p>

              )}

            </div>

            {/* Experience */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Experience
              </p>

              {resumeInfo.experience.length > 0 ? (

                <div className="mt-4 space-y-3">

                  {resumeInfo.experience.map(
                    (experience, index) => (

                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 p-4"
                      >

                        <div className="flex flex-col justify-between gap-1 sm:flex-row">

                          <div>

                            <h3 className="font-semibold text-gray-900">
                              {experience.role ||
                                "Role not detected"}
                            </h3>

                            <p className="mt-1 text-sm text-gray-600">
                              {experience.company ||
                                "Company not detected"}
                            </p>

                          </div>

                          {experience.duration && (
                            <p className="text-xs text-gray-500">
                              {experience.duration}
                            </p>
                          )}

                        </div>

                        {experience.details.length > 0 && (

                          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-5 text-gray-600">

                            {experience.details.map(
                              (detail, detailIndex) => (

                                <li key={detailIndex}>
                                  {detail}
                                </li>

                              )
                            )}

                          </ul>

                        )}

                      </div>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No experience information detected
                </p>

              )}

            </div>

            {/* Projects */}

            <div className="border-b border-gray-100 py-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Projects
              </p>

              {resumeInfo.projects.length > 0 ? (

                <div className="mt-4 grid gap-3 md:grid-cols-2">

                  {resumeInfo.projects.map(
                    (project, index) => (

                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 p-4"
                      >

                        <h3 className="font-semibold text-gray-900">
                          {project.name ||
                            "Project name not detected"}
                        </h3>

                        {project.technologies.length > 0 && (

                          <div className="mt-3 flex flex-wrap gap-2">

                            {project.technologies.map(
                              (
                                technology,
                                technologyIndex
                              ) => (

                                <span
                                  key={technologyIndex}
                                  className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600"
                                >
                                  {technology}
                                </span>

                              )
                            )}

                          </div>

                        )}

                        {project.description && (

                          <p className="mt-3 text-sm leading-6 text-gray-600">
                            {project.description}
                          </p>

                        )}

                      </div>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No projects detected
                </p>

              )}

            </div>

            {/* Certifications */}

            <div className="pt-6">

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                Certifications
              </p>

              {resumeInfo.certifications.length > 0 ? (

                <div className="mt-4 grid gap-3 md:grid-cols-2">

                  {resumeInfo.certifications.map(
                    (certification, index) => (

                      <div
                        key={index}
                        className="rounded-lg border border-gray-200 p-4"
                      >

                        <h3 className="font-semibold text-gray-900">
                          {certification.title ||
                            "Certification"}
                        </h3>

                        {certification.date && (

                          <p className="mt-1 text-xs text-gray-500">
                            {certification.date}
                          </p>

                        )}

                      </div>

                    )
                  )}

                </div>

              ) : (

                <p className="mt-3 text-sm text-gray-400">
                  No certifications detected
                </p>

              )}

            </div>

          </div>

        )}

      </div>
    </main>
  );
}