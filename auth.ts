import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

export const { auth, handlers, signIn, signOut } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),
  ],
   pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        const res = await fetch("http://localhost:8000/addUser", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: user.email,
            name: user.name,
            image: user.image,
            provider: "google",
          }),
        });
        const userData = await res.json();
        user.id = userData.id;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string;
      }
      return session;
    },
  }
});

// import NextAuth from "next-auth";
// import Google from "next-auth/providers/google";
// import jwt from "jsonwebtoken";

// export const { auth, handlers, signIn, signOut } = NextAuth({
//   secret: process.env.NEXTAUTH_SECRET,
//   providers: [
//     Google({
//       clientId: process.env.AUTH_GOOGLE_ID!,
//       clientSecret: process.env.AUTH_GOOGLE_SECRET!,
//     }),
//   ],
//    pages: {
//     signIn: "/login",
//   },
//   callbacks: {
//     async signIn({ user, account }) {
//       if (account?.provider === "google") {
//         const res = await fetch( `${process.env.BACKEND_URL}/api/v1/user`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             email: user.email,
//             name: user.name,
//             image: user.image,
//             provider: "google",
//           }),
//         });
//         const userData = await res.json();
//         user.id = userData.id;
//       }
//       return true;
//     },
//     async jwt({ token, user }) {
//       if (user) {
//         token.backendToken = jwt.sign(
//           {
//             id: user.id,
//             email: user.email,
//             name: user.name,
//           },
//           process.env.BACKEND_JWT_SECRET!,
//           { expiresIn: "1h" }
//         );
//       }
//       return token;
//     },

//     async session({ session, token }) {
//       if (session.user) {
//         session.backendToken = token.backendToken as string;
//       }
//       return session;
//     },
//   }
// });
