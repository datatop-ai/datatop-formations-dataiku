exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const API_URL = 'https://api-2152255e-d9d6b12d-dku.eu-west-3.app.dataiku.io/public/api/v1/id_api_service_score_credit/id_endopoint_service_score_credit/predict';
  const API_KEY = 'z1G0aAXScqRMkGhhN59LbzFMZWd6MR0T';

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + API_KEY,
        'Content-Type': 'application/json'
      },
      body: event.body
    });

    const data = await res.json();

    return {
      statusCode: res.status,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    };
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: err.message })
    };
  }
};
