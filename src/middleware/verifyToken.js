
import { createRemoteJWKSet, jwtVerify } from "jose";

let JWKS;

// Better Auth JWKS URL তৈরি
function getJWKS() {
  if (JWKS) return JWKS;

  if (!process.env.CLIENT_URL) {
    throw new Error("CLIENT_URL is not configured");
  }

  const clientURL = process.env.CLIENT_URL.replace(/\/+$/, "");

  JWKS = createRemoteJWKSet(
    new URL(`${clientURL}/api/auth/jwks`)
  );

  return JWKS;
}

// JWT Token Verify Middleware
export async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  console.log('authHeader==',authHeader);
  

  // Token আছে কি না পরীক্ষা
  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization token is required",
    });
  }

  // Bearer Token আলাদা করা
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({
      success: false,
      message: "Use: Bearer <token>",
    });
  }

  try {
    // JWT Token Verify
    const { payload } = await jwtVerify(
      token,
      getJWKS()
    );

    // Token থেকে পাওয়া User Information দেখা
    console.log("jwt take veryfy token user payload:", payload);

    // User Information Request-এ রাখা
    req.user = payload;

    next();

  } catch (error) {
    console.error("JWT verification failed:", error.message);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
}
