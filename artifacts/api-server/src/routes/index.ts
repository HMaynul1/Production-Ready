import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import seedRouter from "./seed.js";
import estimateRouter from "./estimate.js";
import estimationsRouter from "./estimations.js";
import vouchersRouter from "./vouchers.js";
import payrollRouter from "./payroll.js";
import dashboardRouter from "./dashboard.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(seedRouter);
router.use(estimateRouter);
router.use(estimationsRouter);
router.use(vouchersRouter);
router.use(payrollRouter);
router.use(dashboardRouter);

export default router;
