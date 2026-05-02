// routes/customerRoutes.js
const express = require("express");
const router = express.Router();
const {
  onboardCustomer,
  nameEnquiry,
  makeTransfer,
  getBalance,
  getTransactionStatus,
  insertBvn,
  validateBvn,
} = require("../controllers/customerControllers");

router.post("/onboard", onboardCustomer);
router.get("/name-enquiry/:accountNumber", nameEnquiry);
router.post("/transfer", makeTransfer);
router.get("/balance/:accountNumber", getBalance);
router.get("/transaction/:transactionId", getTransactionStatus);
router.post("/insert-bvn", insertBvn);
router.post("/validate-bvn", validateBvn);

module.exports = router;
