import express from "express";
import { admin_createPost } from "../controllers/admin.controller.js";

const router = express.Router();

router.get("/create_post",  admin_createPost)

export default router;