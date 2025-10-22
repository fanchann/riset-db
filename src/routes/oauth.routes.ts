// src/routes/oauth.routes.ts
import { Router, Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "../../db/index";
import { members, oauthTokens } from "../../db/schema";
import { eq } from "drizzle-orm";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// GET /oauth/refreshtoken/:token - Refresh OAuth token
router.get(
  "/refreshtoken/:token",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({ error: "token is required" });
      }

      // Find the refresh token in database
      const tokenRecord = await db
        .select()
        .from(oauthTokens)
        .where(eq(oauthTokens.refreshToken, token))
        .limit(1);

      if (tokenRecord.length === 0) {
        return res.status(404).json({
          error: "Invalid refresh token",
        });
      }

      const currentToken = tokenRecord[0];

      // Check if token is expired
      if (new Date() > currentToken.expiresAt) {
        return res.status(401).json({
          error: "Refresh token has expired",
        });
      }

      // Get member data
      const member = await db
        .select()
        .from(members)
        .where(eq(members.id, currentToken.memberId))
        .limit(1);

      if (member.length === 0) {
        return res.status(404).json({
          error: "Member not found",
        });
      }

      // Generate new access token
      const newAccessToken = jwt.sign(
        {
          memberId: member[0].id,
          email: member[0].email,
        },
        JWT_SECRET,
        { expiresIn: "1h" },
      );

      // Generate new refresh token
      const newRefreshToken = jwt.sign(
        {
          memberId: member[0].id,
          type: "refresh",
        },
        JWT_SECRET,
        { expiresIn: "7d" },
      );

      // Update token in database
      const newExpiresAt = new Date();
      newExpiresAt.setDate(newExpiresAt.getDate() + 7);

      await db
        .update(oauthTokens)
        .set({
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
          expiresAt: newExpiresAt,
          updatedAt: new Date(),
        })
        .where(eq(oauthTokens.id, currentToken.id));

      res.json({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        tokenType: "Bearer",
        expiresIn: 3600, // 1 hour in seconds
        expiresAt: newExpiresAt,
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;