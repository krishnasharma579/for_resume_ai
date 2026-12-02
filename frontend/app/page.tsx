import Link from "next/link";
import Navbar from "../components/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
        <p className="mb-4 text-sm font-medium text-gray-500">
          AI-Powered Resume Intelligence
        </p>

        <h1 className="max-w-3xl text-5xl font-bold tracking-tight text-gray-900">
          Find out how well your resume matches a job.
        </h1>

        <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-600">
          Foresume is A Trustworthy and Explainable Multimodal LLM Framework for Robust, Fair, and Secure Resume–Job Matching
        </p>

        <div className="mt-10 flex gap-4">
          <Link
            href="/dashboard"
            className="rounded-lg bg-black px-6 py-3 text-sm font-medium text-white hover:bg-gray-800"
          >
            Get Started
          </Link>

          <Link
            href="#features"
            className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Learn More
          </Link>
        </div>
      </section>

      <section
        id="features"
        className="border-t border-gray-100 bg-gray-50"
      >
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid gap-6 md:grid-cols-3">
            
            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="font-semibold text-gray-900">
                Resume Analysis
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Extract skills, education, experience, projects and
                certifications from your resume.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="font-semibold text-gray-900">
                Job Matching
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Compare your resume skills with the requirements of a job.
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6">
              <h3 className="font-semibold text-gray-900">
                Explainable Results
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Understand why your resume received a particular match score.
              </p>
            </div>

          </div>
        </div>
      </section>
    </main>
  );
}