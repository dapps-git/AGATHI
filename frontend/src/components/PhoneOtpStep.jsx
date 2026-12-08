import React, { useState, useEffect } from 'react';
import { Smartphone, ShieldCheck, ArrowRight, RotateCcw, Lock } from 'lucide-react';
import API from '../utils/api';
import { UpiAppBadges } from './PaymentIcons';

const PhoneOtpStep = ({ initialPhone = '', onVerified }) => {
  const [phone, setPhone] = useState(initialPhone.replace(/\D/g, '').slice(-10));
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setTimeout(() => setResendSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendSeconds]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSending(true);
    setError('');
    setInfo('');
    try {
      await API.post('/otp/send', { phone: cleaned });
      setOtpSent(true);
      setResendSeconds(30);
      setInfo(`OTP sent via SMS to +91 ${cleaned}`);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Could not send OTP right now. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\D/g, '');
    const cleanedOtp = otp.replace(/\D/g, '');
    if (!/^\d{4,8}$/.test(cleanedOtp)) {
      setError('Please enter the OTP sent to your mobile.');
      return;
    }

    setVerifying(true);
    setError('');
    try {
      const { data } = await API.post('/otp/verify', {
        phone: cleanedPhone,
        code: cleanedOtp,
      });
      if (data?.verified) {
        onVerified(cleanedPhone);
      } else {
        setError('Invalid OTP. Please check and try again.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired OTP. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div style={{ padding: '4px 0 8px' }}>
      {error && (
        <div
          style={{
            background: '#fef2f2',
            border: '1px solid #fecaca',
            color: '#b91c1c',
            borderRadius: '8px',
            padding: '10px 12px',
            fontSize: '0.82rem',
            fontWeight: 500,
            marginBottom: '14px',
          }}
        >
          {error}
        </div>
      )}

      {info && (
        <div
          style={{
            background: '#f3f7ee',
            border: '1px solid #d5e2c8',
            color: '#5b6e31',
            borderRadius: '8px',
            padding: '10px 12px',
            fontSize: '0.82rem',
            fontWeight: 600,
            marginBottom: '14px',
          }}
        >
          {info}
        </div>
      )}

      {!otpSent ? (
        <form onSubmit={handleSendOtp}>
          <label
            htmlFor="otp-phone-input"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#1e293b',
              marginBottom: '8px',
            }}
          >
            <Smartphone size={16} style={{ color: '#5b6e31' }} />
            <span>Mobile Number</span>
          </label>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              border: '1.5px solid #cbd5e1',
              borderRadius: '10px',
              overflow: 'hidden',
              background: '#ffffff',
              marginBottom: '14px',
            }}
          >
            <span
              style={{
                padding: '11px 12px',
                background: '#f8fafc',
                borderRight: '1px solid #e2e8f0',
                fontWeight: 700,
                fontSize: '0.9rem',
                color: '#334155',
              }}
            >
              +91
            </span>
            <input
              id="otp-phone-input"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                setError('');
              }}
              placeholder="Enter 10-digit mobile number"
              autoFocus
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                padding: '11px 12px',
                fontSize: '0.96rem',
                fontWeight: 500,
                color: '#0f172a',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '12px',
            }}
          >
            <UpiAppBadges />
            <span style={{ fontSize: '0.76rem', color: '#475569', fontWeight: 500 }}>
              UPI &amp; Secure Checkout
            </span>
          </div>

          <button
            type="submit"
            disabled={sending || phone.length !== 10}
            className="btn btn-primary"
            style={{
              width: '100%',
              height: '44px',
              borderRadius: '10px',
              background: '#5b6e31',
              border: '1px solid #5b6e31',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.92rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              opacity: sending || phone.length !== 10 ? 0.65 : 1,
              cursor: sending || phone.length !== 10 ? 'not-allowed' : 'pointer',
            }}
          >
            <span>{sending ? 'Sending OTP...' : 'Send OTP'}</span>
            {!sending && <ArrowRight size={16} />}
          </button>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '5px',
              fontSize: '0.72rem',
              color: '#64748b',
              textAlign: 'center',
              margin: '10px 0 0',
              lineHeight: 1.4,
            }}
          >
            <Lock size={12} style={{ flexShrink: 0, color: '#5b6e31' }} />
            <span>This is to verify that you are human to ensure your safety and security.</span>
          </p>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
            }}
          >
            <label
              htmlFor="otp-code-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#1e293b',
              }}
            >
              <ShieldCheck size={16} style={{ color: '#5b6e31' }} />
              <span>Enter SMS OTP</span>
            </label>
            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp('');
                setError('');
                setInfo('');
              }}
              style={{
                background: 'none',
                border: 'none',
                color: '#5b6e31',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
              }}
            >
              Change Number
            </button>
          </div>

          <input
            id="otp-code-input"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={8}
            value={otp}
            onChange={(e) => {
              setOtp(e.target.value.replace(/\D/g, '').slice(0, 8));
              setError('');
            }}
            placeholder="Enter OTP"
            autoFocus
            style={{
              width: '100%',
              border: '1.5px solid #cbd5e1',
              borderRadius: '10px',
              padding: '11px 14px',
              fontSize: '1.05rem',
              fontWeight: 700,
              letterSpacing: '4px',
              textAlign: 'center',
              color: '#0f172a',
              marginBottom: '14px',
              outline: 'none',
            }}
          />

          <button
            type="submit"
            disabled={verifying || otp.length < 4}
            className="btn btn-primary"
            style={{
              width: '100%',
              height: '44px',
              borderRadius: '10px',
              background: '#5b6e31',
              border: '1px solid #5b6e31',
              color: '#ffffff',
              fontWeight: 600,
              fontSize: '0.92rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              opacity: verifying || otp.length < 4 ? 0.65 : 1,
              cursor: verifying || otp.length < 4 ? 'not-allowed' : 'pointer',
            }}
          >
            <span>{verifying ? 'Verifying...' : 'Verify & Continue'}</span>
            {!verifying && <ArrowRight size={16} />}
          </button>

          <div style={{ textAlign: 'center', marginTop: '12px' }}>
            {resendSeconds > 0 ? (
              <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                Resend OTP in {resendSeconds}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleSendOtp}
                disabled={sending}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#5b6e31',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                <RotateCcw size={13} />
                <span>Resend OTP</span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};

export default PhoneOtpStep;

