import express from 'express';

const router = express.Router();

const normalizeIndianPhone = (rawPhone = '') => {
  const cleaned = String(rawPhone).trim().replace(/[\s()-]/g, '');
  if (/^\+[1-9]\d{7,14}$/.test(cleaned)) {
    return cleaned;
  }
  const digits = cleaned.replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (/^91[6-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  return null;
};

const getTwilioConfig = () => {
  const accountSid = (process.env.TWILIO_ACCOUNT_SID || '').trim();
  const authToken = (process.env.TWILIO_AUTH_TOKEN || '').trim();
  const serviceSid = (process.env.TWILIO_VERIFY_SERVICE_SID || '').trim();

  if (!accountSid || !authToken || !serviceSid) {
    return null;
  }
  return { accountSid, authToken, serviceSid };
};

const callTwilioVerify = async (config, endpoint, params) => {
  const url = `https://verify.twilio.com/v2/Services/${config.serviceSid}/${endpoint}`;
  const authHeader = Buffer.from(`${config.accountSid}:${config.authToken}`).toString('base64');

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(params).toString(),
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
};

// POST /api/otp/send
router.post('/send', async (req, res) => {
  try {
    const config = getTwilioConfig();
    if (!config) {
      return res.status(503).json({
        success: false,
        message: 'Twilio Verify is not configured on the server yet.',
      });
    }

    const phone = normalizeIndianPhone(req.body?.phone);
    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid 10-digit Indian mobile number.',
      });
    }

    const { ok, status, data } = await callTwilioVerify(config, 'Verifications', {
      To: phone,
      Channel: 'sms',
    });

    if (!ok) {
      return res.status(status >= 400 ? status : 502).json({
        success: false,
        message: data?.message || 'Failed to send OTP via Twilio.',
      });
    }

    return res.json({
      success: true,
      status: data.status,
      phone,
      message: 'OTP sent to your mobile number.',
    });
  } catch (err) {
    console.error('Twilio OTP send error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while sending OTP.',
    });
  }
});

// POST /api/otp/verify
router.post('/verify', async (req, res) => {
  try {
    const config = getTwilioConfig();
    if (!config) {
      return res.status(503).json({
        success: false,
        message: 'Twilio Verify is not configured on the server yet.',
      });
    }

    const phone = normalizeIndianPhone(req.body?.phone);
    const code = String(req.body?.code || '').trim().replace(/\D/g, '');

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Invalid mobile number.',
      });
    }
    if (!/^\d{4,8}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter the OTP code sent to your mobile.',
      });
    }

    const { ok, status, data } = await callTwilioVerify(config, 'VerificationCheck', {
      To: phone,
      Code: code,
    });

    if (!ok) {
      return res.status(status >= 400 ? status : 400).json({
        success: false,
        message: data?.message || 'Invalid or expired OTP.',
      });
    }

    if (data.status !== 'approved') {
      return res.status(400).json({
        success: false,
        verified: false,
        message: 'Incorrect OTP. Please try again.',
      });
    }

    return res.json({
      success: true,
      verified: true,
      phone,
      message: 'Mobile number verified successfully.',
    });
  } catch (err) {
    console.error('Twilio OTP verify error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error while verifying OTP.',
    });
  }
});

export default router;

