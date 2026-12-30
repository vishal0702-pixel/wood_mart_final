import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  ShieldCheck,
  Star,
  Printer,
  Download,
  PackageOpen,
} from 'lucide-react';
import { ENQUIRY_STATUSES, STATUS_MAP, getStatusProgress, formatINR, calcQuoteTotals } from '../data/seedData.js';
import { BrandEmblem } from './BrandMark.jsx';

export function StatusProgress({ status, compact = false, showTimeline = false }) {
  const meta = STATUS_MAP[status] || { tone: 'muted', desc: '', step: 1 };
  const pct = getStatusProgress(status);
  const fillClass =
    status === 'Rejected' ? 'rejected' : status === 'Accepted' || status === 'Closed' ? 'accepted' : '';
  const flowSteps = ENQUIRY_STATUSES.filter((s) => s.key !== 'Rejected');

  return (
    <div style={{ width: '100%' }}>
      <div className="wm-between mb-1">
        <span className={`wm-pill ${meta.tone}`}>{status}</span>
        {!compact && (
          <span className="text-xs text-muted fw-600 tabular">{pct}%</span>
        )}
      </div>
      <div className="wm-progress-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Status: ${status}`}>
        <motion.div
          className={`wm-progress-fill ${fillClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 160, damping: 24 }}
        />
      </div>
      {!compact && meta.desc && (
        <div className="text-xs text-subtle mt-1">{meta.desc}</div>
      )}
      {showTimeline && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {flowSteps.map((s) => {
            const isNow = s.key === status;
            const isDone = status !== 'Rejected' && s.step < meta.step;
            return (
              <span
                key={s.key}
                className={`wm-pill ${isNow ? 'amber' : isDone ? 'success' : 'muted'}`}
                style={{ fontSize: 9.5, padding: '2px 7px' }}
              >
                {isDone ? '✓ ' : ''}{s.key}
              </span>
            );
          })}
          {status === 'Rejected' && (
            <span className="wm-pill danger" style={{ fontSize: 9.5, padding: '2px 7px' }}>Rejected</span>
          )}
        </div>
      )}
    </div>
  );
}

export function BottomSheet({ open, onClose, title, subtitle, children, footer, center = false }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={`wm-sheet-backdrop ${center ? 'center' : ''}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            className={`wm-sheet ${center ? 'center' : ''}`}
            initial={center ? { opacity: 0, scale: 0.92, y: 12 } : { y: '100%' }}
            animate={center ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
            exit={center ? { opacity: 0, scale: 0.94, y: 10 } : { y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title || 'Modal'}
          >
            {!center && <div className="wm-sheet-handle" />}
            {title && (
              <div className="wm-sheet-head">
                <div style={{ minWidth: 0 }}>
                  <h3 className="truncate" style={{ fontSize: 16, fontWeight: 700 }}>{title}</h3>
                  {subtitle && <p className="text-xs text-muted truncate mt-1">{subtitle}</p>}
                </div>
                <button
                  type="button"
                  className="wm-icon-btn"
                  onClick={onClose}
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="wm-sheet-body">{children}</div>
            {footer && <div className="wm-sheet-foot">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="wm-toast-stack" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            className={`wm-toast ${t.tone || ''}`}
            initial={{ opacity: 0, y: -18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            onClick={() => onDismiss(t.id)}
          >
            {t.tone === 'danger' ? (
              <AlertTriangle size={15} />
            ) : t.tone === 'warning' ? (
              <Info size={15} />
            ) : (
              <CheckCircle2 size={15} color="#f0b45c" />
            )}
            <span style={{ flex: 1 }}>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function EmptyState({ icon: Icon = PackageOpen, title, description, actionLabel, onAction }) {
  return (
    <div
      className="wm-card"
      style={{
        textAlign: 'center',
        padding: '28px 18px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
      }}
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 16,
          background: 'var(--wm-primary-soft)',
          color: 'var(--wm-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 4,
        }}
      >
        <Icon size={24} />
      </div>
      <h4 style={{ fontSize: 15, fontWeight: 700 }}>{title}</h4>
      <p className="text-sm text-muted" style={{ maxWidth: 250 }}>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="wm-btn wm-btn-primary wm-btn-sm mt-2" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function VerifiedBadge({ label = 'Verified' }) {
  return (
    <span className="wm-pill success">
      <ShieldCheck size={11} /> {label}
    </span>
  );
}

export function SampleBadge({ text = 'Sample Data' }) {
  return <span className="wm-sample-tag">{text}</span>;
}

export function StarRating({ value, count }) {
  return (
    <span className="wm-row" style={{ gap: 3 }}>
      <Star size={12} fill="#F0B45C" color="#94540B" />
      <span className="text-xs fw-700 tabular">{Number(value).toFixed(1)}</span>
      {count !== undefined && <span className="text-xs text-subtle">({count})</span>}
    </span>
  );
}

// GSAP Count-up KPI Card
export function KPIStatCard({ label, value, prefix = '', suffix = '', icon: Icon, tone = 'primary', sub }) {
  const numRef = useRef(null);

  useEffect(() => {
    const obj = { val: 0 };
    const target = Number(value) || 0;
    const tween = gsap.to(obj, {
      val: target,
      duration: 0.9,
      ease: 'power2.out',
      onUpdate: () => {
        if (numRef.current) {
          numRef.current.textContent = `${prefix}${Math.round(obj.val).toLocaleString('en-IN')}${suffix}`;
        }
      },
    });
    return () => tween.kill();
  }, [value, prefix, suffix]);

  const iconBg = tone === 'amber' ? 'var(--wm-amber-soft)' : tone === 'teak' ? 'var(--wm-teak-soft)' : 'var(--wm-primary-soft)';
  const iconColor = tone === 'amber' ? 'var(--wm-teak)' : tone === 'teak' ? 'var(--wm-teak)' : 'var(--wm-primary)';

  return (
    <div className="wm-card" style={{ padding: 12 }}>
      <div className="wm-between mb-2">
        <span className="text-xs text-muted fw-600">{label}</span>
        {Icon && (
          <div style={{ width: 28, height: 28, borderRadius: 9, background: iconBg, color: iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon size={14} />
          </div>
        )}
      </div>
      <div ref={numRef} className="font-head tabular" style={{ fontSize: 22, fontWeight: 800, lineHeight: 1.05 }}>
        {prefix}0{suffix}
      </div>
      {sub && <div className="text-xs text-subtle mt-1">{sub}</div>}
    </div>
  );
}

// Interactive GSAP-animated Views & Leads Chart
export function ViewsChart({ analytics }) {
  const [range, setRange] = useState('7D');
  const barsRef = useRef([]);
  const data = analytics[range] || [];
  const maxViews = Math.max(...data.map((d) => d.views), 1);
  const totalViews = data.reduce((a, b) => a + b.views, 0);
  const totalLeads = data.reduce((a, b) => a + b.leads, 0);

  useEffect(() => {
    gsap.fromTo(
      barsRef.current.filter(Boolean),
      { scaleY: 0, transformOrigin: 'bottom center' },
      { scaleY: 1, duration: 0.55, stagger: 0.05, ease: 'power3.out' }
    );
  }, [range]);

  return (
    <div className="wm-card">
      <div className="wm-between mb-2">
        <div>
          <div className="wm-row" style={{ gap: 6 }}>
            <h4 style={{ fontSize: 14.5, fontWeight: 700 }}>Profile &amp; Product Views</h4>
            <SampleBadge />
          </div>
          <p className="text-xs text-muted mt-1 tabular">
            {totalViews.toLocaleString('en-IN')} views · {totalLeads} leads ({range})
          </p>
        </div>
        <div className="wm-row" style={{ gap: 4 }}>
          {['7D', '30D', '90D'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={`wm-chip ${range === r ? 'active' : ''}`}
              style={{ padding: '4px 8px', fontSize: 10.5 }}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`,
          alignItems: 'end',
          gap: 8,
          height: 118,
          paddingTop: 14,
        }}
      >
        {data.map((d, idx) => {
          const pct = Math.max(14, Math.round((d.views / maxViews) * 100));
          return (
            <div key={`${range}-${d.label}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 5 }}>
              <span className="text-xs text-subtle tabular" style={{ fontSize: 9.5 }}>{d.views}</span>
              <div
                ref={(el) => (barsRef.current[idx] = el)}
                title={`${d.label}: ${d.views} views, ${d.leads} leads`}
                style={{
                  width: '100%',
                  maxWidth: 28,
                  height: `${pct}%`,
                  borderRadius: '8px 8px 4px 4px',
                  background: idx === data.length - 1
                    ? 'linear-gradient(180deg, #7B0D20 0%, #5E0817 100%)'
                    : 'linear-gradient(180deg, #14692C 0%, #0F4B20 100%)',
                }}
              />
              <span className="text-xs text-muted fw-600" style={{ fontSize: 10 }}>{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Printable / downloadable Quotation PDF Preview
export function QuotePDFModal({ open, onClose, enquiry, supplier, quote, buyerName }) {
  if (!open || !quote || !enquiry) return null;
  const totals = calcQuoteTotals(quote);

  const downloadHTML = () => {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${quote.id} - WoodMart Quotation</title>
    <style>body{font-family:Arial,sans-serif;max-width:680px;margin:24px auto;padding:24px;color:#17231C;border:1px solid #d8ddd3;border-radius:12px}
    h1{color:#123B2C;margin:0}table{width:100%;border-collapse:collapse;margin-top:16px}td,th{border:1px solid #d8ddd3;padding:8px;text-align:left}
    .right{text-align:right}.total{background:#EEF0EA;font-weight:bold}</style></head><body>
    <h1>WOODMART QUOTATION</h1><p><strong>${quote.id}</strong> (Version v${quote.version}) · Date: ${quote.createdAt}</p>
    <p><strong>From:</strong> ${supplier?.name || 'Supplier'} (${supplier?.city || ''})<br>GSTIN: ${supplier?.gst || 'N/A'}</p>
    <p><strong>To:</strong> ${buyerName}<br>Enquiry: ${enquiry.title}</p>
    <table><tr><th>Item</th><th class="right">Qty</th><th class="right">Rate</th><th class="right">Amount</th></tr>
    <tr><td>${enquiry.species} (${enquiry.grade})</td><td class="right">${quote.quantity} ${quote.unit}</td><td class="right">${formatINR(quote.rate)}</td><td class="right">${formatINR(totals.material)}</td></tr>
    <tr><td colspan="3">Transport / Freight</td><td class="right">${formatINR(totals.transport)}</td></tr>
    ${totals.discount > 0 ? `<tr><td colspan="3">Discount</td><td class="right">- ${formatINR(totals.discount)}</td></tr>` : ''}
    <tr><td colspan="3">Taxable Subtotal (Excl. GST)</td><td class="right">${formatINR(totals.taxable)}</td></tr>
    <tr><td colspan="3">GST @ ${totals.gstRate}% (Extra)</td><td class="right">${formatINR(totals.gstAmount)}</td></tr>
    <tr class="total"><td colspan="3">Grand Total (Incl. GST)</td><td class="right">${formatINR(totals.grandTotal)}</td></tr></table>
    <p><strong>Delivery:</strong> ${quote.deliveryDays} · <strong>Valid for:</strong> ${quote.validDays} days</p>
    <p><strong>Terms:</strong> ${quote.terms}</p>
    <p style="font-size:11px;color:#666">Note: WoodMart is enquiry-based. Payment & delivery are arranged directly between buyer and supplier.</p>
    </body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quote.id}_WoodMart.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Quotation PDF Preview"
      subtitle={`${quote.id} · Version v${quote.version}`}
      center
      footer={
        <>
          <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flex: 1 }} onClick={() => window.print()}>
            <Printer size={14} /> Print / PDF
          </button>
          <button type="button" className="wm-btn wm-btn-primary wm-btn-sm" style={{ flex: 1 }} onClick={downloadHTML}>
            <Download size={14} /> Download
          </button>
        </>
      }
    >
      <div className="wm-pdf-paper">
        <div className="wm-between mb-2">
          <div className="wm-row" style={{ gap: 8 }}>
            <BrandEmblem size={36} idPrefix="pdf" />
            <div>
              <div className="font-head fw-700" style={{ fontSize: 14, color: '#291C0E' }}>WOOD MART</div>
              <div style={{ fontSize: 9.5, color: '#526158', letterSpacing: '0.1em' }}>OFFICIAL QUOTATION</div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="fw-700 tabular" style={{ fontSize: 12 }}>{quote.id}</div>
            <div className="wm-pill primary" style={{ marginTop: 2 }}>v{quote.version}</div>
          </div>
        </div>

        <div className="wm-divider" />

        <div style={{ fontSize: 11.5, lineHeight: 1.5, marginBottom: 8 }}>
          <div><strong>From:</strong> {supplier?.name} ({supplier?.city})</div>
          <div><strong>GSTIN:</strong> {supplier?.gst}</div>
          <div><strong>To:</strong> {buyerName}</div>
          <div><strong>Enquiry:</strong> {enquiry.title}</div>
          <div><strong>Required by:</strong> {enquiry.requiredBy} · <strong>Issued:</strong> {quote.createdAt}</div>
        </div>

        <div style={{ border: '1px solid #BEB5A9', borderRadius: 10, padding: 10, background: '#F7F1E8' }}>
          <div className="wm-kv"><span className="k">Material ({quote.quantity} {quote.unit} × {formatINR(quote.rate)})</span><span className="v tabular">{formatINR(totals.material)}</span></div>
          <div className="wm-kv"><span className="k">Transport / Freight</span><span className="v tabular">{formatINR(totals.transport)}</span></div>
          {totals.discount > 0 && (
            <div className="wm-kv"><span className="k">Discount</span><span className="v tabular" style={{ color: '#166534' }}>− {formatINR(totals.discount)}</span></div>
          )}
          <div className="wm-divider" />
          <div className="wm-kv"><span className="k"><strong>Subtotal (Excl. GST)</strong></span><span className="v tabular">{formatINR(totals.taxable)}</span></div>
          <div className="wm-kv"><span className="k">GST @ {totals.gstRate}% (Extra)</span><span className="v tabular">{formatINR(totals.gstAmount)}</span></div>
          <div className="wm-divider" />
          <div className="wm-kv" style={{ fontSize: 13.5 }}><span className="k"><strong>Grand Total (Incl. GST)</strong></span><span className="v tabular" style={{ color: '#291C0E' }}>{formatINR(totals.grandTotal)}</span></div>
        </div>

        <div style={{ fontSize: 11, marginTop: 10, lineHeight: 1.45, color: '#526158' }}>
          <div><strong>Delivery Timeline:</strong> {quote.deliveryDays} · <strong>Validity:</strong> {quote.validDays} days</div>
          <div className="mt-1"><strong>Terms:</strong> {quote.terms}</div>
          <div className="mt-2" style={{ fontStyle: 'italic' }}>
            Note: Accepting a quotation does not process payment or delivery. Coordinate directly with the supplier.
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}
