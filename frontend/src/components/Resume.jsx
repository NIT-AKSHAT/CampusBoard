import { useState } from "react";

import api from "../api/client";

export function ResumeUpload() {

  const [message, setMessage] = useState("");

  const [uploading, setUploading] = useState(false);

  const uploadResume = async (event) => {

    const file = event.target.files[0];

    if (!file) return;

    event.target.value = "";

    if (file.type !== "application/pdf") {
      setMessage("Only PDF files are allowed");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Maximum file size is 5 MB");
      return;
    }

    try {

      setUploading(true);

      setMessage("Uploading resume...");

      await api.put("/resumes/me", file, {
        headers: {
          "Content-Type": "application/pdf",
        },
      });

      setMessage("Resume uploaded successfully");

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Resume upload failed"
      );

    } finally {

      setUploading(false);

    }
  };

  return (
    <div className="card mt-6 p-6">

      <h2 className="text-xl font-bold text-navy-900">
        Upload Resume
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Upload your latest resume in PDF format.
        Maximum size 5 MB.
      </p>

      <input
        type="file"
        accept="application/pdf"
        onChange={uploadResume}
        disabled={uploading}
        className="mt-4 block w-full rounded-lg border
        border-slate-300 p-3 text-sm"
      />

      <p className="mt-2 text-xs text-slate-500">
        Selecting a file uploads it immediately.
        Your latest resume is available to recruiters
        for jobs you have applied to.
      </p>

      {message && (
        <p
          role="status"
          className="mt-3 text-sm font-medium"
        >
          {message}
        </p>
      )}

    </div>
  );
}

export function ResumeDownload({ id }) {

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState("");

  const downloadResume = async () => {

    try {

      setLoading(true);

      setMessage("");

      const response = await api.get(
        `/resumes/applications/${id}`,
        {
          responseType: "blob",
        }
      );

      const url = window.URL.createObjectURL(
        response.data
      );

      const link = document.createElement("a");

      link.href = url;

      link.download = "resume.pdf";

      document.body.appendChild(link);

      link.click();

      link.remove();

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 30000);

    } catch (error) {

      setMessage("Resume unavailable");

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="mt-2">

      <button
        type="button"
        onClick={downloadResume}
        disabled={loading}
        className="rounded-md bg-blue-600 px-3 py-2
        text-xs font-semibold text-white
        hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Downloading..." : "Download Resume"}
      </button>

      {message && (
        <p className="mt-1 text-xs text-red-500">
          {message}
        </p>
      )}

    </div>
  );
}