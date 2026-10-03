import { useEffect, useState } from "react";
import {
  createApplication,
  deleteApplication,
  getApplications,
  updateApplication,
} from "../../services/applicationService";

const STATUS_OPTIONS = [
  ["applied", "Applied"],
  ["screening", "Screening"],
  ["interview", "Interview"],
  ["offer", "Offer"],
  ["rejected", "Rejected"],
  ["withdrawn", "Withdrawn"],
];

const emptyForm = {
  company: "",
  role: "",
  status: "applied",
  appliedAt: new Date().toISOString().slice(0, 10),
  jobUrl: "",
  location: "",
  resumeName: "",
  resumeUrl: "",
  notes: "",
};

const formatDate = (value) => {
  if (!value) return "No date";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ApplicationsPanel = () => {
  const [applications, setApplications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const loadApplications = async () => {
    try {
      const data = await getApplications();
      setApplications(data.applications || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const openNewForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setIsFormOpen(true);
  };

  const openEditForm = (application) => {
    setEditingId(application._id);
    setForm({
      company: application.company || "",
      role: application.role || "",
      status: application.status || "applied",
      appliedAt: application.appliedAt ? new Date(application.appliedAt).toISOString().slice(0, 10) : "",
      jobUrl: application.jobUrl || "",
      location: application.location || "",
      resumeName: application.resumeName || "",
      resumeUrl: application.resumeUrl || "",
      notes: application.notes || "",
    });
    setError("");
    setIsFormOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setError("");

    try {
      if (editingId) {
        await updateApplication(editingId, form);
      } else {
        await createApplication(form);
      }
      await loadApplications();
      setIsFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this job application?")) return;

    try {
      await deleteApplication(id);
      setApplications((current) => current.filter((application) => application._id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <section className="applications-panel dashboard-section">
      <div className="section-heading">
        <div>
          <span className="section-kicker">Career Tracker</span>
          <h2>Applied Jobs</h2>
          <p className="section-subtext">Keep every application and the resume version used for it in one place.</p>
        </div>
        <button type="button" className="connect-source-btn" onClick={openNewForm}>
          + Add Application
        </button>
      </div>

      {error && <div className="modal-error-banner">{error}</div>}

      {isFormOpen && (
        <form className="application-form" onSubmit={handleSubmit}>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="application-company">Company *</label>
              <input id="application-company" className="modal-handle-input" value={form.company} onChange={(event) => setForm({ ...form, company: event.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="application-role">Role *</label>
              <input id="application-role" className="modal-handle-input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} required />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="application-status">Status</label>
              <select id="application-status" className="modal-handle-input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                {STATUS_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="application-date">Applied date</label>
              <input id="application-date" type="date" className="modal-handle-input" value={form.appliedAt} onChange={(event) => setForm({ ...form, appliedAt: event.target.value })} />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="application-resume">Resume used *</label>
              <input id="application-resume" className="modal-handle-input" placeholder="e.g. frontend-resume-v3.pdf" value={form.resumeName} onChange={(event) => setForm({ ...form, resumeName: event.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="application-location">Location</label>
              <input id="application-location" className="modal-handle-input" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="application-job-url">Job URL</label>
              <input id="application-job-url" type="url" className="modal-handle-input" placeholder="https://..." value={form.jobUrl} onChange={(event) => setForm({ ...form, jobUrl: event.target.value })} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="application-resume-url">Resume URL</label>
              <input id="application-resume-url" type="url" className="modal-handle-input" placeholder="Optional stored file link" value={form.resumeUrl} onChange={(event) => setForm({ ...form, resumeUrl: event.target.value })} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="application-notes">Notes</label>
            <textarea id="application-notes" className="modal-textarea" rows="3" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </div>
          <div className="application-form-actions">
            <button type="button" className="modal-cancel-btn" onClick={() => setIsFormOpen(false)}>Cancel</button>
            <button type="submit" className="modal-save-btn" disabled={isSaving}>{isSaving ? "Saving..." : editingId ? "Update Application" : "Save Application"}</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="submissions-empty">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="submissions-empty">No applications tracked yet. Add your first applied job above.</div>
      ) : (
        <div className="applications-list">
          {applications.map((application) => (
            <article className="application-row" key={application._id}>
              <div className="application-company-mark">{application.company.slice(0, 1).toUpperCase()}</div>
              <div className="application-details">
                <div className="application-title-row">
                  {application.jobUrl ? <a href={application.jobUrl} target="_blank" rel="noopener noreferrer"><strong>{application.role}</strong> ↗</a> : <strong>{application.role}</strong>}
                  <span className={`application-status status-${application.status}`}>{application.status}</span>
                </div>
                <p>{application.company}{application.location ? ` · ${application.location}` : ""} · Applied {formatDate(application.appliedAt)}</p>
                <div className="application-resume">Resume: {application.resumeUrl ? <a href={application.resumeUrl} target="_blank" rel="noopener noreferrer">{application.resumeName} ↗</a> : application.resumeName}</div>
              </div>
              <div className="application-actions">
                <button type="button" onClick={() => openEditForm(application)}>Edit</button>
                <button type="button" onClick={() => handleDelete(application._id)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default ApplicationsPanel;
