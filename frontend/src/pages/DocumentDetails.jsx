import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

function DocumentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const response = await API.get(`/documents/${id}`);
        setDocument(response.data.document);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load document details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDocument();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  const formatSize = (bytes) => {
    if (!bytes) return "0 KB";
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  const getStatusClass = (status) => {
    if (status === "completed" || status === "sent") return "success";
    if (status === "failed") return "danger";
    return "warning";
  };

  if (loading) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary" />
        <p className="mt-3 text-muted">Loading document details...</p>
      </div>
    );
  }

  if (error || !document) {
    return (
      <div className="container-fluid py-4">
        <button
          className="btn btn-outline-secondary mb-4"
          onClick={() => navigate("/dashboard/documents")}
        >
          ← Back to Documents
        </button>

        <div className="alert alert-danger">
          {error || "Document not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4">
      {/* Page Header */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <button
            className="btn btn-link text-decoration-none p-0 mb-2"
            onClick={() => navigate("/dashboard/documents")}
          >
            ← Back to Documents
          </button>

          <h3 className="fw-bold mb-1">Document Details</h3>
          <p className="text-muted mb-0">
            Extracted information and processing details
          </p>
        </div>

        <span
          className={`badge bg-${getStatusClass(document.status)}-subtle text-${getStatusClass(document.status)} px-3 py-2`}
        >
          {document.status}
        </span>
      </div>

      {/* Document Overview */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Document Overview</h5>

          <div className="row g-4">
            <div className="col-md-6 col-lg-4">
              <small className="text-muted">File Name</small>
              <p className="fw-semibold mb-0 text-break">
                {document.originalName}
              </p>
            </div>

            <div className="col-md-6 col-lg-4">
              <small className="text-muted">Pages</small>
              <p className="fw-semibold mb-0">
                {document.pageCount ?? "N/A"}
              </p>
            </div>

            <div className="col-md-6 col-lg-4">
              <small className="text-muted">Word Count</small>
              <p className="fw-semibold mb-0">
                {document.wordCount ?? "N/A"}
              </p>
            </div>

            <div className="col-md-6 col-lg-4">
              <small className="text-muted">File Size</small>
              <p className="fw-semibold mb-0">
                {formatSize(document.sizeBytes)}
              </p>
            </div>

            <div className="col-md-6 col-lg-4">
              <small className="text-muted">Uploaded On</small>
              <p className="fw-semibold mb-0">
                {formatDate(document.createdAt)}
              </p>
            </div>

            <div className="col-md-6 col-lg-4">
              <small className="text-muted">Processed On</small>
              <p className="fw-semibold mb-0">
                {formatDate(document.processedAt)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Email Notification Status */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Email Notification</h5>

          <div className="d-flex align-items-center flex-wrap gap-2">
            <span className="text-muted">Notification Status:</span>

            <span
              className={`badge bg-${getStatusClass(document.emailStatus)}-subtle text-${getStatusClass(document.emailStatus)} px-3 py-2`}
            >
              {document.emailStatus || "pending"}
            </span>
          </div>

          <small className="text-muted d-block mt-2">
            This status reflects the email service result recorded by the
            backend.
          </small>
        </div>
      </div>

      {/* Extracted Emails */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Extracted Email Addresses</h5>
            <span className="badge bg-primary-subtle text-primary">
              {document.emails?.length || 0} Found
            </span>
          </div>

          {document.emails?.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "80px" }}>#</th>
                    <th>Email Address</th>
                  </tr>
                </thead>

                <tbody>
                  {document.emails.map((email, index) => (
                    <tr key={`${email}-${index}`}>
                      <td>{index + 1}</td>
                      <td>
                        <a href={`mailto:${email}`} className="text-decoration-none">
                          {email}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">No email addresses were detected.</p>
          )}
        </div>
      </div>

      {/* Extracted Dates */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Extracted Dates</h5>
            <span className="badge bg-primary-subtle text-primary">
              {document.dates?.length || 0} Found
            </span>
          </div>

          {document.dates?.length > 0 ? (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: "80px" }}>#</th>
                    <th>Original Text</th>
                    <th>Parsed Date (ISO)</th>
                  </tr>
                </thead>

                <tbody>
                  {document.dates.map((date, index) => (
                    <tr key={`${date.raw}-${index}`}>
                      <td>{index + 1}</td>
                      <td>{date.raw}</td>
                      <td>{date.iso || "Not parsed"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-muted mb-0">No dates were detected.</p>
          )}
        </div>
      </div>

      {/* Extracted PDF Text */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <h5 className="fw-bold mb-3">Extracted PDF Text</h5>

          {document.text?.trim() ? (
            <pre
              className="bg-light rounded p-3 mb-0"
              style={{
                maxHeight: "450px",
                overflowY: "auto",
                whiteSpace: "pre-wrap",
                overflowWrap: "anywhere",
                fontFamily: "inherit",
                fontSize: "14px",
                lineHeight: "1.7"
              }}
            >
              {document.text}
            </pre>
          ) : (
            <p className="text-muted mb-0">
              No extracted text is available.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocumentDetails;