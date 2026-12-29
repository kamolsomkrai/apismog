// routes/dashboardRoutes.js
const express = require("express");
const { check } = require("express-validator");
const {
  getDiseaseByHospitalController,
  getPm25Controller,
  getActivityListController,
  getClusterController,
} = require("../controllers/dashboardController");
const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: ข้อมูลแดชบอร์ดเดิม
 *   description: ข้อมูลแดชบอร์ดสาธารณะ ไม่ต้องยืนยันตัวตน
 */

/**
 * @swagger
 * /api/public/diseasebyhospital:
 *   post:
 *     summary: จำนวนผู้ป่วยแยกตามกลุ่มโรคและโรงพยาบาล
 *     tags: [ข้อมูลแดชบอร์ดเดิม]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               province:
 *                 type: string
 *                 description: ชื่อจังหวัด เช่น แพร่
 *                 example: "แพร่"
 *               start_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-01-01"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-01-31"
 *               search:
 *                 type: string
 *                 description: ค้นหาบางส่วนของชื่อกลุ่มโรค
 *                 example: "ทางเดินหายใจ"
 *     responses:
 *       200:
 *         description: รายการจำนวนผู้ป่วยแยกโรงพยาบาล ส่งกลับเป็นอาร์เรย์โดยตรง
 *       400:
 *         description: พารามิเตอร์ไม่ถูกต้อง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในระบบ
 */
router.post(
  "/diseasebyhospital",
  [
    check("province").optional().trim().escape(),
    check("start_date").optional().isISO8601(),
    check("end_date").optional().isISO8601(),
    check("search").optional().trim().escape(),
  ],
  getDiseaseByHospitalController
);

/**
 * @swagger
 * /api/public/pm25:
 *   post:
 *     summary: ข้อมูล PM2.5 รายอำเภอ
 *     tags: [ข้อมูลแดชบอร์ดเดิม]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               province:
 *                 type: string
 *                 description: ชื่อจังหวัด
 *                 example: "แพร่"
 *               start_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-01-01"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 example: "2026-01-07"
 *               search:
 *                 type: string
 *                 description: ค่ากรองสถานะการตรวจวัด
 *     responses:
 *       200:
 *         description: รายการ PM2.5 พร้อมรหัสอำเภอ ส่งกลับเป็นอาร์เรย์โดยตรง
 *       400:
 *         description: พารามิเตอร์ไม่ถูกต้อง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในระบบ
 */
router.post(
  "/pm25",
  [
    check("province").optional().trim().escape(),
    check("start_date").optional().isISO8601(),
    check("end_date").optional().isISO8601(),
    check("search").optional().trim().escape(),
  ],
  getPm25Controller
);

/**
 * @swagger
 * /api/public/activitylist:
 *   get:
 *     summary: รายการกิจกรรมมาตรการที่ 1 พร้อมข้อมูลไฟล์แนบแบบเดิม
 *     description: คืนอาร์เรย์โดยตรง หากต้องการแบ่งหน้าและ URL เปิดรูปให้ใช้ /api/public/v2/measures/1
 *     tags: [ข้อมูลแดชบอร์ดเดิม]
 *     security: []
 *     responses:
 *       200:
 *         description: รายการกิจกรรมและไฟล์แนบ
 *       500:
 *         description: เกิดข้อผิดพลาดภายในระบบ
 */
router.get("/activitylist", getActivityListController);

/**
 * @swagger
 * /api/public/cluster:
 *   get:
 *     summary: สรุปกลุ่มก้อนผู้ป่วย
 *     tags: [ข้อมูลแดชบอร์ดเดิม]
 *     responses:
 *       200:
 *         description: รายการสรุปกลุ่มก้อนผู้ป่วย ส่งกลับเป็นอาร์เรย์โดยตรง
 *       500:
 *         description: เกิดข้อผิดพลาดภายในระบบ
 */
router.get("/cluster", getClusterController);

module.exports = router;
