import { useState } from "react";
import { verifyHandle } from "../../services/dashboardService";

const AVAILABLE_PLATFORMS = [
  { id: "leetcode", name: "LeetCode", placeholder: "e.g. neal_wu", logo: "leetcode" },
  { id: "codeforces", name: "Codeforces", placeholder: "e.g. tourist", logo: "codeforces" },
  { id: "atcoder", name: "AtCoder", placeholder: "e.g. chokudai", logo: "atcoder" },
  { id: "geeksforgeeks", name: "GeeksforGeeks", placeholder: "e.g. username", logo: "geeksforgeeks" },
  { id: "takeuforward", name: "takeUforward (TUF)", placeholder: "e.g. striver", logo: null },
  { id: "github", name: "GitHub", placeholder: "e.g. octocat", logo: "github" },
];

const getPlatformLogoUrl = (logo) =>
  logo ? `https://cdn.simpleicons.org/${logo}` : null;

const ManageProfilesModal = ({ isOpen, onClose, currentProfiles = [], onSave }) => {
  if (!isOpen) return null;

  // Initialize profiles state map
  const [profiles, setProfiles] = useState(() => {
    const map = {};
    AVAILABLE_PLATFORMS.forEach((p) => {
      const existing = currentProfiles.find((cp) => cp.platform === p.id);
      map[p.id] = {
        handle: existing ? existing.handle : "",
        enabled: existing ? existing.enabled !== false : true,
      };
    });
    return map;
  });

  const [verifying, setVerifying] = useState({});
  const [verificationResults, setVerificationResults] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleHandleChange = (platformId, val) => {
    setProfiles((prev) => ({
      ...prev,
      [platformId]: { ...prev[platformId], handle: val },
    }));
    // Clear verification result when edited
    setVerificationResults((prev) => ({ ...prev, [platformId]: null }));
  };

  const handleVerify = async (platformId) => {
    const handle = (profiles[platformId]?.handle || "").trim();
    if (!handle) return;

    setVerifying((prev) => ({ ...prev, [platformId]: true }));
    setVerificationResults((prev) => ({ ...prev, [platformId]: null }));

    try {
      const result = await verifyHandle(platformId, handle);
      if (result.valid) {
        let details = "Verified";
        if (result.profile?.stats?.solved) {
          details = `Verified · ${result.profile.stats.solved} solved`;
        } else if (result.profile?.stats?.rating) {
          details = `Verified · Rating ${result.profile.stats.rating}`;
        }
        setVerificationResults((prev) => ({
          ...prev,
          [platformId]: { success: true, message: details },
        }));
      } else {
        setVerificationResults((prev) => ({
          ...prev,
          [platformId]: { success: false, message: result.message || "Not found" },
        }));
      }
    } catch (err) {
      setVerificationResults((prev) => ({
        ...prev,
        [platformId]: { success: false, message: err.message || "Failed to verify" },
      }));
    } finally {
      setVerifying((prev) => ({ ...prev, [platformId]: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg("");

    try {
      // Build array of active profiles with handles
      const profileArray = Object.entries(profiles)
        .filter(([_, data]) => data.handle && data.handle.trim().length > 0)
        .map(([platform, data]) => ({
          platform,
          handle: data.handle.trim(),
          enabled: data.enabled !== false,
        }));

      await onSave(profileArray);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || "Failed to save profiles");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="section-kicker">Platform Connections</span>
            <h2>Link Coding Profiles</h2>
            <p className="modal-sub">
              Enter your handles across competitive programming and coding platforms.
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {errorMsg && <div className="modal-error-banner">{errorMsg}</div>}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="platform-inputs-list">
            {AVAILABLE_PLATFORMS.map((plat) => {
              const profile = profiles[plat.id] || { handle: "" };
              const isVerifyingThis = verifying[plat.id];
              const verifyResult = verificationResults[plat.id];

              return (
                <div key={plat.id} className="modal-platform-row">
                  <div className="modal-platform-info">
                    <span className="platform-symbol">
                      {plat.logo ? (
                        <img src={getPlatformLogoUrl(plat.logo)} alt="" />
                      ) : (
                        <span className="platform-logo-fallback">T</span>
                      )}
                    </span>
                    <div>
                      <strong>{plat.name}</strong>
                    </div>
                  </div>

                  <div className="modal-input-wrap">
                    <input
                      type="text"
                      className="modal-handle-input"
                      placeholder={plat.placeholder}
                      value={profile.handle}
                      onChange={(e) => handleHandleChange(plat.id, e.target.value)}
                    />

                    {profile.handle.trim() && (
                      <button
                        type="button"
                        className={`modal-verify-btn ${isVerifyingThis ? "loading" : ""}`}
                        disabled={isVerifyingThis}
                        onClick={() => handleVerify(plat.id)}
                      >
                        {isVerifyingThis ? "..." : "Verify"}
                      </button>
                    )}
                  </div>

                  {verifyResult && (
                    <div
                      className={`verify-feedback ${verifyResult.success ? "success" : "error"}`}
                    >
                      {verifyResult.success ? "✓" : "✗"} {verifyResult.message}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="modal-cancel-btn"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="modal-save-btn"
              disabled={isSaving}
            >
              {isSaving ? "Saving & Syncing..." : "Save & Sync All"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ManageProfilesModal;
