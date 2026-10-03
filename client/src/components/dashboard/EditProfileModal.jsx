import { useState, useEffect } from "react";
import { updateProfile } from "../../services/authService";

const PRESET_AVATARS = [
  "https://api.dicebear.com/7.x/bottts/svg?seed=Felix",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Aiden",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Zoe",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Leo",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Shadow",
  "https://api.dicebear.com/7.x/bottts/svg?seed=Spark",
];

const EditProfileModal = ({ isOpen, onClose, user, onProfileUpdated }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    name: "",
    headline: "",
    bio: "",
    college: "",
    location: "",
    targetGoal: "",
    avatar: "",
    socialLinks: {
      github: "",
      linkedin: "",
      twitter: "",
      portfolio: "",
    },
  });

  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        headline: user.headline || "",
        bio: user.bio || "",
        college: user.college || "",
        location: user.location || "",
        targetGoal: user.targetGoal || "",
        avatar: user.avatar || "",
        socialLinks: {
          github: user.socialLinks?.github || "",
          linkedin: user.socialLinks?.linkedin || "",
          twitter: user.socialLinks?.twitter || "",
          portfolio: user.socialLinks?.portfolio || "",
        },
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("social.")) {
      const socialKey = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [socialKey]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSelectPreset = (avatarUrl) => {
    setFormData((prev) => ({ ...prev, avatar: avatarUrl }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg("Name cannot be empty");
      return;
    }

    setIsSaving(true);
    setErrorMsg("");

    try {
      const result = await updateProfile(formData);
      if (result.user) {
        onProfileUpdated(result.user);
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to save profile changes");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog edit-profile-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="section-kicker">Developer Profile</span>
            <h2>Edit Workspace Profile</h2>
            <p className="modal-sub">Personalize your name, bio, goal, and social links.</p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {errorMsg && <div className="modal-error-banner">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Avatar selector */}
          <div className="form-group avatar-picker-group">
            <label className="form-label">Profile Avatar</label>
            <div className="avatar-preview-row">
              <div className="current-avatar-preview">
                {formData.avatar ? (
                  <img src={formData.avatar} alt="Avatar preview" className="avatar-img-circle" />
                ) : (
                  <div className="avatar-initials-fallback">
                    {formData.name ? formData.name.slice(0, 2).toUpperCase() : "DT"}
                  </div>
                )}
              </div>

              <div className="preset-avatars-list">
                <span className="preset-hint">Presets:</span>
                {PRESET_AVATARS.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`preset-avatar-btn ${formData.avatar === url ? "selected" : ""}`}
                    onClick={() => handleSelectPreset(url)}
                  >
                    <img src={url} alt={`Preset ${i}`} />
                  </button>
                ))}
              </div>
            </div>

            <input
              type="url"
              name="avatar"
              placeholder="Or paste an image URL (e.g. GitHub/Imgur avatar)"
              className="modal-handle-input mt-2"
              value={formData.avatar}
              onChange={handleChange}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                required
                className="modal-handle-input"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Jai Dhuria"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Headline / Role</label>
              <input
                type="text"
                name="headline"
                className="modal-handle-input"
                value={formData.headline}
                onChange={handleChange}
                placeholder="e.g. SDE & Competitive Programmer"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Bio / About</label>
            <textarea
              name="bio"
              rows={2}
              className="modal-textarea"
              value={formData.bio}
              onChange={handleChange}
              placeholder="A few words about your journey, what you're practicing, or your goals..."
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">College / Organization</label>
              <input
                type="text"
                name="college"
                className="modal-handle-input"
                value={formData.college}
                onChange={handleChange}
                placeholder="e.g. IIT Delhi or Self-Taught"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                name="location"
                className="modal-handle-input"
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. Bengaluru, India"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">🎯 Target Coding Goal</label>
            <input
              type="text"
              name="targetGoal"
              className="modal-handle-input"
              value={formData.targetGoal}
              onChange={handleChange}
              placeholder="e.g. 500 Problems Solved & LeetCode Knight"
            />
          </div>

          {/* Social Links */}
          <div className="social-links-section">
            <label className="form-label">Social & Public Profiles</label>
            <div className="form-grid-2">
              <div className="form-group">
                <input
                  type="text"
                  name="social.github"
                  className="modal-handle-input"
                  placeholder="GitHub username or URL"
                  value={formData.socialLinks.github}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  name="social.linkedin"
                  className="modal-handle-input"
                  placeholder="LinkedIn URL"
                  value={formData.socialLinks.linkedin}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  name="social.twitter"
                  className="modal-handle-input"
                  placeholder="Twitter / X profile URL"
                  value={formData.socialLinks.twitter}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <input
                  type="text"
                  name="social.portfolio"
                  className="modal-handle-input"
                  placeholder="Portfolio / Personal Website"
                  value={formData.socialLinks.portfolio}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="modal-cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="modal-save-btn" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
