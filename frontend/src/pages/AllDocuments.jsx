
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FiFileText,
  FiSearch,
  FiRefreshCw,
  FiAlertCircle,
  FiEye
} from "react-icons/fi";

import API from "../services/api";

function AllDocuments() {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/documents");

      setDocuments(response.data.documents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to fetch documents."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const filteredDocuments = documents.filter((doc) =>
    doc.originalName?.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="documents-page">
      <div className="page-heading-row">
        <div>
          <span className="eyebrow">DOCUMENT MANAGEMENT</span>
          <h1>All Documents</h1>
          <p>Manage and view all your uploaded PDF documents.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchDocuments}
          disabled={loading}
        >
          <FiRefreshCw /> Refresh
        </button>
      </div>

      <div className="documents-toolbar">
        <div className="documents-search">
          <FiSearch />
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="documents-count">
          Total Documents: <strong>{documents.length}</strong>
        </div>
      </div>

      <div className="documents-table-panel">
        {loading ? (
          <div className="documents-state">
            <div className="spinner-border text-info" />
            <p>Loading documents...</p>
          </div>
        ) : error ? (
          <div className="documents-state error-state">
            <FiAlertCircle />
            <p>{error}</p>
            <button onClick={fetchDocuments}>Try Again</button>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="documents-state">
            <FiFileText />
            <h3>No documents found</h3>
            <p>
              {search
                ? "Try another search term."
                : "Upload your first PDF to see it here."}
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="documents-table">
              <thead>
                <tr>
                  <th>DOCUMENT NAME</th>
                  <th>UPLOAD DATE</th>
                  <th>PAGES</th>
                  <th>WORDS</th>
                  <th>EMAILS</th>
                  <th>DATES</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredDocuments.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <div className="document-name-cell">
                        <span className="document-file-icon">
                          <FiFileText />
                        </span>
                        <strong>{doc.originalName}</strong>
                      </div>
                    </td>

                    <td>{formatDate(doc.createdAt)}</td>
                    <td>{doc.pageCount ?? "—"}</td>
                    <td>{doc.wordCount ?? "—"}</td>
                    <td>{doc.emails?.length ?? 0}</td>
                    <td>{doc.dates?.length ?? 0}</td>

                    <td>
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
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary d-inline-flex align-items-center gap-1"
                        onClick={() =>
                          navigate(`/dashboard/documents/${doc._id}`)
                        }
                      >
                        <FiEye />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllDocuments;
