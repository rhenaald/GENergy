import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin, username } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
  userAc,
} from "better-auth/plugins/admin/access";
import { logAudit } from "./audit";
import { serverEnv } from "./env";
import { prisma } from "./prisma";

const ac = createAccessControl(defaultStatements);

const adminRolesMap = {
  admin: ac.newRole(adminAc.statements),
  anggota: ac.newRole(userAc.statements),
};

const isProd = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      divisionId: {
        type: "string",
        required: false,
        input: false,
      },
      prodi: {
        type: "string",
        required: false,
        input: false,
      },
      isActive: {
        type: "boolean",
        required: false,
        defaultValue: true,
        input: false,
      },
      mustChangePassword: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
    additionalFields: {
      activeUserRoleId: {
        type: "string",
        required: false,
        input: false,
      },
    },
  },
  advanced: {
    useSecureCookies: isProd,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
    },
  },
  rateLimit: {
    enabled: true,
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/username": {
        window: 60,
        max: 5,
      },
    },
  },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const dbUser = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { isActive: true, username: true },
          });

          if (!dbUser || !dbUser.isActive) {
            await logAudit({
              actorId: session.userId,
              action: "LOGIN_FAILED",
              entityType: "User",
              entityId: session.userId,
              metadata: {
                reason: "inactive_account",
                username: dbUser?.username ?? null,
              },
            }).catch(() => {});

            throw new APIError("UNAUTHORIZED", {
              message: "NPM atau password salah.",
            });
          }

          return { data: session };
        },
      },
    },
  },
  plugins: [
    username(),
    admin({
      ac,
      roles: adminRolesMap,
      defaultRole: "anggota",
      adminRoles: ["admin"],
    }),
    // nextCookies() MUST always be the last plugin in the array
    nextCookies(),
  ],
});
