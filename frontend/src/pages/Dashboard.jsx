
import { useEffect, useState } from "react";
import {
  FiFileText,
  FiCheckCircle,
  FiClock,
  FiAlertCircle,
  FiArrowUpRight,
  FiUploadCloud,
  FiRefreshCw
} from "react-icons/fi";

import { useNavigate } from "react-router-dom";
import API from "../services/api";

function Dashboard() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/documents");

      setDocuments(response.data.documents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const totalDocuments = documents.length;

  const processedDocuments = documents.filter(
    (doc) => doc.status === "completed"
  ).length;

  const processingDocuments = documents.filter(
    (doc) => doc.status === "processing"
  ).length;

  const failedDocuments = documents.filter(
    (doc) => doc.status === "failed"
  ).length;

  const stats = [
    {
      label: "Total Documents",
      value: totalDocuments,
      note: "Your uploaded files",
      icon: <FiFileText />,
      className: "stat-blue"
    },
    {
      label: "Processed",
      value: processedDocuments,
      note: "Successfully extracted",
      icon: <FiCheckCircle />,
      className: "stat-green"
    },
    {
      label: "Processing",
      value: processingDocuments,
      note: "Currently in progress",
      icon: <FiClock />,
      className: "stat-orange"
    },
    {
      label: "Failed",
      value: failedDocuments,
      note: "Need your attention",
      icon: <FiAlertCircle />,
      className: "stat-red"
    }
  ];

  const recentDocuments = [...documents]
    .sort(
      (a, b) =>
        new Date(b.createdAt || b.processedAt || 0) -
        new Date(a.createdAt || a.processedAt || 0)
    )
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="overview-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">WORKSPACE OVERVIEW</span>
          <h1>Dashboard</h1>
          <p>Track and manage all your documents in one place.</p>
        </div>

        <button
          className="primary-action"
          onClick={() => navigate("/dashboard/upload")}
        >
          <FiUploadCloud />
          Upload Document
        </button>
      </div>

      {error && (
        <div className="upload-message upload-error">
          <FiAlertCircle />
          {error}
          <button onClick={fetchDocuments}>Retry</button>
        </div>
      )}

      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className="stat-card-top">
              <span>{stat.label}</span>
              <div className={`stat-icon ${stat.className}`}>
                {stat.icon}
              </div>
            </div>

            <h2>{loading ? "—" : stat.value}</h2>
            <p>{stat.note}</p>
          </div>
        ))}
      </div>

      <div className="dashboard-panels">
        <section className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Documents</h3>
              <p>Your latest uploaded documents</p>
            </div>

            <button
              className="text-action"
              onClick={() => navigate("/dashboard/documents")}
            >
              View all <FiArrowUpRight />
            </button>
          </div>

          {loading ? (
            <div className="empty-documents">
              <FiRefreshCw className="loading-icon" />
              <p>Loading your documents...</p>
            </div>
          ) : recentDocuments.length === 0 ? (
            <div className="empty-documents">
              <div className="empty-icon">
                <FiFileText />
              </div>
              <h4>No documents yet</h4>
              <p>
                Upload your first PDF to start extracting information.
              </p>
              <button
                className="secondary-action"
                onClick={() => navigate("/dashboard/upload")}
              >
                <FiUploadCloud /> Upload your first document
              </button>
            </div>
          ) : (
            <div className="recent-documents-list">
              {recentDocuments.map((doc) => (
                <div className="recent-document-item" key={doc._id}>
                  <div className="document-file-icon">
                    <FiFileText />
                  </div>

                  <div className="recent-document-info">
                    <strong>{doc.originalName}</strong>
                    <span>
                      {formatDate(doc.createdAt)} · {doc.pageCount ?? "—"} pages
                    </span>
                  </div>

                  <span
                    className={`document-status ${
                      doc.status === "completed"
                        ? "status-completed"
                        : doc.status === "failed"
                        ? "status-failed"
                        : "status-processing"
                    }`}
                  >
                    {doc.status || "processing"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Quick Guide</h3>
              <p>Get started with DocuFlow</p>
            </div>
          </div>

          <div className="guide-list">
            <div className="guide-item">
              <span className="guide-number">01</span>
              <div>
                <strong>Upload a PDF</strong>
                <p>Select a document from your device.</p>
              </div>
            </div>

            <div className="guide-item">
              <span className="guide-number">02</span>
              <div>
                <strong>Automatic extraction</strong>
                <p>DocuFlow extracts text, emails and dates.</p>
              </div>
            </div>

            <div className="guide-item">
              <span className="guide-number">03</span>
              <div>
                <strong>Review your results</strong>
                <p>View extracted information anytime.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Dashboard;
