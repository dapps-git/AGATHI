import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  TrendingUp,
  Leaf,
  Sun,
  Moon,
  ArrowRight,
  Volume2,
  Play,
  Pause,
  X,
} from 'lucide-react';
import API from '../utils/api';
import CUSTOMER_VOICE_REVIEWS from '../utils/defaultVoiceReviews';

const AgadiChoornamShowcase = () => {
  const navigate = useNavigate();
  const homeVoiceAudioRef = useRef(null);
  const [playingHomeVoiceId, setPlayingHomeVoiceId] = useState(null);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [customerVoices, setCustomerVoices] = useState(CUSTOMER_VOICE_REVIEWS);

  useEffect(() => {
    const fetchAudioReviews = async () => {
      try {
        const { data } = await API.get('/audio-reviews');
        if (data && Array.isArray(data) && data.length > 0) {
          const seen = new Set();
          const unique = [];
          for (const v of [...data, ...CUSTOMER_VOICE_REVIEWS]) {
            const key = v.audioUrl || v.src || v._id;
            if (key && !seen.has(key)) {
              seen.add(key);
              unique.push(v);
            }
          }
          setCustomerVoices(unique);
        }
      } catch (error) {
        console.error('Failed to load audio reviews from API:', error);
      }
    };
    fetchAudioReviews();
  }, []);

  return (
    <>
      <section id="about" className="compact-showcase-section">
        <div id="benefits" className="container compact-showcase-container">
          {/* 1. Why Choose Agadi Choornam? */}
          <div className="showcase-block">
            <h2 className="showcase-title">Why Choose Agadi Choornam?</h2>
            <div className="why-choose-grid">
              <div className="why-card">
                <div className="why-icon-wrap">
                  <UtensilsCrossed size={34} className="why-icon" />
                </div>
                <h3 className="why-card-title">Improves Appetite</h3>
                <p className="why-card-desc">Helps you eat better and get essential nutrients.</p>
              </div>

              <div className="why-card">
                <div className="why-icon-wrap">
                  <svg
                    viewBox="0 0 24 24"
                    width="34"
                    height="34"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="why-icon"
                  >
                    <path d="M12 3a4.5 4.5 0 0 0-4.5 4.5c0 1.8.8 3.2.8 5 0 2.5-2 3.5-2 5.5A4 4 0 0 0 10.3 22h3.4A4 4 0 0 0 17.7 18c0-2-2-3-2-5.5 0-1.8.8-3.2.8-5A4.5 4.5 0 0 0 12 3Z" />
                    <path d="M9 13.5c1 1.2 2 1.2 3 0" />
                  </svg>
                </div>
                <h3 className="why-card-title">Supports Digestion</h3>
                <p className="why-card-desc">Helps in better nutrient absorption.</p>
              </div>

              <div className="why-card">
                <div className="why-icon-wrap">
                  <TrendingUp size={34} className="why-icon" />
                </div>
                <h3 className="why-card-title">Supports Healthy Weight Gain</h3>
                <p className="why-card-desc">Nourishes the body naturally.</p>
              </div>

              <div className="why-card">
                <div className="why-icon-wrap">
                  <Leaf size={34} className="why-icon" />
                </div>
                <h3 className="why-card-title">Ayurvedic Ingredients</h3>
                <p className="why-card-desc">Made with traditional herbs.</p>
              </div>
            </div>
          </div>

          <div className="showcase-divider"></div>

          {/* 2. How to Use */}
          <div className="showcase-block">
            <h2 className="showcase-title">How to Use</h2>
            <div className="how-to-use-layout">
              <div className="how-steps-grid">
                <div className="how-step-card">
                  <div className="how-icon-box">
                    <span className="how-step-emoji">🥄</span>
                  </div>
                  <span className="how-step-label">1 Spoon</span>
                </div>

                <div className="how-step-card">
                  <div className="how-icon-box">
                    <span className="how-step-emoji">🥛</span>
                  </div>
                  <span className="how-step-label">
                    With Lukewarm
                    <br />
                    Milk / Water
                  </span>
                </div>

                <div className="how-step-card">
                  <div className="how-icon-box">
                    <Sun size={34} className="how-sun-icon" />
                  </div>
                  <span className="how-step-label">
                    Morning
                    <br />
                    After Food
                  </span>
                </div>

                <div className="how-step-card">
                  <div className="how-icon-box">
                    <Moon size={34} className="how-moon-icon" />
                  </div>
                  <span className="how-step-label">
                    Night
                    <br />
                    After Food
                  </span>
                </div>
              </div>

              <div className="how-additional-card">
                <h4 className="how-additional-title">Additional Instructions</h4>
                <ul className="how-additional-list">
                  <li>Milk can be normal or milk powder.</li>
                  <li>Can also be taken with lukewarm water.</li>
                  <li>Prefer after food.</li>
                </ul>
                <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                  className="how-read-more-btn"
                >
                  <span>Order Now</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="showcase-divider"></div>

          {/* 3. Traditional Ayurvedic Ingredients */}
          <div className="showcase-block">
            <div className="ingredients-layout">
              <div className="ingredients-text-side">
                <h3 className="ingredients-heading">Traditional Ayurvedic Ingredients</h3>
                <div className="ingredients-list-wrap">
                  <p className="ingredients-line">
                    Karinkali &bull; Koduveli Root &bull; Triphala &bull; Iratti Madhuram
                  </p>
                  <p className="ingredients-line">
                    Cherukura &bull; Venga &bull; Amukuram &bull; Shatavari &bull; Neikumbalam
                  </p>
                </div>
              </div>
              <div className="ingredients-image-side">
                <img
                  src="/images/herbs-ingredients.jpg"
                  alt="Traditional Ayurvedic Ingredients"
                  className="ingredients-banner-img"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/images/product-pouch.webp';
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Benefits Trust Highlight Banner */}
        <div className="benefits-trust-banner">
          <div className="trust-banner-item">
            <span className="trust-banner-number">10,000+</span>
            <span className="trust-banner-text">Trusted Users</span>
          </div>
          <div className="trust-banner-divider"></div>
          <div className="trust-banner-item">
            <span className="trust-banner-number">Proven Results</span>
            <span className="trust-banner-text">With Pure Herbs</span>
          </div>
          <div className="trust-banner-divider"></div>
          <div className="trust-banner-item">
            <span className="trust-banner-number">100% Safe</span>
            <span className="trust-banner-text">Natural Formula</span>
          </div>
        </div>

        {/* Customer Voice Reviews & Doctor's Explanation Section */}
        <div className="container voice-and-doctor-container">
          <div className="voice-section-header">
            <div className="voice-section-title-wrap">
              <Volume2 size={18} className="voice-speaker-icon" />
              <h3 className="voice-section-title">Customer Voice Reviews</h3>
            </div>
            <button onClick={() => navigate('/enquiry')} className="listen-more-btn">
              <span>More Audios</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="voice-compact-grid">
            {customerVoices.slice(0, 3).map((voice) => {
              const voiceId = voice._id || voice.id;
              const audioSrc = voice.audioUrl || voice.src;
              const isPlayingThis = playingHomeVoiceId === voiceId;
              return (
                <div key={voiceId} className={`voice-compact-card ${isPlayingThis ? 'playing-card' : ''}`}>
                  <button
                    onClick={() => {
                      if (isPlayingThis) {
                        if (homeVoiceAudioRef.current) homeVoiceAudioRef.current.pause();
                        setPlayingHomeVoiceId(null);
                        return;
                      }
                      if (homeVoiceAudioRef.current) {
                        homeVoiceAudioRef.current.pause();
                      }
                      const newAudio = new Audio(audioSrc);
                      homeVoiceAudioRef.current = newAudio;
                      newAudio.onended = () => setPlayingHomeVoiceId(null);
                      newAudio.onerror = () => setPlayingHomeVoiceId(null);
                      newAudio
                        .play()
                        .then(() => setPlayingHomeVoiceId(voiceId))
                        .catch(() => setPlayingHomeVoiceId(null));
                    }}
                    className={`voice-compact-play-btn ${isPlayingThis ? 'playing' : ''}`}
                    title={isPlayingThis ? 'Pause Voice' : 'Play Voice'}
                    aria-label={isPlayingThis ? 'Pause Voice' : 'Play Voice'}
                  >
                    {isPlayingThis ? <Pause size={14} /> : <Play size={14} style={{ marginLeft: '2px' }} />}
                  </button>

                  <div className="voice-compact-details">
                    <div className="voice-waveform-row">
                      <div className={`voice-waveform-bars ${isPlayingThis ? 'animating' : ''}`}>
                        <span></span><span></span><span></span><span></span><span></span>
                        <span></span><span></span><span></span><span></span><span></span>
                        <span></span><span></span><span></span><span></span>
                      </div>
                      <span className="voice-time-text">{voice.duration || '0:28'}</span>
                    </div>
                    <p className="voice-compact-quote">"{voice.quote}"</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Doctor's Explanation Horizontal Card */}
          <div className="doctor-compact-card">
            <div className="doctor-thumb-wrap" onClick={() => setShowVideoModal(true)}>
              <img src="/doctor.webp" alt="Doctor Explanation" className="doctor-thumb-img" />
              <div className="doctor-play-circle">
                <Play size={16} style={{ fill: '#ffffff', marginLeft: '2px' }} />
              </div>
            </div>
            <div className="doctor-compact-content">
              <h3 className="doctor-compact-title">Doctor's Explanation</h3>
              <p className="doctor-compact-desc">
                Watch certified Ayurvedic doctor explain about Agadi Choornam, ingredients and benefits.
              </p>
              <button onClick={() => setShowVideoModal(true)} className="doctor-watch-btn">
                <span>Watch Video</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {showVideoModal && (
        <div className="lightbox-overlay" onClick={() => setShowVideoModal(false)}>
          <div className="video-modal-container" onClick={(e) => e.stopPropagation()}>
            <button
              className="lightbox-close"
              onClick={() => setShowVideoModal(false)}
              aria-label="Close video player"
            >
              <X size={32} />
            </button>
            <video
              src="/images/WhatsApp Video 2026-07-29 at 3.56.51 PM.mp4"
              autoPlay
              controls
              playsInline
              className="modal-video-element"
            />
          </div>
        </div>
      )}
    </>
  );
};

export default AgadiChoornamShowcase;

