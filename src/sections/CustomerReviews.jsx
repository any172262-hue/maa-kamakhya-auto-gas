import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  CheckCircle2,
  MessageSquare,
  X,
  ExternalLink,
  Send,
  AlertCircle,
  ShieldCheck,
  Clock
} from 'lucide-react';
import {
  getApprovedReviews,
  calculateRatingSummary,
  submitReview,
  DEFAULT_APPROVED_REVIEWS
} from '../services/reviewService';
import { siteConfig } from '../data/siteConfig';
import { useLanguage } from '../context/LanguageContext';
import { useFocusTrap } from '../hooks/useFocusTrap';
import SectionHeading from '../components/SectionHeading';
import RevealAnimation from '../components/RevealAnimation';

export default function CustomerReviews() {
  const { t } = useLanguage();
  const [reviews, setReviews] = useState(DEFAULT_APPROVED_REVIEWS);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Review form states
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [service, setService] = useState('Sequential CNG Kit Installation');
  const [customService, setCustomService] = useState('');
  const [comment, setComment] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const modalRef = useRef(null);
  const triggerRef = useRef(null);
  const submitLockRef = useRef(false);

  // Load any verified reviews cleanly (never displays pending reviews as approved)
  useEffect(() => {
    setReviews(getApprovedReviews());
  }, []);

  // Lock body scroll while review modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setName('');
    setRating(5);
    setHoverRating(0);
    setService('Sequential CNG Kit Installation');
    setCustomService('');
    setComment('');
    setHoneypot('');
    setFormErrors({});
  };

  useFocusTrap(isModalOpen, modalRef, {
    onClose: handleCloseModal,
    restoreFocus: true
  });

  // Calculate rating summary strictly from actual approved reviews
  const summary = calculateRatingSummary(reviews);

  const handleOpenModal = () => {
    setFormErrors({});
    setSubmitSuccess(false);
    setSubmitMessage('');
    setIsModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isSubmitting || submitLockRef.current) return;

    const isCustomService = service === '__custom__';
    const resolvedService = isCustomService ? customService.trim() : service;

    if (isCustomService && !resolvedService) {
      setFormErrors({
        customService: t('reviews.customServiceError', {}, 'Please enter the service you received.')
      });
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const result = submitReview({
        name,
        rating,
        comment,
        service: resolvedService,
        honeypot
      });

      if (!result.success) {
        if (result.errors) {
          setFormErrors(result.errors);
        }
        return;
      }

      setSubmitSuccess(true);
      setSubmitMessage(result.message);
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const servicesOptions = [
    'Sequential CNG Kit Installation',
    'CNG Cylinder Hydro-Testing',
    'CNG Retrofitment & Conversion',
    'LPG Kit Service & Tuning',
    'Auto Gas Diagnostic & Maintenance',
    'General CNG Servicing'
  ];

  return (
    <section id="reviews" className="section reviews-section" aria-labelledby="reviews-heading">
      <div className="container">
        <RevealAnimation>
          <SectionHeading
            id="reviews-heading"
            tagline={t('reviews.tagline', {}, 'CUSTOMER FEEDBACK')}
            title={t('reviews.title', {}, 'Customer')}
            highlight={t('reviews.titleHighlight', {}, 'Reviews.')}
            description={t('reviews.description', {}, 'Honest feedback from car owners who visited our NH 37 Garchuk workshop.')}
          />
        </RevealAnimation>

        {/* Dynamic Reviews Container */}
        {summary.totalReviews === 0 ? (
          /* Honest Empty State: Never hardcodes 5.0 or fake reviews */
          <RevealAnimation delay={1}>
            <div className="reviews-empty-card">
              <div className="empty-stars-row" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={28} className="star-empty" />
                ))}
              </div>

              <h3 className="empty-title">
                {t('reviews.emptyTitle', {}, 'Be the first to share your experience with Maa Kamakhya Auto Gas.')}
              </h3>

              <p className="empty-desc">
                {t(
                  'reviews.emptyDesc',
                  {},
                  'We do not publish fake ratings or invented reviews. Because this static site does not use a shared database, reviews entered here stay saved in your browser only; to post a public review that reaches our team, please leave one on Google Maps.'
                )}
              </p>

              <div className="empty-actions">
                <a
                  href={siteConfig.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary btn-md review-google-btn"
                  aria-label="Review Maa Kamakhya Auto Gas on Google Maps"
                >
                  <span>{t('reviews.googleReview', {}, 'Review on Google Maps')}</span>
                  <ExternalLink size={15} className="ml-2" />
                </a>

                <button
                  type="button"
                  ref={triggerRef}
                  onClick={handleOpenModal}
                  className="btn btn-outline btn-md review-write-btn"
                  aria-label="Save a local review draft in this browser"
                >
                  <MessageSquare size={17} className="mr-2" />
                  <span>{t('reviews.writeReview', {}, 'Write a Review')}</span>
                </button>
              </div>
            </div>
          </RevealAnimation>
        ) : (
          /* Active Ratings Summary & Review Cards */
          <div className="reviews-content-wrapper">
            <RevealAnimation delay={1}>
              <div className="reviews-summary-card">
                <div className="rating-score-block">
                  <span className="big-rating-number">{summary.averageRating}</span>
                  <div className="stars-cluster" aria-label={`Average rating: ${summary.averageRating} out of 5 stars`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={20}
                        className={star <= Math.round(summary.averageRating) ? 'star-filled' : 'star-empty'}
                      />
                    ))}
                  </div>
                  <span className="review-count-note">
                    {t('reviews.basedOn', { count: summary.totalReviews }, `Based on ${summary.totalReviews} customer review(s)`)}
                  </span>
                </div>

                <div className="rating-bars-block">
                  {[5, 4, 3, 2, 1].map((stars) => (
                    <div key={stars} className="rating-bar-row">
                      <span className="bar-label">{stars}★</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${summary.starPercentages[stars]}%` }}
                          aria-valuenow={summary.starPercentages[stars]}
                          aria-valuemin="0"
                          aria-valuemax="100"
                          role="progressbar"
                          aria-label={`${stars} star ratings: ${summary.starPercentages[stars]} percent`}
                        />
                      </div>
                      <span className="bar-count">{summary.starCounts[stars]}</span>
                    </div>
                  ))}
                </div>

                <div className="rating-actions-block">
                  <a
                    href={siteConfig.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-md w-full review-google-btn"
                  >
                    <span>{t('reviews.googleReview', {}, 'Review on Google Maps')}</span>
                    <ExternalLink size={15} className="ml-2" />
                  </a>

                  <button
                    type="button"
                    ref={triggerRef}
                    onClick={handleOpenModal}
                    className="btn btn-outline btn-md w-full review-write-btn"
                  >
                    <MessageSquare size={17} className="mr-2" />
                    <span>{t('reviews.writeReview', {}, 'Write a Review')}</span>
                  </button>

                  <p className="text-xs text-muted" style={{ marginTop: '0.5rem', lineHeight: 1.45 }}>
                    {t(
                      'reviews.moderationNote',
                      {},
                      'This static site does not transmit reviews to a server. To leave feedback directly for our team, please review us on Google Maps.'
                    )}
                  </p>
                </div>
              </div>
            </RevealAnimation>

            <div className="reviews-cards-grid">
              {reviews.map((rev, idx) => (
                <RevealAnimation key={rev.id || idx} delay={idx + 1}>
                  <article className="review-item-card">
                    <div className="review-card-header">
                      <div>
                        <div className="reviewer-name-row">
                          <h3 className="reviewer-name">{rev.name}</h3>
                          {rev.isVerified && (
                            <span className="verified-badge" title="Customer Review">
                              <CheckCircle2 size={13} className="text-green mr-1" />
                              <span>{t('reviews.verifiedCustomer', {}, 'Customer Review')}</span>
                            </span>
                          )}
                        </div>
                        {rev.service && <span className="review-service-tag">{rev.service}</span>}
                      </div>

                      <div className="review-stars-row" aria-label={`${rev.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={16}
                            className={star <= rev.rating ? 'star-filled' : 'star-empty'}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="review-comment-text">{rev.comment}</p>

                    <div className="review-card-footer">
                      <time className="review-date" dateTime={rev.createdAt}>
                        {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </time>
                      <span className="review-tagline">Maa Kamakhya Auto Gas</span>
                    </div>
                  </article>
                </RevealAnimation>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      {isModalOpen && (
        <div
          className="modal-backdrop review-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="write-review-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleCloseModal();
          }}
        >
          <div className="modal-container review-modal-card" ref={modalRef}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <h3 id="write-review-title" className="modal-title">
                  {t('reviews.modalTitle', {}, 'Share Your Feedback')}
                </h3>
                <p className="modal-subtitle">
                  {t('reviews.modalSubtitle', {}, 'Reviews should be submitted by individuals aged 18 or older.')}
                </p>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseModal}
                aria-label={t('common.close', {}, 'Close')}
              >
                <X size={20} />
              </button>
            </div>

            {submitSuccess ? (
              <div className="modal-body review-success-body" role="status">
                <div className="success-icon-wrap">
                  <CheckCircle2 size={48} className="text-green" />
                </div>
                <h4 className="success-heading">
                  {t('reviews.successTitle', {}, 'Saved Locally in Your Browser')}
                </h4>
                <p className="success-message">{submitMessage}</p>
                <div className="success-note">
                  <Clock size={14} className="mr-1 text-yellow flex-shrink-0" />
                  <span>
                    {t(
                      'reviews.moderationNote',
                      {},
                      'This static site does not transmit reviews to a server. To leave feedback directly for our team, please review us on Google Maps.'
                    )}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
                  <a
                    href={siteConfig.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-md"
                  >
                    <span>{t('reviews.googleReview', {}, 'Review on Google Maps')}</span>
                    <ExternalLink size={15} className="ml-2" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn btn-primary btn-md"
                  >
                    {t('common.close', {}, 'Close')}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="modal-body review-form">
                {(formErrors.rateLimit || formErrors.storage || formErrors.form) && (
                  <div className="alert-box alert-warning" role="alert">
                    <AlertCircle size={16} className="alert-icon" />
                    <span>{formErrors.rateLimit || formErrors.storage || formErrors.form}</span>
                  </div>
                )}

                {/* Rating Picker */}
                <div className="form-group">
                  <label id="star-rating-label" className="form-label font-semibold">
                    {t('reviews.yourRating', {}, 'Your Rating')} <span className="text-red">*</span>
                  </label>
                  <div
                    className="star-rating-picker"
                    role="radiogroup"
                    aria-labelledby="star-rating-label"
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className="star-pick-btn"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        role="radio"
                        aria-checked={rating === star}
                        aria-label={`${star} star${star === 1 ? '' : 's'}`}
                      >
                        <Star
                          size={32}
                          className={
                            star <= (hoverRating || rating)
                              ? 'star-picked'
                              : 'star-unpicked'
                          }
                        />
                      </button>
                    ))}
                    <span className="rating-score-pill">
                      {hoverRating || rating} / 5
                    </span>
                  </div>
                  {formErrors.rating && <p className="form-error" role="alert">{formErrors.rating}</p>}
                </div>

                {/* Customer Full Name */}
                <div className="form-group">
                  <label htmlFor="review-name" className="form-label font-semibold">
                    {t('reviews.nameLabel', {}, 'Your Name')} <span className="text-red">*</span>
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    maxLength={50}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Kalita"
                    className={`form-input ${formErrors.name ? 'input-error' : ''}`}
                    aria-invalid={formErrors.name ? 'true' : 'false'}
                  />
                  {formErrors.name && <p className="form-error" role="alert">{formErrors.name}</p>}
                </div>

                {/* Service Tag */}
                <div className="form-group">
                  <label htmlFor="review-service" className="form-label font-semibold">
                    {t('reviews.serviceLabel', {}, 'Service Received')}
                  </label>
                  <select
                    id="review-service"
                    value={service}
                    onChange={(e) => {
                      const nextValue = e.target.value;
                      setService(nextValue);
                      if (nextValue !== '__custom__' && formErrors.customService) {
                        setFormErrors((prev) => ({ ...prev, customService: undefined }));
                      }
                    }}
                    className="form-select"
                  >
                    {servicesOptions.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                    <option value="__custom__">
                      {t('reviews.customServiceOption', {}, 'Other (Enter custom service)')}
                    </option>
                  </select>

                  {service === '__custom__' && (
                    <div className="form-group" style={{ marginTop: '0.65rem', marginBottom: 0 }}>
                      <label htmlFor="review-custom-service" className="form-label font-semibold">
                        {t('reviews.customServiceLabel', {}, 'Specify Service Received')} <span className="text-red">*</span>
                      </label>
                      <input
                        id="review-custom-service"
                        type="text"
                        required
                        maxLength={80}
                        value={customService}
                        onChange={(e) => {
                          setCustomService(e.target.value);
                          if (formErrors.customService && e.target.value.trim()) {
                            setFormErrors((prev) => ({ ...prev, customService: undefined }));
                          }
                        }}
                        placeholder={t('reviews.customServicePlaceholder', {}, 'e.g. CNG Refilling, Valve Check, Tuning...')}
                        className={`form-input ${formErrors.customService ? 'input-error' : ''}`}
                        aria-invalid={formErrors.customService ? 'true' : 'false'}
                      />
                      {formErrors.customService && (
                        <p className="form-error" role="alert">{formErrors.customService}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Review Experience Text */}
                <div className="form-group">
                  <div className="label-counter-row">
                    <label htmlFor="review-comment" className="form-label font-semibold">
                      {t('reviews.experienceLabel', {}, 'Your Review')} <span className="text-red">*</span>
                    </label>
                    <span className="char-counter">{comment.length}/1000</span>
                  </div>
                  <textarea
                    id="review-comment"
                    required
                    rows={4}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share details about your visit, installation work, or servicing..."
                    className={`form-input ${formErrors.comment ? 'input-error' : ''}`}
                    aria-invalid={formErrors.comment ? 'true' : 'false'}
                  />
                  {formErrors.comment && <p className="form-error" role="alert">{formErrors.comment}</p>}
                </div>

                {/* Honeypot field for anti-spam (hidden from real users) */}
                <div style={{ display: 'none' }} aria-hidden="true">
                  <label htmlFor="review-website">Leave blank</label>
                  <input
                    id="review-website"
                    type="text"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                <div className="privacy-disclosure-note">
                  <ShieldCheck size={14} className="text-yellow mr-1 flex-shrink-0" />
                  <span>
                    {t(
                      'reviews.privacyConsent',
                      {},
                      'Notice: Reviews saved here are stored only in your browser local storage and are not sent to Maa Kamakhya Auto Gas. Reviews should be submitted by individuals aged 18 or older; contact details are never requested.'
                    )}
                  </span>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn btn-secondary btn-md"
                  >
                    {t('common.cancel', {}, 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn btn-primary btn-md"
                  >
                    <Send size={16} className="mr-2" />
                    <span>{isSubmitting ? t('common.loading', {}, 'Saving...') : t('reviews.submitReview', {}, 'Save Review Locally')}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
