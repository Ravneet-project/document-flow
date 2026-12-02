
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FiUploadCloud,
  FiFileText,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiMail,
  FiEye
} from "react-icons/fi";

import API from "../services/api";

function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploadedDocument, setUploadedDocument] = useState(null);

  const selectFile = (selectedFile) => {
    setError("");
    setMessage("");
    setUploadedDocument(null);

    if (!selectedFile) return;

    if (
      selectedFile.type !== "application/pdf" &&
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setError("Please select a PDF file only.");
      return;
    }

    setFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    selectFile(e.dataTransfer.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!file) {
      setError("Please select a PDF before uploading.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setProgress(0);
    setUploadedDocument(null);

    const formData = new FormData();
    formData.append("document", file);

    try {
      const response = await API.post(
        "/documents/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          },
          onUploadProgress: (event) => {
            if (event.total) {
              setProgress(
                Math.round((event.loaded * 100) / event.total)
              );
            }
          }
        }
      );

      setMessage(
        response.data.message || "Document uploaded successfully!"
      );

      setUploadedDocument(response.data.document || null);
      setProgress(100);
      setFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Upload failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getEmailStatus = () => {
    const status = uploadedDocument?.emailStatus || "pending";

    if (status === "sent") {
      return {
        label: "Sent",
        description: "Email service accepted the notification.",
        className: "text-success",
        icon: <FiCheckCircle />
      };
    }

    if (status === "failed") {
      return {
        label: "Failed",
        description: "The email notification could not be sent.",
        className: "text-danger",
        icon: <FiAlertCircle />
      };
    }

    return {
      label: "Pending",
      description: "Email notification is pending.",
      className: "text-warning",
      icon: <FiMail />
    };
  };

  return (
    <div className="upload-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">DOCUMENT MANAGEMENT</span>
          <h1>Upload Document</h1>
          <p>
            Upload a PDF and let DocuFlow extract important information.
          </p>
        </div>
      </div>

      <div className="upload-panel">
        <div className="upload-panel-heading">
          <div>
            <h3>Upload your PDF</h3>
            <p>Select a PDF document from your device.</p>
          </div>
          <span className="pdf-label">PDF ONLY</span>
        </div>

        <form onSubmit={handleUpload}>
          <div
            className={`upload-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={(e) => selectFile(e.target.files[0])}
            />

            <div className="upload-cloud-icon">
              <FiUploadCloud />
            </div>

            <h3>Drag and drop your PDF here</h3>
            <p>or click below to browse files</p>

            <button
              type="button"
              className="browse-button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
            >
              Browse Files
            </button>

            <span className="upload-hint">
              Supported format: PDF
            </span>
          </div>

          {file && (
            <div className="selected-file">
              <div className="selected-file-icon">
                <FiFileText />
              </div>

              <div className="selected-file-info">
                <strong>{file.name}</strong>
                <span>
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </span>
              </div>

              <button
                type="button"
                className="remove-file-button"
                onClick={() => {
                  setFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }}
                disabled={loading}
              >
                <FiX />
              </button>
            </div>
          )}

          {loading && (
            <div className="upload-progress">
              <div className="progress-label">
                <span>Uploading document...</span>
                <strong>{progress}%</strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          {error && (
            <div className="upload-message upload-error">
              <FiAlertCircle />
              {error}
            </div>
          )}

          {message && (
            <div className="upload-message upload-success">
              <FiCheckCircle />
              {message}
            </div>
          )}

          {uploadedDocument && (
            <>
              <div className="upload-result">
                <h4>Extraction Summary</h4>

                <div className="upload-result-grid">
                  <div>
                    <strong>{uploadedDocument.pageCount ?? "—"}</strong>
                    <span>Pages</span>
                  </div>

                  <div>
                    <strong>{uploadedDocument.wordCount ?? "—"}</strong>
                    <span>Words</span>
                  </div>

                  <div>
                    <strong>{uploadedDocument.emails?.length ?? 0}</strong>
                    <span>Emails found</span>
                  </div>

                  <div>
                    <strong>{uploadedDocument.dates?.length ?? 0}</strong>
                    <span>Dates found</span>
                  </div>
                </div>
              </div>

              {/* Email Notification Status */}
              <div className="card border-0 shadow-sm mt-4">
                <div className="card-body p-3">
                  <div className="d-flex align-items-center gap-2 mb-2">
                    <FiMail />
                    <strong>Email Notification</strong>
                  </div>

                  <div
                    className={`d-flex align-items-center gap-2 fw-semibold ${
                      getEmailStatus().className
                    }`}
                  >
                    {getEmailStatus().icon}
                    {getEmailStatus().label}
                  </div>

                  <small className="text-muted">
                    {getEmailStatus().description}
                  </small>
                </div>
              </div>

              {/* View Details Button */}
              <button
                type="button"
                className="btn btn-outline-primary mt-3 d-inline-flex align-items-center gap-2"
                onClick={() =>
                  navigate(`/dashboard/documents/${uploadedDocument._id}`)
                }
                disabled={!uploadedDocument._id}
              >
                <FiEye />
                View Document Details
              </button>
            </>
          )}

          <button
            type="submit"
            className="primary-action upload-submit"
            disabled={!file || loading}
          >
            <FiUploadCloud />
            {loading ? "Processing..." : "Upload & Extract"}
          </button>
        </form>
      </div>

      <div className="upload-info">
        <FiAlertCircle />
        <p>
          Your PDF will be validated and processed. DocuFlow checks for
          duplicate files and extracts text, email addresses and dates.
        </p>
      </div>
    </div>
  );
}

export default Upload;
