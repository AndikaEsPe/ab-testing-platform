const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';
const API_ENDPOINT = `${API_BASE_URL}/api`;

const config = {
  apiUrl: API_ENDPOINT,
  backendUrl: API_BASE_URL,
  sdkUrl: `${API_BASE_URL}/sdk/ab-test.js`,
};

export default config;