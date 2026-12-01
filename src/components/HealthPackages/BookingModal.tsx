// ================= START: BookingModal.tsx =================
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import Link from 'next/link';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import {
  FaArrowLeft,
  FaCheck,
  FaCheckCircle,
  FaFilePdf,
  FaIdCard,
  FaPhoneAlt,
  FaTimes,
  FaSignInAlt,
  FaUserCheck,
  FaEnvelope,
  FaUserCircle,
  FaNotesMedical,
  FaEye,
  FaEyeSlash,
  FaChevronDown,
  FaDownload,
  FaFileInvoice,
} from 'react-icons/fa';

import { IHealthPackage, formatBDT } from '@/data/healthPackages';
import {
  CARD_VALIDITY_MONTHS,
  CUSTOM_PACKAGE_ID,
  CardChoice,
  getCartTotals,
  getPackageCore,
} from '@/shared/utils/healthPackagePricing';
import { useAuth } from '@/shared/context/AuthContext';
import { useSetting } from '@/shared/context/SettingContext';
import {
  IPurchase,
  loginUser,
  recordPurchase,
  updateSessionUser,
} from '@/shared/utils/authService';
import { IHealthCenter } from '@/shared/types/healthCenter';

import { useCharges } from '@/shared/hook/useCharges';
import {
  checkEmailExists,
  mapOrderInvoice,
  placeOrder,
} from '@/shared/utils/orderApi';
import LoginForm from '@/components/Auth/LoginForm';
import HealthCenterField from './HealthCenterField';
import type { IInvoiceData } from './invoicePdf';
import logoImg from '@/assets/images/logo.png';
import style from './healthPackages.module.scss';

interface IBookingInputs {
  name: string;
  patientName: string;
  gender: string;
  age: string;
  bloodGroup: string;
  phone: string;
  patientPhone: string;
  email: string;
  password: string;
  date: string;
  note: string;
}

interface IBookingModalProps {
  items: IHealthPackage[];
  onClose: () => void;
  onSuccess: (ids: string[]) => void;
  asPage?: boolean;
  cardChoice?: CardChoice;
}

const PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Male', 'Female', 'Other'];
// change this when the final payment method is decided
const PAYMENT_METHOD = 'Test';


