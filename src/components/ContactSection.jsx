import React, { useState } from 'react';
import { Mail, Phone, MapPin, MessageCircle, Send, CheckCircle2 } from 'lucide-react';

export default function ContactSection({ playTone, playWhoosh }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    projectType: 'Starter Edit (₹350 - ₹500)',
    speed: 'Express 24 Hours',
    details: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    playWhoosh();
    setSubmitted(true);

    const message = `Hi Sajil! I would like to book a video edit with Poseiden Edits:%0A%0A• Name: ${formData.name}%0A• Contact: ${formData.phone}%0A• Selected Tier: ${formData.projectType}%0A• Turnaround: ${formData.speed}%0A• Project Details: ${formData.details || 'To be discussed'}`;

    window.open(`https://wa.me/919025969792?text=${message}`, '_blank');
  };

  return (
    <section id="contact" className="section-py contact-section">
      <div className="container">
        <div className="contact-grid">
          {/* Left Column: Direct Info */}
          <div className="contact-info-col">
            <div className="eyebrow-tag">
              <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />
              <span>LET'S COLLABORATE</span>
            </div>

            <h2 className="contact-title">
              Ready to Upgrade Your <span className="gradient-text">Video Content?</span>
            </h2>

            <p className="contact-desc">
              Have raw footage ready to transform? Send a message on WhatsApp or fill out the project brief below to get your edit started with <strong>Sajil</strong> today.
            </p>

            <div className="contact-cards-list">
              <a
                href="https://wa.me/919025969792"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-method-card"
                onClick={() => playTone(680, 'sine', 0.06)}
              >
                <div className="method-icon bg-emerald-500/20 text-emerald-400">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="method-text">
                  <span className="method-label">Direct WhatsApp / Phone</span>
                  <span className="method-val">+91 9025969792</span>
                </div>
              </a>

              <a
                href="mailto:sajilsharon78@gmail.com"
                className="contact-method-card"
                onClick={() => playTone(600, 'sine', 0.05)}
              >
                <div className="method-icon bg-cyan-500/20 text-cyan-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="method-text">
                  <span className="method-label">Direct Email</span>
                  <span className="method-val">sajilsharon78@gmail.com</span>
                </div>
              </a>

              <div className="contact-method-card">
                <div className="method-icon bg-purple-500/20 text-purple-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="method-text">
                  <span className="method-label">Studio Location</span>
                  <span className="method-val">Ketti, Ooty, Tamil Nadu, India</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Project Inquiry Form */}
          <div className="contact-form-col">
            <div className="booking-form-card">
              <div className="form-header">
                <h3 className="form-title">Send a Project Inquiry</h3>
                <p className="form-subtitle">Direct dispatch to WhatsApp with your details prefilled</p>
              </div>

              {submitted ? (
                <div className="form-success-message">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <h4 className="text-white font-bold text-lg mb-1">Inquiry Dispatched!</h4>
                  <p className="text-sm text-slate-300">
                    Your WhatsApp window has opened with your project message. Sajil will reply promptly!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="project-inquiry-form">
                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Your Name</label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="e.g. Arjun"
                        className="form-input"
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">WhatsApp Number / Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="e.g. 9876543210"
                        className="form-input"
                      />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label className="form-label">Package / Project Type</label>
                      <select
                        name="projectType"
                        value={formData.projectType}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="Starter Edit (₹350 - ₹500)">Starter Edit (₹350 - ₹500)</option>
                        <option value="Viral Reel Polish (₹750 - ₹950)">Viral Reel Polish (₹750 - ₹950)</option>
                        <option value="Brand Promo / Commercial (₹1,250 - ₹1,500)">Brand Promo / Commercial (₹1,250 - ₹1,500)</option>
                        <option value="Event / 4K Live Master (₹1,800 - ₹2,000)">Event / 4K Live Master (₹1,800 - ₹2,000)</option>
                        <option value="Monthly Retainer Project">Monthly Retainer Project</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Desired Turnaround</label>
                      <select
                        name="speed"
                        value={formData.speed}
                        onChange={handleChange}
                        className="form-select"
                      >
                        <option value="Express 24 Hours">Express 24 Hours</option>
                        <option value="Standard 48 Hours">Standard 48 Hours</option>
                        <option value="Rush 12 Hours (+₹250)">Rush 12 Hours (+₹250)</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Project Details &amp; Footage Link (Optional)</label>
                    <textarea
                      name="details"
                      rows="3"
                      value={formData.details}
                      onChange={handleChange}
                      placeholder="Share your video concept, Google Drive raw footage link, or special instructions..."
                      className="form-textarea"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-emerald-drive btn-full shadow-glow"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Project Inquiry on WhatsApp</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
