const express = require("express");
const router = express.Router();
const region1ExportController = require("../controllers/region1ExportController");

/**
 * @swagger
 * tags:
 *   name: ส่งออกข้อมูลเขตสุขภาพที่ 1
 *   description: ส่งออกข้อมูลสรุปรายวันระดับจังหวัดในเขตสุขภาพที่ 1 ไม่ต้องยืนยันตัวตน
 */

/**
 * @swagger
 * /api/region1_export/pm25:
 *   post:
 *     summary: ค่าเฉลี่ย PM2.5 รายวันระดับจังหวัด
 *     tags: [ส่งออกข้อมูลเขตสุขภาพที่ 1]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-01"
 *               end_date:
 *                 type: string
 *                 format: date
 *                 example: "2024-01-31"
 *               page:
 *                 type: integer
 *                 example: 1
 *               limit:
 *                 type: integer
 *                 example: 50
 *               provinces:
 *                 oneOf:
 *                   - type: string
 *                   - type: array
 *                     items:
 *                       type: string
 *                 description: รหัสจังหวัดเดียวหรือหลายจังหวัด รองรับชื่อพารามิเตอร์ provinces และ PROVINCES หากไม่ส่งจะรวม 8 จังหวัดเขตสุขภาพที่ 1
 *                 example: ["54"]
 *     responses:
 *       200:
 *         description: สำเร็จ พร้อมข้อมูลและการแบ่งหน้า
 *       400:
 *         description: รหัสจังหวัดไม่ถูกต้องหรืออยู่นอกเขตสุขภาพที่ 1
 *       500:
 *         description: เกิดข้อผิดพลาดภายในระบบ
 */
router.post("/pm25", region1ExportController.getPm25);

/**
 * @swagger
 * /api/region1_export/preparation:
 *   post:
 *     summary: รายงานการเตรียมความพร้อม มาตรการที่ 1 แยกจังหวัดและวันกิจกรรม
 *     tags: [ส่งออกข้อมูลเขตสุขภาพที่ 1]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *               end_date:
 *                 type: string
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *               provinces:
 *                 oneOf:
 *                   - type: string
 *                   - type: array
 *                     items:
 *                       type: string
 *                 description: รหัสจังหวัดเดียวหรือหลายจังหวัด รองรับ provinces และ PROVINCES หากไม่ส่งจะรวม 8 จังหวัดเขตสุขภาพที่ 1
 *                 example: ["54"]
 *     responses:
 *       200:
 *         description: สำเร็จ พร้อมข้อมูลและการแบ่งหน้า
 *       400:
 *         description: รหัสจังหวัดไม่ถูกต้องหรืออยู่นอกเขตสุขภาพที่ 1
 */
router.post("/preparation", region1ExportController.getPreparation);

/**
 * @swagger
 * /api/region1_export/emergency:
 *   post:
 *     summary: รายงานสถานการณ์ฉุกเฉิน ศูนย์ PHEOC กลุ่มเสี่ยง และห้องปลอดฝุ่น
 *     tags: [ส่งออกข้อมูลเขตสุขภาพที่ 1]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *               end_date:
 *                 type: string
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *               provinces:
 *                 oneOf:
 *                   - type: string
 *                   - type: array
 *                     items:
 *                       type: string
 *                 description: รหัสจังหวัดเดียวหรือหลายจังหวัด รองรับ provinces และ PROVINCES หากไม่ส่งจะรวม 8 จังหวัดเขตสุขภาพที่ 1
 *                 example: ["54"]
 *     responses:
 *       200:
 *         description: สำเร็จ พร้อมข้อมูลและการแบ่งหน้า
 *       400:
 *         description: รหัสจังหวัดไม่ถูกต้องหรืออยู่นอกเขตสุขภาพที่ 1
 */
router.post("/emergency", region1ExportController.getEmergency);

/**
 * @swagger
 * /api/region1_export/health:
 *   post:
 *     summary: รายงานการดูแลเด็กเล็ก หญิงตั้งครรภ์ ผู้สูงอายุ และผู้ใช้ห้องปลอดฝุ่น
 *     tags: [ส่งออกข้อมูลเขตสุขภาพที่ 1]
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               start_date:
 *                 type: string
 *               end_date:
 *                 type: string
 *               page:
 *                 type: integer
 *               limit:
 *                 type: integer
 *               provinces:
 *                 oneOf:
 *                   - type: string
 *                   - type: array
 *                     items:
 *                       type: string
 *                 description: รหัสจังหวัดเดียวหรือหลายจังหวัด รองรับ provinces และ PROVINCES หากไม่ส่งจะรวม 8 จังหวัดเขตสุขภาพที่ 1
 *                 example: ["54"]
 *     responses:
 *       200:
 *         description: สำเร็จ พร้อมข้อมูลและการแบ่งหน้า
 *       400:
 *         description: รหัสจังหวัดไม่ถูกต้องหรืออยู่นอกเขตสุขภาพที่ 1
 */
router.post("/health", region1ExportController.getHealth);

module.exports = router;