const fmtDate = (value: string | Date) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
const BookingModal = ({
  items,
  onClose,
  onSuccess,
  asPage = false,
  cardChoice,
}: IBookingModalProps) => {

  const [done, setDone] = useState(false);
  const [apiError, setApiError] = useState('');
  const [center, setCenter] = useState<IHealthCenter | null>(null);
  const [centerError, setCenterError] = useState(false);
  const [invoice, setInvoice] = useState<IInvoiceData | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const { user, logout } = useAuth();
  const setting = useSetting();
  const [showLogin, setShowLogin] = useState(false);
  // email that already has an account -> inline login panel under the Email field
  const [existingEmail, setExistingEmail] = useState('');
  const [checkingEmail, setCheckingEmail] = useState(false);
  const [loginPw, setLoginPw] = useState('');
  const [loginPwShow, setLoginPwShow] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [showPw, setShowPw] = useState(false);
  // which package's test list is open (null = all hidden)
  const [openPkg, setOpenPkg] = useState<string | null>(null);
  const [wantCard, setWantCard] = useState<boolean | null>(
    cardChoice === 'yes' ? true : cardChoice === 'no' ? false : null
  );
  const [cardError, setCardError] = useState(false);
  // has_valid_card comes from the login API
  const hasValidCard = !!user?.hasValidCard;
  const [newAccount, setNewAccount] = useState(false);
  const [purchaseInfo, setPurchaseInfo] = useState<{
    hasCard: boolean;
    validUntil: string;
  } | null>(null);
  const firstField = useRef<HTMLInputElement | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<IBookingInputs>();

  const { ref: nameRef, ...nameProps } = register('name', { required: true });
  const bloodValue = watch('bloodGroup');

  // "Same as me": copy the booking person's name / phone to the patient
  const copyUserToPatient = () => {
    setValue('patientName', (getValues('name') || '').trim(), {
      shouldValidate: true,
    });
    setValue('patientPhone', (getValues('phone') || '').trim(), {
      shouldValidate: true,
    });
  };

  const cartTotals = getCartTotals(items);
  const { packagesPrice, packagesRate } = cartTotals;
  const isCustom = items.some((pkg) => pkg.id === CUSTOM_PACKAGE_ID);
  const customDoctor =
    items.find((pkg) => pkg.id === CUSTOM_PACKAGE_ID)?.doctor || null;
  // Health Card Yes / No question: Customize Package only, and ONLY for an
  // existing member whose card expired ('expired').
  // New customer ('no') and Get Card ('yes') already decided in the popup -> hidden.
  const needsCardChoice =
    isCustom &&
    !hasValidCard &&
    cardChoice !== 'member' &&
    cardChoice !== 'yes' &&
    cardChoice !== 'no';
  const { cardFee: CARD_FEE } = useCharges();
  // card taken: "Get Card" in the popup, or Yes answered on this page
  const takesCard =
    isCustom &&
    !hasValidCard &&
    (cardChoice === 'yes' || (needsCardChoice && wantCard === true));
  // existing packages: always discount rate + normal card fee (as before)
  // custom package: active card / card taken = discount rate, otherwise regular rate
  const hasDiscount =
    !isCustom || hasValidCard || cardChoice === 'member' || takesCard;
  const cardFee = isCustom
    ? takesCard
      ? CARD_FEE
      : 0
    : hasValidCard
      ? 0 // active Health Card -> no card charge
      : cartTotals.cardFee;
  const total = (hasDiscount ? packagesPrice : packagesRate) + cardFee;
  const saved = hasDiscount ? packagesRate - packagesPrice : 0;
  const unitPrice = (pkg: IHealthPackage) => {
    const core = getPackageCore(pkg);
    const base = hasDiscount ? core.price : core.rate;
    // custom package: the doctor charge is its own row, not part of the tests price
    return isCustom ? base - (pkg.doctor ? pkg.doctor.price : 0) : base;
  };

  // popup mode only: close on Esc, lock page scroll, focus the first field
  useEffect(() => {
    if (asPage) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => firstField.current?.focus(), 300);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [asPage]);

  // invoice preview: close on Esc + lock page scroll while it is open
  useEffect(() => {
    if (!showPreview) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowPreview(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [showPreview]);

  // logged-in user: auto fill Your Name / Phone / Email
  useEffect(() => {
    if (!user) return;
    setValue('name', user.name);
    setValue('phone', user.phone);
    setValue('email', user.email);
  }, [user, setValue]);

  // logged-in user: auto fill Your Name / Phone / Email
  useEffect(() => {
    if (!user) return;
    setValue('name', user.name);
    setValue('phone', user.phone);
    setValue('email', user.email);
  }, [user, setValue]);

  // Email field: when the user leaves it, check if this email already has an account
  const checkEmailOnBlur = async (raw: string) => {
    const email = raw.trim().toLowerCase();
    if (user || !EMAIL_REGEX.test(email) || email === existingEmail) return;

    setCheckingEmail(true);
    const exists = await checkEmailExists(email);
    setCheckingEmail(false);

    // ignore the answer if the user already changed the email meanwhile
    if ((getValues('email') || '').trim().toLowerCase() !== email) return;

    if (exists) {
      setExistingEmail(email);
      setLoginPw('');
      setLoginErr('');
    } else if (exists === false) {
      setExistingEmail('');
    }
  };

  // login with the existing password (no nested <form>, so the booking form is not submitted)
  const loginExisting = async () => {
    if (!loginPw) {
      setLoginErr('Enter your password.');
      return;
    }
    setLoginBusy(true);
    setLoginErr('');
    const res = await loginUser(existingEmail, loginPw);
    setLoginBusy(false);
    if (!res.ok) {
      setLoginErr(res.message);
      return;
    }
    setLoginPw('');
    setExistingEmail('');
    setShowLogin(false);
    setApiError('');
  };

  const scrollToCenter = () =>
    document
      .getElementById('hpCenter')
      ?.scrollIntoView({ block: 'center', behavior: 'smooth' });

  // other fields are invalid -> still tell the user if the center is missing
  const onInvalid = () => {
    if (!center) setCenterError(true);
    if (needsCardChoice && wantCard === null) setCardError(true);
  };

  const onSubmit = async (data: IBookingInputs) => {
    // account phone: own phone, or the patient phone when it is left blank
    const userPhone = (data.phone || '').trim() || data.patientPhone.trim();
    const email = data.email.trim().toLowerCase();
    setApiError('');

    if (!center) {
      setCenterError(true);
      scrollToCenter();
      return;
    }

    if (needsCardChoice && wantCard === null) {
      setCardError(true);
      document
        .getElementById('hpCard')
        ?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    // guest whose email already has an account -> login first
    if (!user && (await checkEmailExists(email))) {
      setExistingEmail(email);
      setLoginErr('');
      window.setTimeout(
        () =>
          document
            .getElementById('hpExisting')
            ?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
        60
      );
      return;
    }

    const customPkg = items.find((pkg) => pkg.id === CUSTOM_PACKAGE_ID);
    const doctorCharge = customPkg?.doctor ? customPkg.doctor.price : 0;
    const hasCard = cardFee > 0;

    // custom -> order_type 2 (tests) | normal -> order_type 1 (packages, doctor charge is inside the package price)
    const orderItems = customPkg
      ? customPkg.tests.map((t) => ({
        test_id: t.id,
        price: t.rate,
        discount: hasDiscount ? t.rate - t.price : 0,
      }))
      : items.map((pkg) => {
        const core = getPackageCore(pkg);
        return {
          package_id: Number(pkg.id),
          price: core.rate,
          discount: core.rate - core.price,
        };
      });

    const result = await placeOrder({
      name: data.name.trim(),
      phone: userPhone,
      email,
      ...(user ? {} : { password: (data.password || '').trim() }),
      patient_name: data.patientName.trim(),
      gender: data.gender.toLowerCase(),
      blood_group: data.bloodGroup || null,
      preferred_date: data.date || null,
      note: [
        (data.note || '').trim(),
        `Patient age: ${data.age.trim()}`,
        `Patient phone: ${data.patientPhone.trim()}`,
      ]
        .filter(Boolean)
        .join(' | '),
      order_type: customPkg ? 2 : 1,
      card_purchase_status: hasCard ? 1 : 2,
      doctor_charge: doctorCharge,
      health_center_id: center.id,
      items: orderItems,
      card_charge: cardFee,
      payment_method: PAYMENT_METHOD,
    });

    if (!result.ok) {
      setApiError(result.message);
      return;
    }

    const inv = result.data.invoice;
    const validUntil = new Date(inv.expire_date);

    setInvoice(
      mapOrderInvoice(result.data, {
        age: data.age.trim(),
        phone: userPhone,
      })
    );

    if (user) {
      // dashboard copy for the logged-in customer
      const purchase: IPurchase = {
        id: inv.quick_no,
        invoiceNo: inv.quick_no,
        date: new Date().toISOString(),
        items: [
          ...items.map((pkg) => ({
            name: pkg.name,
            price: unitPrice(pkg),
            ...(isCustom
              ? { tests: getPackageCore(pkg).tests.map((test) => test.name) }
              : {}),
          })),
          ...(doctorCharge > 0
            ? [{ name: 'Doctor Consultation Charge', price: doctorCharge }]
            : []),
        ],
        cardFee,
        total: Number(inv.summary.total_amount),
        hasCard,
        validUntil: validUntil.toISOString(),
        center: center.name,
        patientName: data.patientName.trim(),
        patient: {
          name: data.patientName.trim(),
          gender: data.gender,
          age: data.age.trim(),
          bloodGroup: data.bloodGroup || '',
          phone: data.patientPhone.trim(),
          email,
          preferredDate: data.date || '',
          note: (data.note || '').trim(),
        },
      };
      await recordPurchase(
        purchase,
        { name: data.name.trim(), phone: userPhone, email },
        user
      );
      // a new card was bought -> the member now has a valid card
      if (hasCard) updateSessionUser({ hasValidCard: true });
    } else {
      setNewAccount(true);
    }

    setPurchaseInfo({ hasCard, validUntil: validUntil.toISOString() });
    setDone(true);
    onSuccess(items.map((pkg) => pkg.id));
  };

  const handleDownload = async () => {
    if (!invoice || downloading) return;
    setDownloading(true);
    setDownloadError(false);
    try {
      const { downloadInvoicePdf } = await import('./invoicePdf');
      await downloadInvoicePdf(invoice, setting);
    } catch (error) {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  // invoice preview footer (same details as the PDF)
  const companyName = setting.company_name || 'Grameen Kalyan';
  const hotlines = [
    setting.contact_number_one,
    setting.contact_number_two,
    setting.contact_number_three,
  ]
    .filter(Boolean)
    .join('  |  ');

  // "Prefer a call?" number comes from the admin setting API (helpline)
  const helpline = (setting.helpline || '').trim();
  const helplineHref = helpline.replace(/[^\d+]/g, '');

  return (
    <motion.div
      className={asPage ? style.pageRoot : style.modalOverlay}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={asPage ? undefined : onClose}
    >
      <motion.div
        className={
          asPage
            ? `${style.pageSheet} ${style.pageSheetWide}`
            : style.modalSheet
        }
        role="dialog"
        aria-modal="true"
        aria-labelledby="hp-modal-title"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
      >
        {asPage ? (
          <button type="button" className={style.pageBack} onClick={onClose}>
            <FaArrowLeft aria-hidden="true" />
            Back to packages
          </button>
        ) : (
          <button
            type="button"
            className={style.modalClose}
            onClick={onClose}
            aria-label="Close"
          >
            <FaTimes />
          </button>
        )}

        {done && invoice ? (
          <div className={style.success}>
            <div className={style.successMain}>
              <span className={style.successIcon}>
                <FaCheck />
              </span>
              <span className={style.successTag}>Request received</span>
              <h3 id="hp-modal-title">Booking Request Sent</h3>
              <p className={style.successLead}>
                Thank you! Our team will contact you shortly to confirm your
                health package. Preview or download your invoice below.
              </p>

              <ol className={style.successSteps}>
                <li>
                  <span>
                    <b>Confirmation call</b>
                    <small>Our team will contact you shortly.</small>
                  </span>
                </li>
                <li>
                  <span>
                    <b>Carry your invoice</b>
                    <small>Show it at {invoice.center.name}.</small>
                  </span>
                </li>
                <li>
                  <span>
                    <b>Take your tests</b>
                    <small>Visit the health center and get your checkup.</small>
                  </span>
                </li>
              </ol>

              {purchaseInfo && (
                <div className={style.validityBox}>
                  <FaIdCard aria-hidden="true" />
                  <span>
                    {purchaseInfo.hasCard
                      ? `Your Health Card is valid for ${CARD_VALIDITY_MONTHS} months, until ${fmtDate(purchaseInfo.validUntil)}.`
                      : `Your package is valid for 1 month, until ${fmtDate(purchaseInfo.validUntil)}.`}
                  </span>
                </div>
              )}

              {newAccount && (
                <div className={style.accountBox}>
                  <FaCheckCircle aria-hidden="true" />
                  <span>
                    We created your account using your email. To open your user
                    panel, go to{' '}
                    <Link href="/forgot-password">Forgot Password</Link>, enter
                    your email, verify the OTP sent to it and login.
                  </span>
                </div>
              )}

              {downloadError && !showPreview && (
                <p className={style.apiError} role="alert">
                  Could not create the PDF. Please try again.
                </p>
              )}

              <div className={style.successActions}>
                <button
                  type="button"
                  className={`${style.btn} ${style.btnGhost}`}
                  onClick={() => setShowPreview(true)}
                >
                  <FaEye aria-hidden="true" />
                  Preview Invoice
                </button>
                <button
                  type="button"
                  className={`${style.btn} ${style.btnPrimary}`}
                  onClick={handleDownload}
                  disabled={downloading}
                >
                  <FaFilePdf aria-hidden="true" />
                  {downloading ? 'Preparing PDF...' : 'Download Invoice (PDF)'}
                </button>
                {user ? (
                  <Link
                    href="/dashboard"
                    className={`${style.btn} ${style.btnGhost} ${style.successLink}`}
                  >
                    My Dashboard
                  </Link>
                ) : (
                  <Link
                    href="/forgot-password"
                    className={`${style.btn} ${style.btnGhost} ${style.successLink}`}
                  >
                    Login to see my purchases
                  </Link>
                )}
              </div>
            </div>

            <div className={style.successSide}>
              <div className={style.invoiceCard}>
                <div className={style.invoiceTop}>
                  <strong>INVOICE</strong>
                  <span>{invoice.number}</span>
                </div>
                <div className={style.invoiceBody}>
                  <div className={style.invoiceRow}>
                    <span>Date</span>
                    <b>{invoice.issuedAt}</b>
                  </div>
                  <div className={style.invoiceRow}>
                    <span>Booked By</span>
                    <b>{invoice.customer.name}</b>
                  </div>
                  <div className={style.invoiceRow}>
                    <span>Patient Name</span>
                    <b>{invoice.customer.patientName}</b>
                  </div>
                  <div className={style.invoiceRow}>
                    <span>Gender / Age / Blood</span>
                    <b>
                      {invoice.customer.gender} · {invoice.customer.age} yrs
                      {invoice.customer.bloodGroup
                        ? ` · ${invoice.customer.bloodGroup}`
                        : ''}
                    </b>
                  </div>
                  <div className={style.invoiceRow}>
                    <span>Social Business Health Center</span>
                    <b>{invoice.center.name}</b>
                  </div>
                  <div className={style.invoicePackages}>
                    <span>
                      {invoice.items.length === 1
                        ? 'Package'
                        : `Packages (${invoice.items.length})`}
                    </span>
                    <ul>
                      {invoice.items.map((item) => (
                        <li key={item.name}>
                          <b>{item.name}</b>
                          <em>{formatBDT(item.price)}</em>
                        </li>
                      ))}
                      {invoice.cardFee > 0 && (
                        <li>
                          <b>Health Card Registration (one-time)</b>
                          <em>{formatBDT(invoice.cardFee)}</em>
                        </li>
                      )}
                    </ul>
                  </div>
                  <div className={`${style.invoiceRow} ${style.invoiceTotal}`}>
                    <span>Total Amount</span>
                    <b>{formatBDT(invoice.total)}</b>
                  </div>
                </div>
              </div>
            </div>

            {showPreview &&
              createPortal(
                <div
                  className={style.pvOverlay}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Invoice preview"
                  onClick={() => setShowPreview(false)}
                >
                  <div
                    className={style.pvSheet}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className={style.pvBar}>
                      <div className={style.pvBarTitle}>
                        <FaFileInvoice aria-hidden="true" />
                        <div>
                          <strong>Invoice Preview</strong>
                          <small>{invoice.number}</small>
                        </div>
                      </div>
                      <div className={style.pvBarActions}>
                        <button
                          type="button"
                          className={`${style.btn} ${style.btnPrimary} ${style.pvDownload}`}
                          onClick={handleDownload}
                          disabled={downloading}
                        >
                          <FaDownload aria-hidden="true" />
                          <span>
                            {downloading ? 'Preparing...' : 'Download PDF'}
                          </span>
                        </button>
                        <button
                          type="button"
                          className={style.pvClose}
                          onClick={() => setShowPreview(false)}
                          aria-label="Close preview"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    </div>

                    <div className={style.pvScroll}>
                      <article className={style.pvPaper}>
                        <header className={style.pvHead}>
                          <div className={style.pvBrand}>
                            <Image src={logoImg} alt={companyName} />
                            <span>Healthcare Package Booking</span>
                          </div>
                          <div className={style.pvMeta}>
                            <strong>INVOICE</strong>
                            <span>No: {invoice.number}</span>
                            <em>Date: {invoice.issuedAt}</em>
                          </div>
                        </header>

                        <div className={style.pvBody}>
                          <div className={style.pvParties}>
                            <section className={style.pvBox}>
                              <span className={style.pvLabel}>Patient</span>
                              <strong>{invoice.customer.patientName}</strong>
                              <p>
                                Gender: {invoice.customer.gender} · Age:{' '}
                                {invoice.customer.age} yrs
                              </p>
                              {invoice.customer.bloodGroup && (
                                <p>Blood Group: {invoice.customer.bloodGroup}</p>
                              )}
                              <p>Booked by: {invoice.customer.name}</p>
                              {invoice.customer.phone && (
                                <p>Phone: {invoice.customer.phone}</p>
                              )}
                              {invoice.customer.email && (
                                <p>Email: {invoice.customer.email}</p>
                              )}
                              {invoice.customer.preferredDate && (
                                <p>
                                  Preferred date: {invoice.customer.preferredDate}
                                </p>
                              )}
                            </section>
                            <section className={style.pvBox}>
                              <span className={style.pvLabel}>Health Center</span>
                              <strong>{invoice.center.name}</strong>
                              {invoice.center.address && (
                                <p>{invoice.center.address}</p>
                              )}
                              {invoice.center.contact && (
                                <p>Contact: {invoice.center.contact}</p>
                              )}
                            </section>
                          </div>

                          <div className={style.pvItems}>
                            <div className={style.pvItemsHead} aria-hidden="true">
                              <span>#</span>
                              <span>Package</span>
                              <span>Tests</span>
                              <span>Total Cost</span>
                              <span>Amount</span>
                            </div>
                            {invoice.items.map((item, i) => (
                              <div
                                className={style.pvItem}
                                key={`${item.name}-${i}`}
                              >
                                <span className={style.pvNum}>{i + 1}</span>
                                <div className={style.pvItemName}>
                                  <b>{item.name}</b>
                                  {item.tests.length > 0 && (
                                    <small>
                                      Includes: {item.tests.join(', ')}
                                    </small>
                                  )}
                                </div>
                                <span
                                  className={style.pvTests}
                                  data-label="Tests"
                                >
                                  {item.testCount > 0 ? item.testCount : '-'}
                                </span>
                                <span
                                  className={style.pvRate}
                                  data-label="Total Cost"
                                >
                                  {item.rate > item.price ? (
                                    <s>{formatBDT(item.rate)}</s>
                                  ) : (
                                    formatBDT(item.rate)
                                  )}
                                </span>
                                <b className={style.pvAmount}>
                                  {formatBDT(item.price)}
                                </b>
                              </div>
                            ))}
                            {invoice.cardFee > 0 && (
                              <div className={style.pvItem}>
                                <span className={style.pvNum}>
                                  {invoice.items.length + 1}
                                </span>
                                <div className={style.pvItemName}>
                                  <b>Health Card Registration (one-time)</b>
                                  <small>
                                    Valid for {CARD_VALIDITY_MONTHS} months
                                  </small>
                                </div>
                                <span
                                  className={`${style.pvTests} ${style.pvMute}`}
                                >
                                  -
                                </span>
                                <span
                                  className={`${style.pvRate} ${style.pvMute}`}
                                />
                                <b className={style.pvAmount}>
                                  {formatBDT(invoice.cardFee)}
                                </b>
                              </div>
                            )}
                          </div>

                          <div className={style.pvBottom}>
                            <div className={style.pvNext}>
                              <span className={style.pvLabel}>Next Step</span>
                              <p>
                                This invoice confirms your booking request. Our
                                team will contact you shortly. Please carry this
                                invoice to the selected Social business
                                healthcare center.
                              </p>
                            </div>
                            <div className={style.pvTotals}>
                              {invoice.saved > 0 && (
                                <>
                                  <div>
                                    <span>Total Cost</span>
                                    <b>{formatBDT(invoice.totalRate)}</b>
                                  </div>
                                  <div className={style.pvSave}>
                                    <span>You Save</span>
                                    <b>{formatBDT(invoice.saved)}</b>
                                  </div>
                                </>
                              )}
                              <div className={style.pvGrand}>
                                <span>Total Amount</span>
                                <b>{formatBDT(invoice.total)}</b>
                              </div>
                            </div>
                          </div>

                          {invoice.customer.note && (
                            <div className={style.pvNote}>
                              <span className={style.pvLabel}>Note</span>
                              <p>{invoice.customer.note}</p>
                            </div>
                          )}

                          <p className={style.pvThanks}>
                            Thank you for choosing {companyName}.
                          </p>
                        </div>

                        <footer className={style.pvFoot}>
                          {hotlines && <p>Hotline: {hotlines}</p>}
                          {setting.email && (
                            <p>
                              Email: {setting.email} | Website:
                              www.grameenkalyan.com
                            </p>
                          )}
                          {setting.address && <p>{setting.address}</p>}
                          <small>
                            Computer-generated invoice, no signature required.
                            Ref: {invoice.number} | Total:{' '}
                            {formatBDT(invoice.total)}.
                          </small>
                        </footer>
                      </article>

                      {downloadError && (
                        <p className={style.apiError} role="alert">
                          Could not create the PDF. Please try again.
                        </p>
                      )}
                    </div>
                  </div>
                </div>,
                document.body
              )}
          </div>
        ) : (
          <div className={style.confirmGrid}>
            <div className={style.confirmLeft}>
              <div className={style.modalHead}>
                <span className={style.eyebrow}>Book Your Grameen Kalyan Checkup</span>
                <h3 id="hp-modal-title">Confirm Your Package</h3>
              </div>

              <div className={style.includeList}>
                {items.map((pkg) => {
                  const core = getPackageCore(pkg);
                  const isOpen = openPkg === pkg.id;
                  return (
                    <section
                      key={pkg.id}
                      className={`${style.includeItem} ${isOpen ? style.includeOpen : ''
                        }`}
                    >
                      <button
                        type="button"
                        className={style.includeHead}
                        aria-expanded={isOpen}
                        aria-controls={`hp-tests-${pkg.id}`}
                        onClick={() => setOpenPkg(isOpen ? null : pkg.id)}
                      >
                        <span className={style.includeName}>
                          <b>{pkg.name}</b>
                          <small>
                            {core.testCount} tests included ·{' '}
                            {isOpen ? 'Hide' : 'View'} list
                          </small>
                        </span>
                        <em>{formatBDT(unitPrice(pkg))}</em>
                        <FaChevronDown
                          className={style.includeChevron}
                          aria-hidden="true"
                        />
                      </button>
                      <div
                        id={`hp-tests-${pkg.id}`}
                        className={style.includeBody}
                        aria-hidden={!isOpen}
                      >
                        <div className={style.includeInner}>
                          <ul className={style.includeTests}>
                            {core.tests.map((test) => (
                              <li key={test.name}>
                                <FaCheck aria-hidden="true" />
                                <span>{test.name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>

              <ul className={style.summary}>
                {isCustom && customDoctor && (
                  <li className={style.summaryFee}>
                    <span>
                      Doctor Consultation Charge
                      <em>Health center doctor (MBBS)</em>
                    </span>
                    <b>
                      {customDoctor.free
                        ? 'FREE'
                        : formatBDT(customDoctor.price)}
                    </b>
                  </li>
                )}
                {cardFee > 0 && (
                  <li className={style.summaryFee}>
                    <span>
                      Health Card Registration
                      <em>
                        One-time fee · valid {CARD_VALIDITY_MONTHS} months
                      </em>
                    </span>
                    <b>{formatBDT(cardFee)}</b>
                  </li>
                )}
                {!isCustom && hasValidCard && cartTotals.cardFee > 0 && (
                  <li className={style.summaryFee}>
                    <span>
                      Health Card Registration
                      <em>Your card is active · no charge</em>
                    </span>
                    <b>FREE</b>
                  </li>
                )}
                <li className={style.summaryTotal}>
                  <span>
                    Total
                    {saved > 0 && <em>You save {formatBDT(saved)}</em>}
                  </span>
                  <b>{formatBDT(total)}</b>
                </li>
              </ul>

              {cardFee > 0 && items.length > 1 && (
                <p className={`${style.cardNote} ${style.summaryNote}`}>
                  <FaCheck aria-hidden="true" />
                  <span>
                    Card fee is charged only once for all {items.length} packages.
                  </span>
                </p>
              )}


              {isCustom && (needsCardChoice ? (
                <div
                  id="hpCard"
                  className={`${style.cardChoice} ${cardError ? style.cardChoiceError : ''}`}
                  role="group"
                  aria-labelledby="hpCardTitle"
                >
                  <div className={style.cardChoiceHead}>
                    <span className={style.cardChoiceIcon} aria-hidden="true">
                      <FaIdCard />
                    </span>
                    <div>
                      {cardChoice === 'expired' && (
                        <span className={style.cardChoiceTag}>
                          Previous card expired
                        </span>
                      )}
                      <strong id="hpCardTitle">Do you want a Health Card?</strong>
                      <p>
                        Take the card ({formatBDT(CARD_FEE)}, {CARD_VALIDITY_MONTHS}{' '}
                        months) to get the discount rate. Without it, regular rate
                        applies.
                      </p>
                    </div>
                  </div>
                  <div className={style.yesNo}>
                    <button
                      type="button"
                      aria-pressed={wantCard === true}
                      onClick={() => {
                        setWantCard(true);
                        setCardError(false);
                      }}
                    >
                      <b>Yes, I want the card</b>
                      <small>
                        Discount rate · {formatBDT(CARD_FEE)} · {CARD_VALIDITY_MONTHS} months
                      </small>
                    </button>
                    <button
                      type="button"
                      aria-pressed={wantCard === false}
                      onClick={() => {
                        setWantCard(false);
                        setCardError(false);
                      }}
                    >
                      <b>No, thanks</b>
                      <small>Regular rate · no card fee · valid 1 month</small>
                    </button>
                  </div>
                  {cardError && (
                    <small className={style.cardChoiceMsg} role="alert">
                      Please choose Yes or No to continue
                    </small>
                  )}
                </div>
              ) : hasValidCard || cardChoice === 'member' ? (
                <p className={`${style.cardNote} ${style.summaryNote}`}>
                  <FaCheckCircle aria-hidden="true" />
                  <span>
                    Your Micro Health insurance Card is active. Discount rate applied, no card
                    fee.
                  </span>
                </p>
              ) : null)}

              {!isCustom && hasValidCard && (
                <p className={`${style.cardNote} ${style.summaryNote}`}>
                  <FaCheckCircle aria-hidden="true" />
                  <span>
                    Your Micro Health insurance Card is active. No card fee for
                    this booking.
                  </span>
                </p>
              )}
            </div>

            <div className={style.confirmRight}>
              {user ? (
                <div className={style.loggedBox}>
                  <span className={style.loggedAvatar} aria-hidden="true">
                    <FaUserCheck />
                  </span>
                  <div>
                    <strong>{user.name}</strong>
                    <small>Logged in · your details are filled in</small>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setValue('name', '');
                      setValue('phone', '');
                      setValue('email', '');
                    }}
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div className={style.loginBox}>
                  <div className={style.loginHead}>
                    <div>
                      <strong>Already have an account?</strong>
                      <small>Login to auto-fill your saved details</small>
                    </div>
                    <button
                      type="button"
                      className={style.loginToggle}
                      aria-expanded={showLogin}
                      onClick={() => setShowLogin((v) => !v)}
                    >
                      <FaSignInAlt aria-hidden="true" />
                      {showLogin ? 'Close' : 'Login'}
                    </button>
                  </div>
                  {showLogin && (
                    <div className={style.loginBody}>
                      <LoginForm onSuccess={() => setShowLogin(false)} />
                    </div>
                  )}
                </div>
              )}

              <form
                className={style.form}
                onSubmit={handleSubmit(onSubmit, onInvalid)}
                noValidate
              >
                <HealthCenterField
                  value={center}
                  error={centerError}
                  onChange={(next) => {
                    setCenter(next);
                    if (next) setCenterError(false);
                  }}
                />


                <div className={style.formSection}>
                  <span className={style.formSectionIcon} aria-hidden="true">
                    <FaUserCircle />
                  </span>
                  <div>
                    <h4>Your Account</h4>
                    <p>The person who is booking this package</p>
                  </div>
                </div>

                <div className={style.fieldRow}>
                  <div className={style.field}>
                    <label htmlFor="hpName">
                      Your Name <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hpName"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      aria-invalid={!!errors.name}
                      {...nameProps}
                      ref={(el) => {
                        nameRef(el);
                        firstField.current = el;
                      }}
                    />
                    {errors.name && <small>Your name is required</small>}
                  </div>

                  <div className={style.field}>
                    <label htmlFor="hpUserPhone">
                      Your Phone <span className={style.optional}>(optional)</span>
                    </label>
                    <input
                      id="hpUserPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="01XXXXXXXXX"
                      aria-invalid={!!errors.phone}
                      {...register('phone', {
                        validate: (v) =>
                          !v ||
                          PHONE_REGEX.test(v.trim()) ||
                          'Enter a valid Bangladeshi mobile number',
                      })}
                    />
                    {errors.phone && <small>{errors.phone.message}</small>}
                  </div>
                </div>

                <div className={user ? undefined : style.fieldRow}>
                  <div className={style.field}>
                    <label htmlFor="hpEmail">
                      Email <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hpEmail"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      aria-invalid={!!errors.email}
                      {...register('email', {
                        required: 'Email is required to open your user panel',
                        pattern: {
                          value: EMAIL_REGEX,
                          message: 'Please provide a valid email address',
                        },
                        onChange: (e) => {
                          if (
                            existingEmail &&
                            e.target.value.trim().toLowerCase() !== existingEmail
                          ) {
                            setExistingEmail('');
                          }
                        },
                        onBlur: (e) => checkEmailOnBlur(e.target.value),
                      })}
                    />
                    {checkingEmail && (
                      <span className={style.emailChecking} role="status">
                        Checking email...
                      </span>
                    )}
                    {errors.email && <small>{errors.email.message}</small>}
                  </div>

                  {!user && (
                    <div className={style.field}>
                      <label htmlFor="hpPassword">
                        Password <span className={style.req} aria-hidden="true">*</span>
                      </label>
                      <div className={style.pwWrap}>
                        <input
                          id="hpPassword"
                          type={showPw ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder="Min 6 characters"
                          aria-invalid={!!errors.password}
                          {...register('password', {
                            required: 'Password is required',
                            minLength: {
                              value: 6,
                              message: 'Use at least 6 characters',
                            },
                          })}
                        />
                        <button
                          type="button"
                          className={style.pwToggle}
                          onClick={() => setShowPw((v) => !v)}
                          aria-label={showPw ? 'Hide password' : 'Show password'}
                        >
                          {showPw ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      {errors.password && <small>{errors.password.message}</small>}
                    </div>
                  )}
                </div>

                {!user && existingEmail && (
                  <div id="hpExisting" className={style.existingBox} role="alert">
                    <div className={style.existingHead}>
                      <span className={style.existingIcon} aria-hidden="true">
                        <FaUserCheck />
                      </span>
                      <div>
                        <strong>Account found for this email</strong>
                        <p>
                          <b>{existingEmail}</b> already has an account. Please
                          login with your existing password to continue.
                        </p>
                      </div>
                    </div>

                    <div className={style.existingRow}>
                      <div className={style.existingPw}>
                        <input
                          type={loginPwShow ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="Enter your existing password"
                          aria-label="Existing password"
                          value={loginPw}
                          onChange={(e) => {
                            setLoginPw(e.target.value);
                            setLoginErr('');
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              loginExisting();
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => setLoginPwShow((v) => !v)}
                          aria-label={loginPwShow ? 'Hide password' : 'Show password'}
                        >
                          {loginPwShow ? <FaEyeSlash /> : <FaEye />}
                        </button>
                      </div>
                      <button
                        type="button"
                        className={style.existingBtn}
                        onClick={loginExisting}
                        disabled={loginBusy}
                      >
                        <FaSignInAlt aria-hidden="true" />
                        {loginBusy ? 'Checking...' : 'Login'}
                      </button>
                    </div>

                    {loginErr && (
                      <small className={style.existingErr}>{loginErr}</small>
                    )}

                    <div className={style.existingLinks}>
                      <Link href="/forgot-password">Forgot password?</Link>
                      <button
                        type="button"
                        onClick={() => {
                          setExistingEmail('');
                          setValue('email', '');
                          document.getElementById('hpEmail')?.focus();
                        }}
                      >
                        Use a different email
                      </button>
                    </div>
                  </div>
                )}

                {!user && !existingEmail && (
                  <p className={style.emailHint}>
                    <FaEnvelope aria-hidden="true" />
                    Your password creates your account so you can login and see
                    your user panel. If you forget it, we send an OTP to this
                    email (SMS is not available yet).
                  </p>
                )}

                <div className={`${style.formSection} ${style.formSectionPatient}`}>
                  <span className={style.formSectionIcon} aria-hidden="true">
                    <FaNotesMedical />
                  </span>
                  <div>
                    <h4>Patient Details</h4>
                    <p>The person who will take the tests</p>
                  </div>
                  <button
                    type="button"
                    className={style.sameBtn}
                    onClick={copyUserToPatient}
                  >
                    Same as me
                  </button>
                </div>

                <div className={style.fieldRow}>
                  <div className={style.field}>
                    <label htmlFor="hpPatient">
                      Patient Name <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hpPatient"
                      type="text"
                      autoComplete="off"
                      placeholder="Patient full name"
                      aria-invalid={!!errors.patientName}
                      {...register('patientName', {
                        required: 'Patient name is required',
                      })}
                    />
                    {errors.patientName && (
                      <small>{errors.patientName.message}</small>
                    )}
                  </div>

                  <div className={style.field}>
                    <label htmlFor="hpPhone">
                      Patient Phone <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hpPhone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="off"
                      placeholder="01XXXXXXXXX"
                      aria-invalid={!!errors.patientPhone}
                      {...register('patientPhone', {
                        required: 'Patient phone is required',
                        pattern: {
                          value: PHONE_REGEX,
                          message: 'Enter a valid Bangladeshi mobile number',
                        },
                      })}
                    />
                    {errors.patientPhone && (
                      <small>{errors.patientPhone.message}</small>
                    )}
                  </div>
                </div>

                <div className={style.fieldRow}>
                  <div className={style.field}>
                    <label htmlFor="hpGender">
                      Patient Gender <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <select
                      id="hpGender"
                      defaultValue=""
                      aria-invalid={!!errors.gender}
                      {...register('gender', {
                        required: 'Select gender',
                      })}
                    >
                      <option value="" disabled>
                        Select
                      </option>
                      {GENDERS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    {errors.gender && <small>{errors.gender.message}</small>}
                  </div>

                  <div className={style.field}>
                    <label htmlFor="hpAge">
                      Patient Age <span className={style.req} aria-hidden="true">*</span>
                    </label>
                    <input
                      id="hpAge"
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={120}
                      placeholder="e.g. 32"
                      aria-invalid={!!errors.age}
                      {...register('age', {
                        required: 'Age is required',
                        validate: (v) =>
                          (Number(v) >= 0 && Number(v) <= 120) ||
                          'Enter a valid age (0-120)',
                      })}
                    />
                    {errors.age && <small>{errors.age.message}</small>}
                  </div>
                </div>

                <div className={style.fieldRow}>
                  <div className={style.field}>
                    <label htmlFor="hpBlood">
                      Patient Blood Group <span className={style.optional}>(optional)</span>
                    </label>
                    <select
                      id="hpBlood"
                      className={bloodValue ? '' : style.selectEmpty}
                      defaultValue=""
                      aria-invalid={!!errors.bloodGroup}
                      {...register('bloodGroup')}
                    >
                      <option value="">Select</option>
                      {BLOOD_GROUPS.map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={style.field}>
                    <label htmlFor="hpDate">
                      Preferred Date <span className={style.optional}>(optional)</span>
                    </label>
                    <input
                      id="hpDate"
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      {...register('date')}
                    />
                  </div>
                </div>

                <div className={style.field}>
                  <label htmlFor="hpNote">Note (optional)</label>
                  <textarea
                    id="hpNote"
                    rows={2}
                    maxLength={300}
                    placeholder="Anything we should know?"
                    {...register('note')}
                  />
                </div>

                <p className={style.reqNote}>
                  <span className={style.req} aria-hidden="true">*</span> Required
                  fields
                </p>

                {apiError && (
                  <p className={style.apiError} role="alert">
                    {apiError}
                  </p>
                )}

                <button
                  type="submit"
                  className={`${style.btn} ${style.btnPrimary} ${style.submit}`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Booking Request'}
                </button>

                {helpline && (
                  <a
                    className={style.callCard}
                    href={`tel:${helplineHref}`}
                    aria-label={`Prefer a call? Call ${helpline}`}
                  >
                    <span className={style.callIcon} aria-hidden="true">
                      <FaPhoneAlt />
                    </span>
                    <span className={style.callText}>
                      <small>Prefer a call?</small>
                      <strong>{helpline}</strong>
                    </span>
                    <span className={style.callCta}>Call now</span>
                  </a>
                )}
              </form>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default BookingModal;
// ================== END: BookingModal.tsx ==================