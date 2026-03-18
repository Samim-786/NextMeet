// app/api/auth/[...nextauth]/route.js
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },

      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        try {
          await connectDB();

          // Find user with password (select:false by default)
          const user = await User.findOne({
            email: credentials.email.toLowerCase(),
          }).select("+password");

          if (!user) {
            throw new Error("No account found with this email");
          }

          if (!user.isActive) {
            throw new Error("Your account has been deactivated");
          }

          // Compare password
          const isValid = await user.comparePassword(credentials.password);
          if (!isValid) {
            throw new Error("Incorrect password");
          }

          // Return user object (saved in JWT token)
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            avatar: user.avatar,
          };
        } catch (error) {
          throw new Error(error.message);
        }
      },
    }),
  ],

  // ─── Callbacks ─────────────────────────────────────────────
  callbacks: {
    // Add user id to JWT token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.avatar = user.avatar;
      }
      return token;
    },

    // Add user id to session
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.avatar = token.avatar;
      }
      return session;
    },
  },

  // ─── Pages ─────────────────────────────────────────────────
  pages: {
    signIn: "/login",
    error: "/login",
  },

  // ─── Session ───────────────────────────────────────────────
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  },

  secret: process.env.NEXTAUTH_SECRET,

  debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST, authOptions };