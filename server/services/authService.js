const crypto = require("crypto");

const getAuthSecret = () => process.env.AUTH_SECRET || "devtrack-local-secret";

const createAuthToken = (user) => {
	const payload = Buffer.from(
		JSON.stringify({ userId: user._id.toString(), exp: Date.now() + 604800000 }),
	).toString("base64url");
	const signature = crypto.createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");

	return `${payload}.${signature}`;
};

const getUserIdFromToken = (token) => {
	if (!token) {
		return null;
	}

	const [payload, signature] = token.split(".");
	if (!payload || !signature) {
		return null;
	}

	const expectedSignature = crypto.createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
	const providedSignature = Buffer.from(signature);
	const expectedSignatureBuffer = Buffer.from(expectedSignature);
	const signaturesMatch =
		providedSignature.length === expectedSignatureBuffer.length &&
		crypto.timingSafeEqual(providedSignature, expectedSignatureBuffer);

	if (!signaturesMatch) {
		return null;
	}

	try {
		const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
		return data.exp > Date.now() ? data.userId : null;
	} catch {
		return null;
	}
};

module.exports = {
	createAuthToken,
	getUserIdFromToken,
};
