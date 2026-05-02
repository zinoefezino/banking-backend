// controllers/customerController.js
const { makeRequest } = require("../config/nibss");

const customers = new Map();

const insertBvn = async (req, res) => {
  try {
    const { bvn, firstName, lastName, dob, phone } = req.body;
    const response = await makeRequest("post", "/api/insertBvn", {
      bvn,
      firstName,
      lastName,
      dob,
      phone,
    });
    res.json({
      success: true,
      message: "BVN inserted successfully",
      data: response.data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.response?.data?.message || "Insert BVN failed",
    });
  }
};

const validateBvn = async (req, res) => {
  try {
    const { bvn } = req.body;
    const response = await makeRequest("post", "/api/validateBvn", { bvn });
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.response?.data?.message || "Validation failed",
    });
  }
};

const onboardCustomer = async (req, res) => {
  try {
    const { kycType, kycID, dob, firstName, lastName } = req.body;

    if (!kycType || !kycID || !dob) {
      return res.status(400).json({
        success: false,
        message: "kycType, kycID and dob are required",
      });
    }

    console.log(`Attempting to validate ${kycType}: ${kycID}`);

    // Validate BVN or NIN
    const validateEndpoint =
      kycType.toLowerCase() === "bvn" ? "/api/validateBvn" : "/api/validateNin";
    const payload =
      kycType.toLowerCase() === "bvn" ? { bvn: kycID } : { nin: kycID };

    const validateRes = await makeRequest("post", validateEndpoint, payload);

    console.log("Validation Response:", validateRes.data);

    // FIXED: Check the correct structure
    const isValid =
      validateRes.data.success === true || validateRes.data.valid === true;

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: `${kycType.toUpperCase()} validation failed`,
      });
    }

    console.log(`✅ ${kycType.toUpperCase()} validated successfully`);

    // Create Account
    const accountRes = await makeRequest("post", "/api/account/create", {
      kycType: kycType.toLowerCase(),
      kycID,
      dob,
    });

    const accountData = accountRes.data;

    customers.set(accountData.accountNumber, {
      firstName: firstName || "Customer",
      lastName: lastName || "",
      kycType,
      kycID,
    });

    res.status(201).json({
      success: true,
      message: "Customer onboarded and account created successfully",
      data: accountData,
    });
  } catch (error) {
    console.error("Onboard Error:", error.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: error.response?.data?.message || "Onboarding failed",
    });
  }
};

// Other functions (keep them as they are)
const nameEnquiry = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const response = await makeRequest(
      "get",
      `/api/account/name-enquiry/${accountNumber}`,
    );
    res.json({ success: true, data: response.data });
  } catch (error) {
    res.status(400).json({ success: false, message: "Name enquiry failed" });
  }
};

const makeTransfer = async (req, res) => {
  try {
    const { from, to, amount } = req.body;
    if (!from || !to || !amount)
      return res
        .status(400)
        .json({ success: false, message: "Missing fields" });

    await makeRequest("get", `/api/account/name-enquiry/${to}`);

    const transferRes = await makeRequest("post", "/api/transfer", {
      from,
      to,
      amount: amount.toString(),
    });
    res.json({
      success: true,
      message: "Transfer successful",
      data: transferRes.data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.response?.data?.message || "Transfer failed",
    });
  }
};

const getBalance = async (req, res) => {
  try {
    const { accountNumber } = req.params;
    const response = await makeRequest(
      "get",
      `/api/account/balance/${accountNumber}`,
    );
    res.json({ success: true, data: response.data });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: "Failed to fetch balance" });
  }
};

const getTransactionStatus = async (req, res) => {
  try {
    const { transactionId } = req.params;
    const response = await makeRequest(
      "get",
      `/api/transaction/${transactionId}`,
    );
    res.json({ success: true, data: response.data });
  } catch (error) {
    res
      .status(400)
      .json({ success: false, message: "Failed to get transaction status" });
  }
};

module.exports = {
  insertBvn,
  validateBvn,
  onboardCustomer,
  nameEnquiry,
  makeTransfer,
  getBalance,
  getTransactionStatus,
};
