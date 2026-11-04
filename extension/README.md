# DevTrack Application Capture

The extension is a local, unpacked Chrome Manifest V3 extension. It does not upload resumes or whole page contents. When opened on an HTTP(S) job page, it reads the page title, first heading, site name, current URL, and filenames present in file inputs. Review or correct the values before saving.

## Install for development

1. Start DevTrack's server and client and sign in to the dashboard.
2. Open **Applications → DevTrack browser extension → Pair extension** and copy the one-time pairing code.
3. In Chrome, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select this `extension` directory.
4. Open the DevTrack extension popup. Keep the default API URL for a local server, paste the code, and choose **Pair extension**.
5. Open an application page, choose the resume file in that page's application form, open the extension, review the detected values, and save the application before the page clears its form.

The extension asks for host access to the configured DevTrack API. Its `activeTab` and `scripting` permissions are used only after the popup is opened on a page. Resume file contents are never read or uploaded; only the selected filename may be saved. If the confirmation email later arrives in a connected Gmail inbox, DevTrack links it only when the company, role, and date match a single captured application.

## Security and access

The pairing code is single-use and expires after 10 minutes. Pairing exchanges it for a 180-day, capture-only bearer token, stored in the browser's extension storage. The dashboard lists paired devices and can revoke one or all tokens; the popup's disconnect action revokes its current token, and resetting the DevTrack password also revokes extension tokens. Disconnecting or revoking a device prevents further captures from it.

The extension calls the API with credentials omitted; it never receives or sends the DevTrack login cookie. A local extension may be loaded unpacked; Chrome Web Store publication and review are separate steps.

To use a deployed DevTrack server, enter its HTTPS API base URL (ending in `/api`) when pairing. The server must allow the Chrome extension origin in CORS; the current server accepts valid Chrome extension origins for extension endpoints without enabling credentialed CORS.
