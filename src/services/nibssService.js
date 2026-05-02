// services/nibssService.js
require("dotenv").config();

const axios = require("axios");

let currentToken = null;
let tokenExpiry = null;

console.log("Base URL from env:", process.env.NIBSS_BASE_URL);

const loginToNibss = async () => {
  try {
    console.log("🔑 Logging into NIBSS...");

    const loginUrl = `${process.env.NIBSS_BASE_URL}/api/auth/token`;

    console.log("Trying URL:", loginUrl);

    const response = await axios.post(loginUrl, {
      apiKey: process.env.NIBSS_API_KEY,
      apiSecret: process.env.NIBSS_API_SECRET,
    });

    currentToken = response.data.token;
    tokenExpiry = Date.now() + 55 * 60 * 1000;

    console.log("✅ NIBSS Login Successful!");
    return currentToken;
  } catch (error) {
    console.error("❌ NIBSS Login Failed:");
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    } else {
      console.error(error.message);
    }
    throw error;
  }
};

const getValidToken = async () => {
  if (!currentToken || Date.now() >= tokenExpiry) {
    await loginToNibss();
  }
  return currentToken;
};

const makeRequest = async (method, url, data = null) => {
  const token = await getValidToken();
  const fullUrl = `${process.env.NIBSS_BASE_URL}${url}`;

  const config = {
    headers: { Authorization: `Bearer ${token}` },
  };

  if (method === "get") {
    return axios.get(fullUrl, config);
  } else if (method === "post") {
    return axios.post(fullUrl, data, config);
  }
};

module.exports = {
  loginToNibss,
  getValidToken,
  makeRequest,
};
