import express from "express";
import adminRouter from "./admin.js";
import divisionRouter from "./division.js";
import districtRouter from "./district.js";
import officeRouter from "./office.js";
import postRouter from "./post.js";
import officePostRouter from "./office_post.js";
import userRouter from "./user.js";
import eSign from "./eSign.js";
import factoryForms from "./factoryForms.js";
import users from "./users.js";
import ammend from "./ammend.js";

import renewals from "./renewals.js";

import applications from './applications.js'

const router = express.Router();

router.use("/admin", adminRouter);
router.use("/division", divisionRouter);
router.use("/district", districtRouter);
router.use("/office", officeRouter);
router.use("/post", postRouter);
router.use("/officePost", officePostRouter);
router.use("/user", userRouter);

router.use("/esign", eSign);
router.use("/users", users);
router.use("/forms", factoryForms);
router.use('/applications', applications)
router.use('/ammends', ammend)
console.log('Renewal Index Hit')
router.use('/renewals', renewals)


export default router;