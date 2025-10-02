import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";
import { comparePasswords } from "./utils/password";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: storage.sessionStore,
  };

  app.set("trust proxy", 1);
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(
      { usernameField: "email", passReqToCallback: true },
      async (req, email, password, done) => {
        console.log("Attempting to log in user:", email);
        const user = await storage.getUserByEmail(email);
        console.log("User found in database:", user);
        if (!user) {
          return done(null, false, { message: 'Invalid credentials' });
        }
        const passwordMatch = await comparePasswords(password, user.password);
        console.log("Password comparison result:", passwordMatch);
        if (!passwordMatch) {
          return done(null, false, { message: 'Invalid credentials' });
        } else {
          return done(null, user);
        }
      }
    ),
  );

  passport.serializeUser((user, done) => done(null, user.id));
  passport.deserializeUser(async (id: string, done) => {
    const user = await storage.getUser(id);
    done(null, user);
  });

  app.post("/api/register", async (req, res, next) => {
    try {
      const { email, username } = req.body;
      
      const existingUserByEmail = await storage.getUserByEmail(email);
      if (existingUserByEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      const existingUserByUsername = await storage.getUserByUsername(username);
      if (existingUserByUsername) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await storage.createUser({
        ...req.body,
        password: await hashPassword(req.body.password),
      });

      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json({ ...user, password: undefined });
      });
    } catch (error) {
      next(error);
    }
  });

  app.post("/api/login", async (req, res, next) => {
    if (req.body.role === "guest") {
      try {
        let user = await storage.getUserByEmail(req.body.email);
        if (!user) {
          user = await storage.createUser({
            email: req.body.email,
            username: req.body.email.split("@")[0],
            password: await hashPassword(req.body.password),
            role: "guest",
          });
        }
        req.login(user, (err) => {
          if (err) return next(err);
          res.status(200).json({ ...user, password: undefined });
        });
      } catch (error) {
        next(error);
      }
    } else {
      passport.authenticate("local", { session: false }, (err: any, user: any, info: any) => {
        console.log("Passport authenticate callback entered.");
        if (err) {
          console.error("Passport authentication error:", err);
          return next(err);
        }
        if (!user) {
          console.log("Authentication failed: No user found.", info);
          return res.status(401).json({ message: info.message || 'Authentication failed' });
        }
        console.log("Authentication successful. User:", user.id);
        req.logIn(user, (err) => {
          if (err) {
            console.error("req.logIn error:", err);
            return next(err);
          }
          res.status(200).json({ ...user, password: undefined });
        });
      })(req, res, next);
    }
  });

  app.post("/api/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.get("/api/user", (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json({ ...req.user, password: undefined });
  });
}
