// src/routes/member.routes.ts
import { Router, Request, Response, NextFunction } from "express";
import { db } from "../../db/index";
import { members, oauthTokens } from "../../db/schema";
import { and, eq, or, ilike } from "drizzle-orm";

const router = Router();

// GET /api/members - Search members
router.get(
  "/members",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { playUri, searchText } = req.query;

      if (!playUri || !searchText) {
        return res.status(400).json({
          error: "playUri and searchText are required parameters",
        });
      }

      // Search members by playUri and searchText (name or email)
      const result = await db
        .select()
        .from(members)
        .where(
          and(
            eq(members.playUri, playUri as string),
            or(
              ilike(members.name, `%${searchText}%`),
              ilike(members.email, `%${searchText}%`),
            ),
            eq(members.isActive, true),
          ),
        )
        .limit(50);

      res.json(result);
    } catch (err) {
      next(err);
    }
  },
);

// GET /members/:memberUUID - Get member by UUID (This should be under /api too)
router.get(
  "/:memberUUID",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { memberUUID } = req.params;

      if (!memberUUID) {
        return res.status(400).json({ error: "memberUUID is required" });
      }

      const result = await db
        .select()
        .from(members)
        .where(eq(members.uuid, memberUUID))
        .limit(1);

      if (result.length === 0) {
        return res.status(404).json({
          error: "No member found",
          memberUUID,
        });
      }

      res.json(result[0]);
    } catch (err) {
      next(err);
    }
  },
);

// GET /api/members-with-tokens - Get all members with their OAuth tokens (JOIN implementation)
router.get(
  "/members-with-tokens",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Get all active members
      const allMembers = await db
        .select()
        .from(members)
        .where(eq(members.isActive, true));

      // For each member, get their latest OAuth token
      const membersWithTokens = await Promise.all(
        allMembers.map(async (member) => {
          const latestToken = await db
            .select()
            .from(oauthTokens)
            .where(eq(oauthTokens.memberId, member.id))
            .orderBy(oauthTokens.createdAt)
            .limit(1);

          return {
            ...member,
            oauthToken: latestToken.length > 0 ? {
              id: latestToken[0].id,
              accessToken: latestToken[0].accessToken,
              refreshToken: latestToken[0].refreshToken,
              tokenType: latestToken[0].tokenType,
              expiresAt: latestToken[0].expiresAt,
              createdAt: latestToken[0].createdAt,
            } : null,
          };
        })
      );

      res.json({
        count: membersWithTokens.length,
        members: membersWithTokens,
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;