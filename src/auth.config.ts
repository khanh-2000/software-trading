import type { NextAuthConfig } from "next-auth"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs"
import prisma from "@/lib/prisma" 
import Email from "next-auth/providers/email";

export default {
  providers: [
     Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Username", type: "text", placeholder: "yourname" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Missing username or password")
        }

        const user = await prisma.user.findUnique({
          where: { email: String(credentials.email) },
        })

        if (!user || !user.password) {
          throw new Error("User not found or missing password")
        }

        const isValid = await bcrypt.compare(String(credentials.password), user.password)
        if (!isValid) {
          throw new Error("Invalid credentials")
        }

        return {
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
        }
      },
    }),
    GitHub,
    Google,
  ],

  pages: {
    signIn: "/login", // Custom page login
  },

  session: { strategy: "jwt" },
  secret: process.env.AUTH_SECRET,
} satisfies NextAuthConfig
