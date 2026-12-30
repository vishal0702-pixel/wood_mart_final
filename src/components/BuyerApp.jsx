import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  LayoutGrid,
  ClipboardList,
  MessageSquare,
  User,
  Search,
  Bell,
  Repeat,
  Heart,
  Share2,
  MapPin,
  Calculator,
  Plus,
  SlidersHorizontal,
  ChevronRight,
  ArrowLeft,
  Phone,
  MessageCircle,
  CheckCircle2,
  XCircle,
  FileText,
  Bookmark,
  HelpCircle,
  LogOut,
  RotateCcw,
  Star,
  AlertTriangle,
  PlayCircle,
  Paperclip,
  Send,
  Edit3,
  Clock,
  ReceiptIndianRupee,
  Sun,
  Moon,
  Trees,
  Layers,
  Factory,
  Handshake,
  Axe,
  Rows3,
  LayoutPanelTop,
  Armchair,
  Hammer,
  Truck,
  Recycle,
  Network,
  Users,
  Leaf,
  Briefcase,
  Package,
} from 'lucide-react';
import { useWoodMart } from '../store/useWoodMartStore.jsx';
import {
  CATEGORIES,
  WOOD_SERVICES,
  PLATFORM_BENEFITS,
  UNITS,
  INDIAN_STATES,
  formatINR,
  calcQuoteTotals,
} from '../data/seedData.js';

const SERVICE_ICONS = {
  Trees,
  Layers,
  Factory,
  Handshake,
  Axe,
  Home,
  Rows3,
  LayoutPanelTop,
  Armchair,
  Hammer,
  Truck,
  Recycle,
  Network,
  Users,
  Clock,
  Leaf,
};
import { WoodTexture } from './WoodTexture.jsx';
import {
  StatusProgress,
  BottomSheet,
  EmptyState,
  VerifiedBadge,
  SampleBadge,
  StarRating,
  QuotePDFModal,
} from './UI.jsx';
import CalculatorModal from './CalculatorModal.jsx';
import ChatView from './ChatView.jsx';
import { Avatar, ProfilePicSheet } from './Avatar.jsx';

export default function BuyerApp() {
  const {
    state,
    setBuyerTab,
    switchRoleLive,
    toggleTheme,
    toggleWishlistProduct,
    toggleWishlistSupplier,
    trackProductView,
    sendEnquiry,
    postRequirement,
    requestRevision,
    acceptQuotation,
    rejectQuotation,
    addReview,
    updateBuyerProfile,
    addBuyerAddress,
    markAllNotifsRead,
    submitComplaint,
    replaySplash,
    setScreen,
    logout,
    deleteAccount,
    updateNotifPrefs,
    changeMobileNumber,
    resetDemo,
    toast,
  } = useWoodMart();

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [catalogMode, setCatalogMode] = useState('services'); // 'services' (default) | 'products'
  const [sortBy, setSortBy] = useState('popular');
  const [filterVerified, setFilterVerified] = useState(false);
  const [filterInStock, setFilterInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [enqFilter, setEnqFilter] = useState('all');

  // Modals / drill-downs
  const [activeProductId, setActiveProductId] = useState(null);
  const [activeSupplierId, setActiveSupplierId] = useState(null);
  const [activeEnquiryId, setActiveEnquiryId] = useState(null);
  const [chatTarget, setChatTarget] = useState(null); // { enquiryId, supplierId }
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [showPostReq, setShowPostReq] = useState(false);
  const [showCalc, setShowCalc] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [savedTab, setSavedTab] = useState('products');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showPicSheet, setShowPicSheet] = useState(false);
  const [showAddresses, setShowAddresses] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showNotifPrefs, setShowNotifPrefs] = useState(false);
  const [showChangeMobile, setShowChangeMobile] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [authGateReason, setAuthGateReason] = useState('send enquiries & save items');
  const [newMobile, setNewMobile] = useState(state.buyerProfile.mobile);
  const [newMobileErr, setNewMobileErr] = useState('');
  const [showVideoPreview, setShowVideoPreview] = useState(false);

  // Guest-buyer gate: allow browsing Home/Categories/Products/Calculator freely,
  // ask to Sign In or Register only when performing buying/account actions (never again once logged in).
  const requireBuyerAuth = (reason, action) => {
    if (state.buyerLoggedIn) {
      action?.();
      return true;
    }
    setAuthGateReason(reason || 'continue with this action');
    setShowAuthGate(true);
    return false;
  };
  const [revisionModal, setRevisionModal] = useState(null); // { enquiryId, supplierId }
  const [revisionNote, setRevisionNote] = useState('');
  const [pdfModal, setPdfModal] = useState(null); // { enquiry, supplier, quote }
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' });

  // Multi-supplier Enquiry Form
  const [enqForm, setEnqForm] = useState({
    title: '',
    productId: null,
    categoryId: 'cat-planks',
    species: 'CP Teak',
    grade: 'Grade A',
    quantity: '500',
    unit: 'CFT',
    dimensions: '6–8 ft × 4–8 in × 2 in',
    requiredBy: '2027-01-15',
    location: state.buyerProfile.city + ', ' + state.buyerProfile.state,
    notes: '',
    supplierIds: ['sup-a', 'sup-b', 'sup-c'],
    attachments: [],
  });
  const [enqErr, setEnqErr] = useState('');

  // Post Requirement Form
  const [reqForm, setReqForm] = useState({
    title: '',
    categoryId: 'cat-planks',
    species: '',
    quantity: '',
    unit: 'CFT',
    dimensions: '',
    expectedPrice: '',
    location: `${state.buyerProfile.city}, ${state.buyerProfile.state}`,
    requiredBy: '2027-01-30',
    notes: '',
  });
  const [reqErr, setReqErr] = useState('');

  // Profile Edit & Address & Support forms
  const [profForm, setProfForm] = useState({ ...state.buyerProfile });
  const [addrLabel, setAddrLabel] = useState('');
  const [addrLine, setAddrLine] = useState('');
  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpDetail, setCmpDetail] = useState('');

  const publishedProducts = useMemo(
    () => state.products.filter((p) => p.published),
    [state.products]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = publishedProducts.filter((p) => {
      const sup = state.suppliers.find((s) => s.id === p.supplierId);
      if (selectedCat !== 'all' && p.categoryId !== selectedCat) return false;
      if (filterVerified && !sup?.verified) return false;
      if (filterInStock && p.stock <= 0) return false;
      if (maxPrice && p.price > Number(maxPrice)) return false;
      if (q) {
        const hay = `${p.title} ${p.species} ${p.grade} ${sup?.name} ${sup?.city} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    else if (sortBy === 'newest') list = [...list].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    else list = [...list].sort((a, b) => b.views - a.views);
    return list;
  }, [publishedProducts, state.suppliers, selectedCat, filterVerified, filterInStock, maxPrice, search, sortBy]);

  const buyerNotifs = state.notifications.filter((n) => n.role === 'buyer');
  const unreadNotifs = buyerNotifs.filter((n) => !n.read).length;

  const activeProduct = state.products.find((p) => p.id === activeProductId);
  const activeSupplier = state.suppliers.find((s) => s.id === activeSupplierId);
  const activeEnquiry = state.enquiries.find((e) => e.id === activeEnquiryId);

  const openProduct = (id) => {
    trackProductView(id);
    setActiveProductId(id);
  };

  const openEnquiryPrefill = (product = null, supplierIds = ['sup-a', 'sup-b', 'sup-c']) => {
    if (!requireBuyerAuth('send enquiries to suppliers', () => {
      setEnqErr('');
      setEnqForm({
        title: product ? `${product.moq} ${product.unit} ${product.title}` : 'Bulk Teak Timber Enquiry',
        productId: product?.id || null,
        categoryId: product?.categoryId || 'cat-planks',
        species: product?.species || 'Premium CP Teak',
        grade: product?.grade || 'Grade A',
        quantity: String(product?.moq || 500),
        unit: product?.unit || 'CFT',
        dimensions: product?.dimensions || '6–8 ft × 4–8 in × 2 in',
        requiredBy: '2027-01-15',
        location: `${state.buyerProfile.city}, ${state.buyerProfile.state}`,
        notes: '',
        supplierIds: product ? Array.from(new Set([product.supplierId, ...supplierIds.slice(0, 2)])) : supplierIds,
        attachments: [],
      });
      setShowEnquiryForm(true);
    })) return;
  };

  const submitEnquiry = (e) => {
    e.preventDefault();
    if (!enqForm.title.trim() || !enqForm.quantity || Number(enqForm.quantity) <= 0) {
      setEnqErr('Please enter an enquiry title and positive quantity.');
      return;
    }
    if (enqForm.supplierIds.length === 0) {
      setEnqErr('Select at least one supplier to receive this enquiry.');
      return;
    }
    const newId = sendEnquiry(enqForm);
    setShowEnquiryForm(false);
    setActiveProductId(null);
    setBuyerTab('enquiries');
    setActiveEnquiryId(newId);
  };

  const submitRequirement = (e) => {
    e.preventDefault();
    if (!reqForm.title.trim() || !reqForm.species.trim() || !reqForm.quantity) {
      setReqErr('Title, wood species, and quantity are required.');
      return;
    }
    postRequirement(reqForm);
    setShowPostReq(false);
    setReqForm({
      title: '',
      categoryId: 'cat-planks',
      species: '',
      quantity: '',
      unit: 'CFT',
      dimensions: '',
      expectedPrice: '',
      location: `${state.buyerProfile.city}, ${state.buyerProfile.state}`,
      requiredBy: '2027-01-30',
      notes: '',
    });
    setReqErr('');
  };

  // Full-screen Chat thread view
  if (chatTarget) {
    return (
      <>
        <ChatView
          enquiryId={chatTarget.enquiryId}
          supplierId={chatTarget.supplierId}
          onBack={() => setChatTarget(null)}
          onOpenQuote={(eId) => {
            setChatTarget(null);
            setBuyerTab('enquiries');
            setActiveEnquiryId(eId);
          }}
        />
        <QuotePDFModal
          open={!!pdfModal}
          onClose={() => setPdfModal(null)}
          {...(pdfModal || {})}
          buyerName={state.buyerProfile.businessName || state.buyerProfile.name}
        />
      </>
    );
  }

  // Threads grouped for Buyer Messages tab
  const chatThreads = state.enquiries.flatMap((enq) =>
    enq.responses.map((resp) => {
      const sup = state.suppliers.find((s) => s.id === resp.supplierId);
      const msgs = state.messages.filter((m) => m.enquiryId === enq.id && m.supplierId === resp.supplierId);
      const last = msgs[msgs.length - 1];
      return { enq, resp, sup, last, count: msgs.length };
    })
  );

  // Build buyer enquiry comparison cards
  const renderEnquiryComparison = () => {
    if (!activeEnquiry) return null;
    const latestQuotes = activeEnquiry.responses
      .filter((r) => r.quotations.length > 0)
      .map((r) => ({
        supplierId: r.supplierId,
        quote: r.quotations[r.quotations.length - 1],
        totals: calcQuoteTotals(r.quotations[r.quotations.length - 1]),
      }));
    const lowestGrand = latestQuotes.length > 0 ? Math.min(...latestQuotes.map((x) => x.totals.grandTotal)) : null;

    return (
      <BottomSheet
        open={!!activeEnquiry}
        onClose={() => setActiveEnquiryId(null)}
        title="Compare Quotations"
        subtitle={activeEnquiry.title}
      >
        <div className="wm-card-muted mb-3">
          <div className="wm-between">
            <span className="text-xs fw-700">Enquiry Details</span>
            <SampleBadge text="GST Extra" />
          </div>
          <div className="wm-grid-2 mt-2" style={{ fontSize: 12 }}>
            <div><span className="text-muted">Qty:</span> <strong className="tabular">{activeEnquiry.quantity} {activeEnquiry.unit}</strong></div>
            <div><span className="text-muted">Req. by:</span> <strong>{activeEnquiry.requiredBy}</strong></div>
            <div><span className="text-muted">Grade:</span> <strong>{activeEnquiry.grade}</strong></div>
            <div><span className="text-muted">Location:</span> <strong>{activeEnquiry.location}</strong></div>
          </div>
          {activeEnquiry.notes && <p className="text-xs text-muted mt-2">{activeEnquiry.notes}</p>}
          {activeEnquiry.attachments?.length > 0 && (
            <div className="wm-row mt-2" style={{ gap: 6, flexWrap: 'wrap' }}>
              {activeEnquiry.attachments.map((f) => (
                <span key={f} className="wm-pill muted"><Paperclip size={10} /> {f}</span>
              ))}
            </div>
          )}
        </div>

        <div className="wm-between mb-2">
          <h4 style={{ fontSize: 14, fontWeight: 700 }}>
            Supplier Responses ({activeEnquiry.responses.length})
          </h4>
          <span className="text-xs text-muted">Per-supplier status</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {activeEnquiry.responses.map((resp) => {
            const sup = state.suppliers.find((s) => s.id === resp.supplierId);
            const latest = resp.quotations[resp.quotations.length - 1];
            const totals = latest ? calcQuoteTotals(latest) : null;
            const isLowest = totals && lowestGrand !== null && totals.grandTotal === lowestGrand && latestQuotes.length > 1;

            return (
              <div key={resp.supplierId} className={`wm-quote-compare-card ${isLowest ? 'lowest' : ''}`}>
                <div className="wm-between mb-2" style={{ alignItems: 'flex-start' }}>
                  <div style={{ minWidth: 0 }}>
                    <div className="wm-row" style={{ gap: 5, flexWrap: 'wrap' }}>
                      <span className="font-head fw-700" style={{ fontSize: 14 }}>{sup?.name}</span>
                      {sup?.verified && <VerifiedBadge />}
                      {isLowest && <span className="wm-pill amber">Lowest Total</span>}
                    </div>
                    <div className="wm-row text-xs text-muted mt-1" style={{ gap: 8 }}>
                      <span>{sup?.city}</span>
                      {sup && <StarRating value={sup.rating} count={sup.reviewCount} />}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="wm-btn wm-btn-outline wm-btn-sm"
                    style={{ minHeight: 32, padding: '4px 9px', fontSize: 11.5 }}
                    onClick={() => {
                      setActiveEnquiryId(null);
                      setChatTarget({ enquiryId: activeEnquiry.id, supplierId: resp.supplierId });
                    }}
                  >
                    <MessageSquare size={12} /> Chat
                  </button>
                </div>

                <StatusProgress status={resp.status} showTimeline />

                {latest && totals ? (
                  <div className="wm-card-muted mt-2" style={{ padding: 10 }}>
                    <div className="wm-between mb-1">
                      <span className="text-xs fw-700">
                        {latest.id} · Version v{latest.version}
                        {resp.quotations.length > 1 && <span className="text-subtle"> ({resp.quotations.length} versions)</span>}
                      </span>
                      <span className="text-xs text-subtle">Valid {latest.validDays}d · {latest.deliveryDays}</span>
                    </div>
                    <div className="wm-kv"><span className="k">Rate</span><span className="v tabular">{formatINR(latest.rate)} / {latest.unit}</span></div>
                    <div className="wm-kv"><span className="k">Material ({latest.quantity} {latest.unit})</span><span className="v tabular">{formatINR(totals.material)}</span></div>
                    <div className="wm-kv"><span className="k">Transport</span><span className="v tabular">{formatINR(totals.transport)}</span></div>
                    {totals.discount > 0 && (
                      <div className="wm-kv"><span className="k">Discount</span><span className="v tabular" style={{ color: 'var(--wm-success)' }}>− {formatINR(totals.discount)}</span></div>
                    )}
                    <div className="wm-divider" />
                    <div className="wm-kv"><span className="k">GST @ {totals.gstRate}% (Extra)</span><span className="v tabular">{formatINR(totals.gstAmount)}</span></div>
                    <div className="wm-kv" style={{ fontSize: 14 }}>
                      <span className="k fw-700">Total (Incl. GST)</span>
                      <span className="v tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(totals.grandTotal)}</span>
                    </div>
                    {latest.revisionNote && (
                      <div className="text-xs text-muted mt-1"><strong>Revision Note:</strong> {latest.revisionNote}</div>
                    )}

                    {/* Previous immutable versions indicator */}
                    {resp.quotations.length > 1 && (
                      <div className="mt-2" style={{ borderTop: '1px dashed var(--wm-border)', paddingTop: 6 }}>
                        <div className="text-xs text-subtle fw-600 mb-1">Earlier locked versions:</div>
                        {resp.quotations.slice(0, -1).map((oldQ) => (
                          <div key={oldQ.id} className="wm-between text-xs text-muted" style={{ padding: '2px 0' }}>
                            <span>v{oldQ.version} · {formatINR(oldQ.rate)}/{oldQ.unit} (+{formatINR(oldQ.transport)} tr.)</span>
                            <button type="button" className="wm-link-btn text-xs" onClick={() => setPdfModal({ enquiry: activeEnquiry, supplier: sup, quote: oldQ })}>
                              View PDF
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="wm-row mt-2" style={{ flexWrap: 'wrap', gap: 6 }}>
                      <button
                        type="button"
                        className="wm-btn wm-btn-outline wm-btn-sm"
                        onClick={() => setPdfModal({ enquiry: activeEnquiry, supplier: sup, quote: latest })}
                      >
                        <FileText size={12} /> PDF
                      </button>

                      {resp.status !== 'Accepted' && resp.status !== 'Rejected' && resp.status !== 'Closed' && (
                        <>
                          <button
                            type="button"
                            className="wm-btn wm-btn-primary wm-btn-sm"
                            style={{ flex: 1 }}
                            onClick={() => requireBuyerAuth('accept a quotation', () => acceptQuotation(activeEnquiry.id, resp.supplierId))}
                          >
                            <CheckCircle2 size={12} /> Accept
                          </button>
                          <button
                            type="button"
                            className="wm-btn wm-btn-amber wm-btn-sm"
                            onClick={() => requireBuyerAuth('request a quotation revision', () => {
                              setRevisionModal({ enquiryId: activeEnquiry.id, supplierId: resp.supplierId });
                              setRevisionNote('');
                            })}
                          >
                            Ask Revision
                          </button>
                          <button
                            type="button"
                            className="wm-btn wm-btn-danger wm-btn-sm"
                            onClick={() => requireBuyerAuth('reject a quotation', () => rejectQuotation(activeEnquiry.id, resp.supplierId, 'Preferred another supplier offer'))}
                          >
                            <XCircle size={12} />
                          </button>
                        </>
                      )}
                    </div>

                    {resp.status === 'Accepted' && (
                      <div className="wm-alert success mt-2">
                        <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                        <span>
                          <strong>Accepted!</strong> Note: Acceptance does not mean payment or delivery has occurred. Please arrange payment &amp; dispatch directly with {sup?.name}.
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-muted mt-2">
                    Awaiting quotation from {sup?.name}. You&apos;ll be notified when sent.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </BottomSheet>
    );
  };

  // HOME TAB
  const renderHome = () => {
    const featured = publishedProducts.filter((p) => p.featured);
    const recentViewed = state.recentlyViewedIds
      .map((id) => state.products.find((p) => p.id === id))
      .filter(Boolean);

    return (
      <div className="wm-scroll">
        {/* Forest Green Header */}
        <div className="wm-header">
          <div className="wm-header-row">
            <div className="wm-row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
              <Avatar
                src={state.buyerLoggedIn ? state.buyerProfile.avatar : null}
                name={state.buyerLoggedIn ? state.buyerProfile.name : 'Guest'}
                preset={state.buyerLoggedIn ? state.buyerProfile.avatarPreset : 'teak'}
                size={38}
                ringWidth={2}
                onEdit={() => setBuyerTab('profile')}
              />
              <div style={{ minWidth: 0 }}>
                <div className="text-xs" style={{ opacity: 0.85, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={11} /> {state.buyerLoggedIn ? `${state.buyerProfile.city}, MP` : 'Explore WoodMart'}
                </div>
                <h2 className="truncate" style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>
                  {state.buyerLoggedIn ? `Namaste, ${state.buyerProfile.name.split(' ')[0]}` : 'Namaste, Guest'}
                </h2>
              </div>
            </div>
            <div className="wm-row" style={{ gap: 6 }}>
              {!state.buyerLoggedIn ? (
                <button type="button" className="wm-role-pill" onClick={() => setScreen('role')}>
                  Sign In
                </button>
              ) : (
                <button type="button" className="wm-role-pill" onClick={switchRoleLive} title="Switch to Seller App">
                  <Repeat size={12} /> Seller
                </button>
              )}
              <button type="button" className="wm-header-btn" onClick={() => setShowNotifs(true)} aria-label="Notifications">
                <Bell size={17} />
                {unreadNotifs > 0 && <span className="wm-badge-dot">{unreadNotifs}</span>}
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="wm-row mt-3" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} color="var(--wm-text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                className="wm-input"
                style={{ minHeight: 42, paddingLeft: 38, background: 'var(--wm-card)', color: 'var(--wm-text)', border: 'none' }}
                placeholder="Search teak, plywood, sal, supplier..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') setBuyerTab('categories'); }}
              />
            </div>
            <button
              type="button"
              className="wm-header-btn"
              style={{ width: 42, height: 42 }}
              onClick={() => { setBuyerTab('categories'); setShowFilters(true); }}
              aria-label="Filters"
            >
              <SlidersHorizontal size={17} />
            </button>
          </div>
        </div>

        {/* Compact horizontal scrollable ALL-Categories bar right below the header nav */}
        <div
          className="wm-hscroll wm-cat-bar"
          aria-label="Quick category bar"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="wm-cat-bar-btn"
              onClick={() => { setSearch(''); setSelectedCat(cat.id); setBuyerTab('categories'); }}
            >
              {cat.short}
            </button>
          ))}
        </div>

        {/* Swipeable promotional banners */}
        <div className="wm-section" style={{ paddingRight: 0 }}>
          <div className="wm-hscroll" style={{ paddingRight: 14 }}>
            <div
              className="wood-tex wood-forest-panel"
              style={{ minWidth: 300, width: '88%', flexShrink: 0, borderRadius: 20, padding: 15, flexDirection: 'column', alignItems: 'flex-start', color: '#fff' }}
            >
              <div className="wm-between" style={{ width: '100%', marginBottom: 6, position: 'relative', zIndex: 2 }}>
                <span className="wm-pill" style={{ background: 'rgba(201,154,91,0.28)', color: '#f6e1bf', border: '1px solid rgba(201,154,91,0.5)' }}>
                  Active Comparison · Sample Data
                </span>
              </div>
              <div style={{ position: 'relative', zIndex: 2, width: '100%' }}>
                <h3 style={{ fontSize: 17, fontWeight: 800 }}>500 CFT Premium Teak Quotes</h3>
                <p className="text-xs mt-1" style={{ opacity: 0.9 }}>
                  3 suppliers quoted for Bhopal (req. 15 Jan). Lowest starts at <strong>₹2,350/CFT</strong>.
                </p>
                <div className="wm-row mt-3" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="wm-btn wm-btn-amber wm-btn-sm"
                    onClick={() => { setBuyerTab('enquiries'); setActiveEnquiryId('enq-bhopal-500'); }}
                  >
                    Compare Now <ChevronRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="wm-btn wm-btn-sm"
                    style={{ background: 'rgba(255,255,255,0.14)', color: '#fff', border: '1px solid rgba(255,255,255,0.24)' }}
                    onClick={() => requireBuyerAuth('post a buying requirement', () => setShowPostReq(true))}
                  >
                    <Plus size={13} /> Post Need
                  </button>
                </div>
              </div>
            </div>

            <div
              className="wood-tex wood-teak"
              style={{ minWidth: 270, width: '78%', flexShrink: 0, borderRadius: 20, padding: 15, flexDirection: 'column', alignItems: 'flex-start', color: '#fff' }}
            >
              <span className="wm-pill" style={{ background: 'rgba(41,28,14,0.45)', color: '#f7f1e8', marginBottom: 6, position: 'relative', zIndex: 2 }}>
                Seasonal Bulk Deals · Sample
              </span>
              <div style={{ position: 'relative', zIndex: 2 }}>
                <h3 style={{ fontSize: 17, fontWeight: 800 }}>Kiln-Dried Teak &amp; Sal Lots</h3>
                <p className="text-xs mt-1" style={{ opacity: 0.92 }}>
                  Send one enquiry to verified sawmills across MP &amp; compare GST-extra rates.
                </p>
                <button
                  type="button"
                  className="wm-btn wm-btn-sm mt-3"
                  style={{ background: '#f7f1e8', color: '#291c0e' }}
                  onClick={() => openEnquiryPrefill(null)}
                >
                  Send Bulk Enquiry <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick tools row */}
        <div className="wm-section">
          <div className="wm-grid-3">
            <button type="button" className="wm-card" style={{ padding: '10px 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={() => setShowCalc(true)}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-amber-soft)', color: 'var(--wm-teak)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Calculator size={17} /></div>
              <span className="text-xs fw-700">CFT Calc</span>
            </button>
            <button type="button" className="wm-card" style={{ padding: '10px 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={() => openEnquiryPrefill(null)}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-primary-soft)', color: 'var(--wm-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Send size={16} /></div>
              <span className="text-xs fw-700">Bulk Enquiry</span>
            </button>
            <button type="button" className="wm-card" style={{ padding: '10px 8px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }} onClick={() => setShowSaved(true)}>
              <div style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--wm-teak-soft)', color: 'var(--wm-teak)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Bookmark size={16} /></div>
              <span className="text-xs fw-700">Saved ({state.wishlistProductIds.length})</span>
            </button>
          </div>
        </div>

        {/* Services | Products tabbed section (Services open by default) */}
        <div className="wm-section">
          <div className="wm-section-head">
            <h3 className="wm-section-title">
              {catalogMode === 'services' ? 'Wood Services' : 'Timber Categories'}
            </h3>
            <button
              type="button"
              className="wm-link-btn"
              onClick={() => {
                setSearch('');
                setSelectedCat('all');
                setBuyerTab('categories');
              }}
            >
              See all <ChevronRight size={14} />
            </button>
          </div>

          {/* Two tabs above categories section — default Services */}
          <div className="wm-seg-tabs mb-3" role="tablist" aria-label="Browse Services or Products">
            <button
              type="button"
              role="tab"
              aria-selected={catalogMode === 'services'}
              className={`wm-seg-btn ${catalogMode === 'services' ? 'active' : ''}`}
              onClick={() => setCatalogMode('services')}
            >
              <Briefcase size={14} /> Services
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={catalogMode === 'products'}
              className={`wm-seg-btn ${catalogMode === 'products' ? 'active' : ''}`}
              onClick={() => setCatalogMode('products')}
            >
              <Package size={14} /> Products
            </button>
          </div>

          {catalogMode === 'services' ? (
            <div className="wm-hscroll" style={{ paddingRight: 14 }}>
              {WOOD_SERVICES.map((srv, idx) => {
                const SIcon = SERVICE_ICONS[srv.icon] || Trees;
                return (
                  <motion.button
                    key={srv.id}
                    type="button"
                    className="wm-service-card wm-service-hcard"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.24, delay: Math.min(idx * 0.03, 0.24) }}
                    onClick={() => {
                      setSearch('');
                      setSelectedCat(srv.catId);
                      setBuyerTab('categories');
                    }}
                  >
                    <div className={`wm-service-icon ${srv.tone}`}>
                      <SIcon size={19} strokeWidth={2} />
                    </div>
                    <div>
                      <div className="wm-service-title">{srv.name}</div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <div className="wm-hscroll wm-cat-hscroll">
              {CATEGORIES.map((cat, idx) => (
                <motion.button
                  key={cat.id}
                  type="button"
                  className={`wm-cat-featured-card wm-cat-home-card ${cat.img ? 'has-photo' : `wood-tex ${cat.tex}`}`}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.035, 0.28), ease: [0.22, 1, 0.36, 1] }}
                  onClick={() => {
                    setSearch('');
                    setSelectedCat(cat.id);
                    setBuyerTab('categories');
                  }}
                >
                  {cat.img && (
                    <img
                      src={cat.img}
                      alt=""
                      aria-hidden="true"
                      className="wm-cat-photo-right"
                      loading="lazy"
                    />
                  )}
                  <div className="wm-cat-top-left">
                    <div className="wm-cat-heading">{cat.name}</div>
                    <span className="wm-cat-count">{cat.count} products</span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>

        {/* Featured Products Spotlight — Premium.jpg hero + 2 more featured cards + Explore More */}
        {featured[0] && (
          <div className="wm-section">
            <div className="wm-section-head">
              <h3 className="wm-section-title">Featured Products</h3>
              <button
                type="button"
                className="wm-link-btn"
                onClick={() => { setSearch(''); setSelectedCat('all'); setCatalogMode('products'); setBuyerTab('categories'); }}
              >
                Explore More <ChevronRight size={14} />
              </button>
            </div>

            {/* Hero Featured Card using Premium.jpg */}
            <div
              className="wm-card"
              style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
              onClick={() => openProduct(featured[0].id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && openProduct(featured[0].id)}
            >
              <WoodTexture
                tex={featured[0].tex}
                img={featured[0].img}
                height={172}
                radius={0}
                badge={<span className="wm-pill amber">Premium · Featured</span>}
                label={featured[0].title}
                sublabel={`${featured[0].species} · MOQ ${featured[0].moq} ${featured[0].unit}`}
              />
              <div className="wm-between" style={{ padding: '12px 14px' }}>
                <div>
                  <div className="font-head fw-700 tabular" style={{ fontSize: 18, color: 'var(--wm-primary)' }}>
                    {formatINR(featured[0].price)} <span className="text-xs text-muted fw-600">/ {featured[0].unit}</span>
                  </div>
                  <div className="text-xs text-muted">GST 18% extra · Stock: {featured[0].stock} {featured[0].unit}</div>
                </div>
                <button
                  type="button"
                  className="wm-btn wm-btn-primary wm-btn-sm"
                  onClick={(e) => { e.stopPropagation(); openEnquiryPrefill(featured[0]); }}
                >
                  Enquire
                </button>
              </div>
            </div>

            {/* 2 Additional Featured Product Cards */}
            {featured.length > 1 && (
              <div className="wm-grid-2 mt-3">
                {featured.slice(1, 3).map((p) => {
                  const sup = state.suppliers.find((s) => s.id === p.supplierId);
                  return (
                    <div
                      key={p.id}
                      className="wm-card"
                      style={{ padding: 8, cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
                      onClick={() => openProduct(p.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && openProduct(p.id)}
                    >
                      <div>
                        <WoodTexture
                          tex={p.tex}
                          img={p.img}
                          height={96}
                          radius={12}
                          badge={<span className="wm-pill amber" style={{ fontSize: 9, padding: '2px 6px' }}>Featured</span>}
                        />
                        <div className="font-head fw-700 line-clamp-2 mt-2" style={{ fontSize: 12.5, lineHeight: 1.24 }}>
                          {p.title}
                        </div>
                        <div className="text-xs text-subtle truncate mt-1">{sup?.city} · MOQ {p.moq}</div>
                      </div>
                      <div className="wm-between mt-2">
                        <div className="font-head fw-700 tabular" style={{ fontSize: 13.5, color: 'var(--wm-primary)' }}>
                          {formatINR(p.price)}<span className="text-xs text-muted fw-600">/{p.unit}</span>
                        </div>
                        <button
                          type="button"
                          className="wm-btn wm-btn-soft wm-btn-sm"
                          style={{ minHeight: 28, padding: '2px 8px', fontSize: 10.5 }}
                          onClick={(e) => { e.stopPropagation(); openEnquiryPrefill(p); }}
                        >
                          Enquire
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              className="wm-btn wm-btn-outline wm-btn-sm wm-btn-full mt-3"
              onClick={() => { setSearch(''); setSelectedCat('all'); setCatalogMode('products'); setBuyerTab('categories'); }}
            >
              Explore More Products <ChevronRight size={14} />
            </button>
          </div>
        )}

        {/* Nearby & Verified Suppliers */}
        <div className="wm-section">
          <div className="wm-section-head">
            <h3 className="wm-section-title">Nearby &amp; Verified Suppliers</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.suppliers.slice(0, 3).map((sup) => (
              <button
                key={sup.id}
                type="button"
                className="wm-card"
                style={{ width: '100%', textAlign: 'left', padding: 12 }}
                onClick={() => setActiveSupplierId(sup.id)}
              >
                <div className="wm-between">
                  <div style={{ minWidth: 0 }}>
                    <div className="wm-row" style={{ gap: 6 }}>
                      <span className="font-head fw-700 truncate" style={{ fontSize: 14 }}>{sup.name}</span>
                      {sup.verified && <VerifiedBadge />}
                    </div>
                    <div className="text-xs text-muted mt-1">{sup.type} · {sup.city} · {sup.years} yrs</div>
                  </div>
                  <StarRating value={sup.rating} count={sup.reviewCount} />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recently Viewed */}
        {recentViewed.length > 0 && (
          <div className="wm-section">
            <div className="wm-section-head">
              <h3 className="wm-section-title">Recently Viewed</h3>
            </div>
            <div className="wm-hscroll">
              {recentViewed.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openProduct(p.id)}
                  className="wm-card"
                  style={{ width: 132, flexShrink: 0, padding: 8, textAlign: 'left' }}
                >
                  <WoodTexture tex={p.tex} img={p.img} height={58} radius={10} />
                  <div className="text-xs fw-700 truncate mt-1">{p.title}</div>
                  <div className="text-xs fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(p.price)}/{p.unit}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // CATEGORIES / CATALOGUE TAB
  const renderCategories = () => {
    const activeCatObj = CATEGORIES.find((c) => c.id === selectedCat);
    const showingAllCategories = selectedCat === 'all' && !search.trim() && !filterVerified && !filterInStock && !maxPrice;

    return (
      <div className="wm-scroll">
        <div className="wm-header">
          <div className="wm-header-row">
            <div className="wm-row" style={{ gap: 8, minWidth: 0, flex: 1 }}>
              <button
                type="button"
                className="wm-header-btn"
                style={{ width: 34, height: 34 }}
                onClick={() => {
                  if (activeCatObj) setSelectedCat('all');
                  else setBuyerTab('home');
                }}
                aria-label={activeCatObj ? 'Back to all categories' : 'Back to home'}
              >
                <ArrowLeft size={16} />
              </button>
              <div style={{ minWidth: 0 }}>
                <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>
                  {activeCatObj ? activeCatObj.name : catalogMode === 'services' ? 'Wood Services' : 'Product Categories'}
                </h2>
                {activeCatObj && (
                  <div className="text-xs" style={{ opacity: 0.82 }}>
                    {filteredProducts.length} listed · {activeCatObj.count} catalogue items
                  </div>
                )}
              </div>
            </div>
            <button type="button" className="wm-header-btn" onClick={() => setShowFilters(true)} aria-label="Open filters">
              <SlidersHorizontal size={16} />
            </button>
          </div>
          <div style={{ position: 'relative', marginTop: 10 }}>
            <Search size={15} color="var(--wm-text-muted)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              className="wm-input"
              style={{ minHeight: 40, paddingLeft: 36, background: 'var(--wm-card)', color: 'var(--wm-text)', border: 'none' }}
              placeholder={activeCatObj ? `Search in ${activeCatObj.short}...` : 'Search species, grade, supplier, city...'}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Services | Products tabbed section (default: Services) */}
        {showingAllCategories ? (
          <div className="wm-section">
            <div className="wm-seg-tabs mb-3" role="tablist" aria-label="Services or Products">
              <button
                type="button"
                role="tab"
                aria-selected={catalogMode === 'services'}
                className={`wm-seg-btn ${catalogMode === 'services' ? 'active' : ''}`}
                onClick={() => setCatalogMode('services')}
              >
                <Briefcase size={14} /> Services ({WOOD_SERVICES.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={catalogMode === 'products'}
                className={`wm-seg-btn ${catalogMode === 'products' ? 'active' : ''}`}
                onClick={() => setCatalogMode('products')}
              >
                <Package size={14} /> Products ({CATEGORIES.length})
              </button>
            </div>

            {catalogMode === 'services' ? (
              <>
                <div className="wm-section-head">
                  <h3 className="wm-section-title">A Complete Wood Platform</h3>
                  <span className="text-xs text-muted">12 services</span>
                </div>
                <div className="wm-service-grid">
                  {WOOD_SERVICES.map((srv, idx) => {
                    const SIcon = SERVICE_ICONS[srv.icon] || Trees;
                    return (
                      <motion.button
                        key={srv.id}
                        type="button"
                        className="wm-service-card"
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.26, delay: Math.min(idx * 0.025, 0.24) }}
                        onClick={() => setSelectedCat(srv.catId)}
                      >
                        <div className={`wm-service-icon ${srv.tone}`}>
                          <SIcon size={20} strokeWidth={2} />
                        </div>
                        <div>
                          <div className="wm-service-title">{srv.name}</div>
                          <div className="wm-service-sub">{srv.desc}</div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Key Benefits strip matching the infographic */}
                <div className="wm-benefits-card mt-3">
                  <div className="wm-between mb-2">
                    <span className="wm-pill success">Key Benefits</span>
                    <span className="text-xs text-muted fw-600">One Platform</span>
                  </div>
                  <div className="wm-grid-2" style={{ gap: 8 }}>
                    {PLATFORM_BENEFITS.map((b) => {
                      const BIcon = SERVICE_ICONS[b.icon] || Leaf;
                      return (
                        <div key={b.id} className="wm-row" style={{ gap: 7, alignItems: 'flex-start' }}>
                          <div style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--wm-primary-soft)', color: 'var(--wm-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <BIcon size={13} />
                          </div>
                          <span className="text-xs fw-600" style={{ lineHeight: 1.25 }}>{b.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="wm-section-head">
                  <h3 className="wm-section-title">All Categories ({CATEGORIES.length})</h3>
                  <span className="text-xs text-muted">Tap to explore</span>
                </div>
                <div className="wm-cat-stack">
                  {CATEGORIES.map((cat, idx) => {
                    const liveCount = publishedProducts.filter((p) => p.categoryId === cat.id).length;
                    return (
                      <motion.button
                        key={cat.id}
                        type="button"
                        className={`wm-cat-featured-card wm-cat-list-card ${cat.img ? 'has-photo' : `wood-tex ${cat.tex}`}`}
                        initial={{ opacity: 0, y: 14, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.28), ease: [0.22, 1, 0.36, 1] }}
                        onClick={() => setSelectedCat(cat.id)}
                      >
                        {cat.img && (
                          <img
                            src={cat.img}
                            alt=""
                            aria-hidden="true"
                            className="wm-cat-photo-right"
                            loading="lazy"
                          />
                        )}
                        <div className="wm-cat-top-left">
                          <div className="wm-cat-heading">{cat.name}</div>
                        </div>
                        <div className="wm-cat-bottom">
                          <span className="wm-cat-count">{cat.count} items</span>
                          {liveCount > 0 && (
                            <span className="wm-cat-live">{liveCount} live</span>
                          )}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            {/* Selected Category Featured Banner */}
            {activeCatObj && (
              <div className="wm-section">
                <div className={`wm-cat-featured-card wm-cat-hero ${activeCatObj.img ? 'has-photo' : `wood-tex ${activeCatObj.tex}`}`}>
                  {activeCatObj.img && (
                    <img
                      src={activeCatObj.img}
                      alt=""
                      aria-hidden="true"
                      className="wm-cat-photo-right"
                    />
                  )}
                  <div className="wm-cat-top-left">
                    <div className="wm-cat-heading lg">{activeCatObj.name}</div>
                    <div className="wm-cat-count-row">
                      <span className="wm-cat-count">{activeCatObj.count} items</span>
                      <span className="wm-cat-live">{filteredProducts.length} showing</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="wm-section">
              <div className="wm-between">
                <button
                  type="button"
                  className="wm-link-btn text-xs"
                  onClick={() => { setSelectedCat('all'); setSearch(''); setFilterVerified(false); setFilterInStock(false); setMaxPrice(''); }}
                >
                  <ArrowLeft size={13} /> All Categories
                </button>
                <select
                  className="wm-select"
                  style={{ minHeight: 32, width: 'auto', padding: '4px 10px', fontSize: 11.5 }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="newest">Newest First</option>
                </select>
              </div>
            </div>

            <div className="wm-section">
              {activeCatObj && (() => {
                const catSupplierIds = new Set(filteredProducts.map((p) => p.supplierId));
                const catProviders = state.suppliers.filter((s) => catSupplierIds.has(s.id));
                if (catProviders.length === 0) return null;
                return (
                  <div className="mb-3">
                    <div className="wm-between mb-2">
                      <span className="text-xs fw-700 text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Verified Providers ({catProviders.length})
                      </span>
                      <SampleBadge />
                    </div>
                    <div className="wm-hscroll">
                      {catProviders.map((prov) => (
                        <button
                          key={prov.id}
                          type="button"
                          className="wm-card"
                          style={{ width: 206, flexShrink: 0, textAlign: 'left', padding: 10 }}
                          onClick={() => setActiveSupplierId(prov.id)}
                        >
                          <div className="wm-between" style={{ gap: 6 }}>
                            <span className="wm-pill amber" style={{ fontSize: 9.5, padding: '2px 7px' }}>
                              {prov.roleTag || prov.type}
                            </span>
                            <StarRating value={prov.rating} />
                          </div>
                          <div className="font-head fw-700 truncate mt-2" style={{ fontSize: 13 }}>{prov.name}</div>
                          <div className="text-xs text-muted truncate mt-1">{prov.city} · {prov.years} yrs</div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {filteredProducts.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No matching timber found"
                  description="Try clearing filters or post a custom requirement for suppliers."
                  actionLabel="All Categories"
                  onAction={() => { setSearch(''); setSelectedCat('all'); setFilterVerified(false); setFilterInStock(false); setMaxPrice(''); }}
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {filteredProducts.map((p) => {
                    const sup = state.suppliers.find((s) => s.id === p.supplierId);
                    const saved = state.wishlistProductIds.includes(p.id);
                    return (
                      <div key={p.id} className="wm-card" style={{ padding: 10, display: 'flex', gap: 10, cursor: 'pointer' }} onClick={() => openProduct(p.id)}>
                        <div style={{ width: 92, flexShrink: 0 }}>
                          <WoodTexture tex={p.tex} img={p.img} height={92} radius={12} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <div>
                            <div className="wm-between" style={{ alignItems: 'flex-start', gap: 4 }}>
                              <div className="font-head fw-700 line-clamp-2" style={{ fontSize: 13.5, lineHeight: 1.25 }}>{p.title}</div>
                              <button type="button" onClick={(e) => { e.stopPropagation(); requireBuyerAuth('save items to your wishlist', () => toggleWishlistProduct(p.id)); }} style={{ border: 'none', background: 'transparent', padding: 2, color: saved ? 'var(--wm-teak)' : 'var(--wm-text-subtle)' }} aria-label="Save">
                                <Heart size={15} fill={saved ? '#C99A5B' : 'none'} />
                              </button>
                            </div>
                            <div className="text-xs text-muted truncate mt-1">{p.grade} · {sup?.city}</div>
                          </div>
                          <div className="wm-between mt-1">
                            <div>
                              <div className="font-head fw-700 tabular" style={{ fontSize: 15, color: 'var(--wm-primary)' }}>
                                {formatINR(p.price)}<span className="text-xs text-muted fw-600">/{p.unit}</span>
                              </div>
                              <span className={`wm-pill ${p.stock === 0 ? 'danger' : p.stock <= p.lowStockAt ? 'warning' : 'success'}`} style={{ marginTop: 2 }}>
                                {p.stock === 0 ? 'Out of stock' : p.stock <= p.lowStockAt ? 'Low stock' : 'In stock'}
                              </span>
                            </div>
                            <button type="button" className="wm-btn wm-btn-primary wm-btn-sm" style={{ minHeight: 32 }} onClick={(e) => { e.stopPropagation(); openEnquiryPrefill(p); }}>
                              Enquire
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  // ENQUIRIES TAB
  const renderEnquiries = () => {
    const filtered = state.enquiries.filter((e) => {
      if (enqFilter === 'all') return true;
      return e.responses.some((r) => r.status === enqFilter);
    });

    return (
      <div className="wm-scroll">
        <div className="wm-header">
          <div className="wm-header-row">
            <div className="wm-row" style={{ gap: 8, minWidth: 0, flex: 1 }}>
              <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={() => setBuyerTab('home')} aria-label="Back to home">
                <ArrowLeft size={16} />
              </button>
              <div style={{ minWidth: 0 }}>
                <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>My Enquiries &amp; Quotes</h2>
                <div className="text-xs" style={{ opacity: 0.85 }}>{state.enquiries.length} enquiries · GST shown extra</div>
              </div>
            </div>
            <button type="button" className="wm-btn wm-btn-amber wm-btn-sm" style={{ minHeight: 34 }} onClick={() => openEnquiryPrefill(null)}>
              <Plus size={14} /> New
            </button>
          </div>
        </div>

        <div className="wm-section">
          <div className="wm-hscroll">
            {['all', 'Quotation Sent', 'Negotiation', 'Revised Quotation', 'Accepted', 'New'].map((f) => (
              <button key={f} type="button" className={`wm-chip ${enqFilter === f ? 'active' : ''}`} onClick={() => setEnqFilter(f)}>
                {f === 'all' ? 'All' : f}
              </button>
            ))}
          </div>
        </div>

        <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No enquiries match this filter"
              description="Send a multi-supplier enquiry or post a timber requirement."
              actionLabel="Send Enquiry"
              onAction={() => openEnquiryPrefill(null)}
            />
          ) : (
            filtered.map((enq) => {
              const quoteCount = enq.responses.filter((r) => r.quotations.length > 0).length;
              return (
                <div key={enq.id} className="wm-card" onClick={() => setActiveEnquiryId(enq.id)} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setActiveEnquiryId(enq.id)}>
                  <div className="wm-between mb-1">
                    <h4 style={{ fontSize: 14.5, fontWeight: 700 }}>{enq.title}</h4>
                    <span className="wm-pill primary tabular">{quoteCount}/{enq.responses.length} quoted</span>
                  </div>
                  <div className="text-xs text-muted mb-2">
                    {enq.quantity} {enq.unit} · {enq.location} · Req. {enq.requiredBy}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {enq.responses.map((r) => {
                      const sup = state.suppliers.find((s) => s.id === r.supplierId);
                      const lastQ = r.quotations[r.quotations.length - 1];
                      return (
                        <div key={r.supplierId} className="wm-card-muted" style={{ padding: '8px 10px' }}>
                          <div className="wm-between mb-1">
                            <span className="text-xs fw-700">{sup?.name}</span>
                            {lastQ && (
                              <span className="text-xs fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>
                                {formatINR(lastQ.rate)}/{lastQ.unit} (v{lastQ.version})
                              </span>
                            )}
                          </div>
                          <StatusProgress status={r.status} compact />
                        </div>
                      );
                    })}
                  </div>
                  <div className="wm-between mt-2">
                    <span className="text-xs text-subtle">Posted {enq.createdAt}</span>
                    <span className="wm-link-btn text-xs">Compare &amp; Manage <ChevronRight size={13} /></span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Posted Buyer Requirements summary */}
        <div className="wm-section">
          <div className="wm-section-head">
            <h3 className="wm-section-title">Posted Requirements ({state.requirements.length})</h3>
            <button type="button" className="wm-link-btn" onClick={() => setShowPostReq(true)}><Plus size={13} /> Post</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {state.requirements.map((req) => (
              <div key={req.id} className="wm-card" style={{ padding: 12 }}>
                <div className="wm-between">
                  <div className="fw-700" style={{ fontSize: 13.5 }}>{req.title}</div>
                  <span className="wm-pill amber">{req.quotedBy.length} replies</span>
                </div>
                <div className="text-xs text-muted mt-1">{req.quantity} {req.unit} · {req.location} · Target: {req.expectedPrice || 'Open'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // MESSAGES TAB
  const renderMessages = () => (
    <div className="wm-scroll">
      <div className="wm-header">
        <div className="wm-header-row">
          <div className="wm-row" style={{ gap: 8, minWidth: 0, flex: 1 }}>
            <button type="button" className="wm-header-btn" style={{ width: 34, height: 34 }} onClick={() => setBuyerTab('home')} aria-label="Back to home">
              <ArrowLeft size={16} />
            </button>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Messages</h2>
              <div className="text-xs" style={{ opacity: 0.85 }}>One-to-one enquiry chats with suppliers</div>
            </div>
          </div>
        </div>
      </div>
      <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {chatThreads.length === 0 ? (
          <EmptyState icon={MessageSquare} title="No conversations yet" description="Start chatting once you send an enquiry." />
        ) : (
          chatThreads.map(({ enq, resp, sup, last }) => (
            <button
              key={`${enq.id}-${resp.supplierId}`}
              type="button"
              className="wm-card"
              style={{ width: '100%', textAlign: 'left', padding: 12 }}
              onClick={() => setChatTarget({ enquiryId: enq.id, supplierId: resp.supplierId })}
            >
              <div className="wm-between">
                <div className="wm-row" style={{ gap: 6, minWidth: 0 }}>
                  <span className="font-head fw-700 truncate" style={{ fontSize: 14 }}>{sup?.name}</span>
                  {sup?.verified && <VerifiedBadge />}
                </div>
                <span className="text-xs text-subtle">{last?.time || ''}</span>
              </div>
              <div className="text-xs fw-600 mt-1" style={{ color: 'var(--wm-primary)' }}>{enq.title}</div>
              <div className="wm-between mt-1">
                <span className="text-xs text-muted truncate" style={{ flex: 1 }}>{last?.text || 'No messages yet'}</span>
                <span className="wm-pill muted" style={{ fontSize: 9.5 }}>{resp.status}</span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );

  // PROFILE TAB
  const renderProfile = () => {
    const totalQuotes = state.enquiries.reduce(
      (sum, e) => sum + e.responses.filter((r) => r.quotations.length > 0).length,
      0
    );
    return (
      <div className="wm-scroll">
        <div className="wm-header">
          <div className="wm-header-row" style={{ alignItems: 'flex-start' }}>
            <div className="wm-row" style={{ gap: 10, minWidth: 0, flex: 1, alignItems: 'flex-start' }}>
              <button type="button" className="wm-header-btn" style={{ width: 34, height: 34, marginTop: 2 }} onClick={() => setBuyerTab('home')} aria-label="Back to home">
                <ArrowLeft size={16} />
              </button>
              <Avatar
                src={state.buyerLoggedIn ? state.buyerProfile.avatar : null}
                name={state.buyerLoggedIn ? state.buyerProfile.name : 'Guest'}
                preset={state.buyerLoggedIn ? state.buyerProfile.avatarPreset : 'teak'}
                size={58}
                ringWidth={2.5}
                borderColor="#e1d4c2"
                showEdit={state.buyerLoggedIn}
                onEdit={() => requireBuyerAuth('update your profile photo', () => setShowPicSheet(true))}
              />
              <div style={{ minWidth: 0 }}>
                <h2 className="truncate" style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>
                  {state.buyerLoggedIn ? state.buyerProfile.name : 'Guest Buyer'}
                </h2>
                <div className="text-xs truncate mt-1" style={{ opacity: 0.88 }}>
                  {state.buyerLoggedIn ? (state.buyerProfile.businessName || state.buyerProfile.buyerType) : 'Exploring WoodMart without login'}
                </div>
                {state.buyerLoggedIn ? (
                  <>
                    <div className="text-xs tabular" style={{ opacity: 0.8 }}>+91 {state.buyerProfile.mobile}</div>
                    <button
                      type="button"
                      className="wm-link-btn text-xs mt-1"
                      style={{ color: '#e1d4c2', padding: 0 }}
                      onClick={() => setShowPicSheet(true)}
                    >
                      {state.buyerProfile.avatar ? 'Change profile photo' : '+ Add profile photo'}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="wm-btn wm-btn-amber wm-btn-sm mt-2"
                    style={{ minHeight: 30, padding: '4px 12px', fontSize: 11.5 }}
                    onClick={() => setScreen('role')}
                  >
                    Sign In / Register
                  </button>
                )}
              </div>
            </div>
            <button type="button" className="wm-header-btn" onClick={toggleTheme} aria-label="Toggle theme">
              {state.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
          {state.buyerLoggedIn && (
            <div className="wm-row mt-3" style={{ gap: 8, position: 'relative', zIndex: 1 }}>
              <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
                {state.enquiries.length} Enquiries
              </span>
              <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
                {totalQuotes} Quotations
              </span>
              <span className="wm-pill" style={{ background: 'rgba(225,212,194,0.18)', color: '#f7f1e8' }}>
                {state.wishlistProductIds.length} Saved
              </span>
            </div>
          )}
        </div>

        {state.buyerLoggedIn ? (
          <div className="wm-section">
            <div className="wm-card">
              <div className="wm-kv"><span className="k">City / State</span><span className="v">{state.buyerProfile.city}, {state.buyerProfile.state}</span></div>
              <div className="wm-kv"><span className="k">GSTIN</span><span className="v tabular">{state.buyerProfile.gstNumber || 'Not added'}</span></div>
              <div className="wm-kv"><span className="k">Email</span><span className="v">{state.buyerProfile.email || 'Not added'}</span></div>
              <button type="button" className="wm-btn wm-btn-soft wm-btn-sm wm-btn-full mt-2" onClick={() => { setProfForm({ ...state.buyerProfile }); setShowEditProfile(true); }}>
                <Edit3 size={14} /> Edit Profile
              </button>
            </div>
          </div>
        ) : (
          <div className="wm-section">
            <div className="wm-card">
              <h4 style={{ fontSize: 15, fontWeight: 700 }}>Unlock Enquiries &amp; Quotes</h4>
              <p className="text-xs text-muted mt-1 mb-3" style={{ lineHeight: 1.5 }}>
                Sign in or register as a Buyer to send multi-supplier enquiries, chat, save timber items, and compare quotations.
              </p>
              <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => setScreen('profile-setup', 'buyer')}>
                Register New Buyer Account
              </button>
              <button type="button" className="wm-btn wm-btn-outline wm-btn-full mt-2" onClick={() => setScreen('phone', 'buyer')}>
                Already registered? Sign In
              </button>
            </div>
          </div>
        )}

        <div className="wm-section" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { icon: Calculator, label: 'CFT & Wood Unit Calculator', sub: 'CFT, CMT, Sq.ft, Sq.m & cost', onClick: () => setShowCalc(true) },
            { icon: Bookmark, label: `Saved Items (${state.wishlistProductIds.length} products, ${state.wishlistSupplierIds.length} suppliers)`, sub: 'Wishlist & recently viewed', onClick: () => setShowSaved(true) },
            { icon: MapPin, label: `Saved Addresses (${state.buyerProfile.addresses.length})`, sub: 'Manage factory & yard locations', onClick: () => setShowAddresses(true) },
            { icon: Phone, label: 'Change Mobile Number', sub: `+91 ${state.buyerProfile.mobile}`, onClick: () => { setNewMobile(state.buyerProfile.mobile); setNewMobileErr(''); setShowChangeMobile(true); } },
            { icon: Bell, label: 'Notification Preferences', sub: 'Enquiry, quote & chat alerts', onClick: () => setShowNotifPrefs(true) },
            { icon: HelpCircle, label: 'Help, Support & Complaints', sub: `${state.complaints.length} open tickets`, onClick: () => setShowSupport(true) },
            { icon: Repeat, label: 'Switch to Seller App', sub: 'View live leads in Bhopal Timber Corp', onClick: switchRoleLive },
            { icon: RotateCcw, label: 'Replay Splash & Reset Demo', sub: 'Restore Bhopal 500 CFT scenario', onClick: () => { resetDemo(); replaySplash(); } },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.label} type="button" className="wm-card" style={{ width: '100%', textAlign: 'left', padding: 12 }} onClick={item.onClick}>
                <div className="wm-between">
                  <div className="wm-row" style={{ gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 11, background: 'var(--wm-primary-soft)', color: 'var(--wm-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon size={17} />
                    </div>
                    <div>
                      <div className="text-sm fw-700">{item.label}</div>
                      <div className="text-xs text-muted">{item.sub}</div>
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--wm-text-subtle)" />
                </div>
              </button>
            );
          })}

          <div className="wm-grid-2 mt-1">
            {state.buyerLoggedIn ? (
              <>
                <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={logout}>
                  <LogOut size={15} /> Log Out
                </button>
                <button type="button" className="wm-btn wm-btn-danger wm-btn-sm" onClick={() => setShowDeleteConfirm(true)}>
                  <XCircle size={15} /> Delete Account
                </button>
              </>
            ) : (
              <button
                type="button"
                className="wm-btn wm-btn-primary wm-btn-full"
                style={{ gridColumn: '1 / -1' }}
                onClick={() => setScreen('role')}
              >
                Sign In / Register Buyer Account
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'categories', label: 'Services', icon: Briefcase },
    { id: 'enquiries', label: 'Enquiries', icon: ClipboardList, badge: state.enquiries.length },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <>
      <div className="wm-app-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={state.buyerTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
          >
            {state.buyerTab === 'home' && renderHome()}
            {state.buyerTab === 'categories' && renderCategories()}
            {state.buyerTab === 'enquiries' && renderEnquiries()}
            {state.buyerTab === 'messages' && renderMessages()}
            {state.buyerTab === 'profile' && renderProfile()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <nav className="wm-bottom-nav" aria-label="Buyer navigation">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = state.buyerTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              className={`wm-nav-item ${active ? 'active' : ''}`}
              onClick={() => {
                if (t.id === 'categories' && state.buyerTab === 'categories' && selectedCat !== 'all') {
                  setSelectedCat('all');
                  setSearch('');
                } else if (t.id === 'categories' && state.buyerTab !== 'categories') {
                  setSelectedCat('all');
                }
                setBuyerTab(t.id);
              }}
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <motion.div
                  layoutId="buyerNavPill"
                  className="wm-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="wm-nav-icon-wrap">
                <Icon size={20} strokeWidth={active ? 2.4 : 1.9} />
                {t.badge > 0 && <span className="wm-nav-badge">{t.badge}</span>}
              </span>
              <span className="wm-nav-label">{t.label}</span>
            </button>
          );
        })}
      </nav>

      {/* FILTER SHEET */}
      <BottomSheet open={showFilters} onClose={() => setShowFilters(false)} title="Filter Timber Products">
        <div className="wm-field">
          <label className="wm-label" htmlFor="flt-price">Max Price (₹ per unit)</label>
          <input id="flt-price" className="wm-input tabular" type="number" placeholder="e.g. 2500" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        </div>
        <label className="wm-row wm-card-muted mb-2" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={filterVerified} onChange={(e) => setFilterVerified(e.target.checked)} />
          <span className="text-sm fw-600">Verified suppliers only</span>
        </label>
        <label className="wm-row wm-card-muted mb-3" style={{ cursor: 'pointer' }}>
          <input type="checkbox" checked={filterInStock} onChange={(e) => setFilterInStock(e.target.checked)} />
          <span className="text-sm fw-600">In-stock items only</span>
        </label>
        <div className="wm-grid-2">
          <button type="button" className="wm-btn wm-btn-outline" onClick={() => { setFilterVerified(false); setFilterInStock(false); setMaxPrice(''); setSelectedCat('all'); }}>
            Clear All
          </button>
          <button type="button" className="wm-btn wm-btn-primary" onClick={() => setShowFilters(false)}>
            Apply ({filteredProducts.length})
          </button>
        </div>
      </BottomSheet>

      {/* PRODUCT DETAILS SHEET */}
      <BottomSheet
        open={!!activeProduct}
        onClose={() => setActiveProductId(null)}
        title={activeProduct?.title}
        subtitle={activeProduct ? `${activeProduct.species} · ${activeProduct.grade}` : ''}
        footer={
          activeProduct && (
            <>
              <button
                type="button"
                className="wm-icon-btn"
                style={{ width: 44, height: 44 }}
                onClick={() => toggleWishlistProduct(activeProduct.id)}
                aria-label="Toggle wishlist"
              >
                <Heart size={18} fill={state.wishlistProductIds.includes(activeProduct.id) ? '#C99A5B' : 'none'} color={state.wishlistProductIds.includes(activeProduct.id) ? '#8A562D' : undefined} />
              </button>
              <button
                type="button"
                className="wm-btn wm-btn-outline"
                onClick={() => requireBuyerAuth('chat with suppliers', () => {
                  const matchEnq = state.enquiries.find((e) => e.responses.some((r) => r.supplierId === activeProduct.supplierId));
                  if (matchEnq) {
                    setActiveProductId(null);
                    setChatTarget({ enquiryId: matchEnq.id, supplierId: activeProduct.supplierId });
                  } else {
                    openEnquiryPrefill(activeProduct, [activeProduct.supplierId]);
                  }
                })}
              >
                <MessageSquare size={15} /> Chat
              </button>
              <button
                type="button"
                className="wm-btn wm-btn-primary"
                style={{ flex: 1 }}
                onClick={() => openEnquiryPrefill(activeProduct)}
              >
                <Send size={15} /> Enquire
              </button>
            </>
          )
        }
      >
        {activeProduct && (() => {
          const sup = state.suppliers.find((s) => s.id === activeProduct.supplierId);
          const prodRevs = state.reviews.filter((r) => r.supplierId === activeProduct.supplierId);
          return (
            <>
              <div style={{ position: 'relative' }}>
                <WoodTexture
                  tex={activeProduct.tex}
                  img={activeProduct.img}
                  height={176}
                  radius={16}
                  badge={
                    <span className={`wm-pill ${activeProduct.stock === 0 ? 'danger' : 'success'}`}>
                      {activeProduct.stock === 0 ? 'Out of stock' : `In stock · ${activeProduct.stock} ${activeProduct.unit}`}
                    </span>
                  }
                >
                  <button
                    type="button"
                    onClick={() => setShowVideoPreview(true)}
                    style={{ position: 'absolute', bottom: 10, right: 10, zIndex: 2, border: 'none', borderRadius: 999, padding: '5px 10px', background: 'rgba(0,0,0,0.62)', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 600 }}
                  >
                    <PlayCircle size={13} /> Yard Clip
                  </button>
                </WoodTexture>
              </div>

              <div className="wm-between mt-3">
                <div>
                  <div className="font-head tabular" style={{ fontSize: 22, fontWeight: 800, color: 'var(--wm-primary)' }}>
                    {formatINR(activeProduct.price)} <span className="text-sm text-muted fw-600">/ {activeProduct.unit}</span>
                  </div>
                  <div className="text-xs text-muted">GST 18% extra · MOQ {activeProduct.moq} {activeProduct.unit}</div>
                </div>
                <button type="button" className="wm-icon-btn" onClick={() => { navigator.clipboard?.writeText(`${activeProduct.title} - ${formatINR(activeProduct.price)}/${activeProduct.unit} on WoodMart`).catch(() => { }); toast('Product link summary copied'); }} aria-label="Share product">
                  <Share2 size={16} />
                </button>
              </div>

              <p className="text-sm text-muted mt-2" style={{ lineHeight: 1.5 }}>{activeProduct.description}</p>

              <div className="wm-card-muted mt-3">
                <div className="wm-kv"><span className="k">Species</span><span className="v">{activeProduct.species}</span></div>
                <div className="wm-kv"><span className="k">Grade</span><span className="v">{activeProduct.grade}</span></div>
                <div className="wm-kv"><span className="k">Dimensions</span><span className="v">{activeProduct.dimensions}</span></div>
                <div className="wm-kv"><span className="k">Moisture</span><span className="v">{activeProduct.moisture}</span></div>
                <div className="wm-kv"><span className="k">Finish</span><span className="v">{activeProduct.finish}</span></div>
                <div className="wm-kv"><span className="k">Treatment</span><span className="v">{activeProduct.treatment}</span></div>
                <div className="wm-kv"><span className="k">Warehouse</span><span className="v">{activeProduct.warehouse}</span></div>
              </div>

              {sup && (
                <div className="wm-card mt-3">
                  <div className="wm-between">
                    <div>
                      <div className="wm-row" style={{ gap: 6 }}>
                        <span className="font-head fw-700" style={{ fontSize: 14 }}>{sup.name}</span>
                        {sup.verified && <VerifiedBadge />}
                      </div>
                      <div className="text-xs text-muted mt-1">{sup.type} · {sup.city} · {sup.years} yrs</div>
                    </div>
                    <StarRating value={sup.rating} count={sup.reviewCount} />
                  </div>
                  <div className="wm-row mt-2" style={{ gap: 6 }}>
                    <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" style={{ flex: 1 }} onClick={() => setActiveSupplierId(sup.id)}>
                      View Profile
                    </button>
                    <button type="button" className="wm-btn wm-btn-soft wm-btn-sm" onClick={() => toast(`Calling ${sup.mobile} (Simulated)`)}>
                      <Phone size={13} />
                    </button>
                    <button type="button" className="wm-btn wm-btn-soft wm-btn-sm" onClick={() => toast(`WhatsApp ${sup.name} (Simulated)`)}>
                      <MessageCircle size={13} />
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-3">
                <h4 style={{ fontSize: 14, fontWeight: 700 }} className="mb-2">Supplier Reviews ({prodRevs.length})</h4>
                {prodRevs.slice(0, 3).map((r) => (
                  <div key={r.id} className="wm-card-muted mb-2" style={{ padding: 10 }}>
                    <div className="wm-between">
                      <span className="text-xs fw-700">{r.author}</span>
                      <StarRating value={r.rating} />
                    </div>
                    <p className="text-xs text-muted mt-1">{r.text}</p>
                  </div>
                ))}
              </div>
            </>
          );
        })()}
      </BottomSheet>

      {/* SUPPLIER PROFILE SHEET */}
      <BottomSheet
        open={!!activeSupplier}
        onClose={() => setActiveSupplierId(null)}
        title={activeSupplier?.name}
        subtitle={activeSupplier ? `${activeSupplier.type} · ${activeSupplier.city}, ${activeSupplier.state}` : ''}
      >
        {activeSupplier && (() => {
          const supProducts = state.products.filter((p) => p.supplierId === activeSupplier.id && p.published);
          const supRevs = state.reviews.filter((r) => r.supplierId === activeSupplier.id);
          const isSaved = state.wishlistSupplierIds.includes(activeSupplier.id);
          return (
            <>
              <div className="wm-card-muted mb-3">
                <div className="wm-between mb-2">
                  <div className="wm-row" style={{ gap: 6 }}>
                    {activeSupplier.verified && <VerifiedBadge />}
                    <StarRating value={activeSupplier.rating} count={activeSupplier.reviewCount} />
                  </div>
                  <button type="button" className="wm-chip" onClick={() => toggleWishlistSupplier(activeSupplier.id)}>
                    <Bookmark size={12} fill={isSaved ? '#F0B45C' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>
                <p className="text-sm text-muted">{activeSupplier.about}</p>
                <div className="wm-divider" />
                <div className="wm-kv"><span className="k">Years in Business</span><span className="v">{activeSupplier.years} years</span></div>
                <div className="wm-kv"><span className="k">Response Time</span><span className="v">{activeSupplier.responseTime}</span></div>
                <div className="wm-kv"><span className="k">GSTIN</span><span className="v tabular">{activeSupplier.gst}</span></div>
                <div className="wm-kv"><span className="k">Warehouse</span><span className="v">{activeSupplier.warehouse}</span></div>
              </div>

              <div className="wm-grid-2 mb-3">
                <button type="button" className="wm-btn wm-btn-primary wm-btn-sm" onClick={() => openEnquiryPrefill(null, [activeSupplier.id])}>
                  Send Enquiry
                </button>
                <button type="button" className="wm-btn wm-btn-outline wm-btn-sm" onClick={() => toast(`Calling ${activeSupplier.mobile} (Simulated)`)}>
                  <Phone size={14} /> Call Supplier
                </button>
              </div>

              <h4 style={{ fontSize: 14, fontWeight: 700 }} className="mb-2">Catalogue ({supProducts.length})</h4>
              <div className="wm-grid-2 mb-3">
                {supProducts.map((p) => (
                  <button key={p.id} type="button" className="wm-card" style={{ padding: 8, textAlign: 'left' }} onClick={() => { setActiveSupplierId(null); openProduct(p.id); }}>
                    <WoodTexture tex={p.tex} height={60} radius={10} />
                    <div className="text-xs fw-700 truncate mt-1">{p.title}</div>
                    <div className="text-xs fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(p.price)}/{p.unit}</div>
                  </button>
                ))}
              </div>

              <h4 style={{ fontSize: 14, fontWeight: 700 }} className="mb-2">Rate &amp; Review</h4>
              <div className="wm-card-muted">
                <div className="wm-row mb-2" style={{ gap: 4 }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: n })} style={{ border: 'none', background: 'transparent', padding: 2 }} aria-label={`Rate ${n} stars`}>
                      <Star size={20} fill={n <= reviewForm.rating ? '#F0B45C' : 'none'} color={n <= reviewForm.rating ? '#94540B' : 'var(--wm-text-subtle)'} />
                    </button>
                  ))}
                </div>
                <textarea className="wm-textarea mb-2" placeholder="Share timber quality, moisture or dispatch feedback..." value={reviewForm.text} onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })} />
                <button type="button" className="wm-btn wm-btn-primary wm-btn-sm wm-btn-full" onClick={() => { if (!reviewForm.text.trim()) return toast('Write a brief review first', 'warning'); addReview(activeSupplier.id, null, reviewForm.rating, reviewForm.text.trim()); setReviewForm({ rating: 5, text: '' }); }}>
                  Submit Review
                </button>
              </div>
              {supRevs.length > 0 && (
                <div className="mt-2">
                  {supRevs.map((r) => (
                    <div key={r.id} className="wm-card-muted mt-2" style={{ padding: 10 }}>
                      <div className="wm-between"><span className="text-xs fw-700">{r.author}</span><StarRating value={r.rating} /></div>
                      <p className="text-xs text-muted mt-1">{r.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          );
        })()}
      </BottomSheet>

      {/* MULTI-SUPPLIER ENQUIRY FORM */}
      <BottomSheet open={showEnquiryForm} onClose={() => setShowEnquiryForm(false)} title="Send Multi-Supplier Enquiry" subtitle="Each selected supplier quotes separately">
        <form onSubmit={submitEnquiry}>
          {enqErr && <div className="wm-alert danger mb-2"><AlertTriangle size={15} /><span>{enqErr}</span></div>}
          <div className="wm-field">
            <label className="wm-label">Enquiry Title *</label>
            <input className="wm-input" value={enqForm.title} onChange={(e) => setEnqForm({ ...enqForm, title: e.target.value })} />
          </div>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Species / Material</label>
              <input className="wm-input" value={enqForm.species} onChange={(e) => setEnqForm({ ...enqForm, species: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Grade</label>
              <input className="wm-input" value={enqForm.grade} onChange={(e) => setEnqForm({ ...enqForm, grade: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Quantity *</label>
              <input className="wm-input tabular" type="number" min="1" value={enqForm.quantity} onChange={(e) => setEnqForm({ ...enqForm, quantity: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Unit</label>
              <select className="wm-select" value={enqForm.unit} onChange={(e) => setEnqForm({ ...enqForm, unit: e.target.value })}>
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Required By</label>
              <input className="wm-input" type="date" value={enqForm.requiredBy} onChange={(e) => setEnqForm({ ...enqForm, requiredBy: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Delivery Location</label>
              <input className="wm-input" value={enqForm.location} onChange={(e) => setEnqForm({ ...enqForm, location: e.target.value })} />
            </div>
          </div>
          <div className="wm-field">
            <label className="wm-label">Select Suppliers ({enqForm.supplierIds.length} chosen) *</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {state.suppliers.map((s) => {
                const checked = enqForm.supplierIds.includes(s.id);
                return (
                  <label key={s.id} className="wm-card-muted wm-between" style={{ padding: '8px 10px', cursor: 'pointer', borderColor: checked ? 'var(--wm-primary)' : undefined }}>
                    <div className="wm-row">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setEnqForm((f) => ({
                            ...f,
                            supplierIds: checked ? f.supplierIds.filter((id) => id !== s.id) : [...f.supplierIds, s.id],
                          }))
                        }
                      />
                      <div>
                        <div className="text-xs fw-700">{s.name} {s.id === 'sup-b' && <span className="wm-pill amber" style={{ marginLeft: 4 }}>Demo Seller</span>}</div>
                        <div className="text-xs text-subtle">{s.city} · {s.type}</div>
                      </div>
                    </div>
                    <StarRating value={s.rating} />
                  </label>
                );
              })}
            </div>
          </div>
          <div className="wm-field">
            <label className="wm-label">Specifications &amp; Notes</label>
            <textarea className="wm-textarea" value={enqForm.notes} onChange={(e) => setEnqForm({ ...enqForm, notes: e.target.value })} placeholder="Moisture requirement, grain preference, cut list notes..." />
          </div>
          <button
            type="button"
            className="wm-btn wm-btn-outline wm-btn-sm mb-3"
            onClick={() => setEnqForm((f) => ({ ...f, attachments: [...f.attachments, `cutlist_${f.attachments.length + 1}.pdf`] }))}
          >
            <Paperclip size={13} /> Attach Cutlist (Demo) {enqForm.attachments.length > 0 && `(${enqForm.attachments.length})`}
          </button>
          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full">
            Send to {enqForm.supplierIds.length} Supplier{enqForm.supplierIds.length > 1 ? 's' : ''}
          </button>
        </form>
      </BottomSheet>

      {/* POST REQUIREMENT SHEET */}
      <BottomSheet open={showPostReq} onClose={() => setShowPostReq(false)} title="Post a Requirement" subtitle="Suppliers discover and quote on your need">
        <form onSubmit={submitRequirement}>
          {reqErr && <div className="wm-alert danger mb-2"><AlertTriangle size={15} /><span>{reqErr}</span></div>}
          <div className="wm-field">
            <label className="wm-label">Requirement Title *</label>
            <input className="wm-input" placeholder="e.g. 250 CFT CP Teak for Office Doors" value={reqForm.title} onChange={(e) => setReqForm({ ...reqForm, title: e.target.value })} />
          </div>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Category</label>
              <select className="wm-select" value={reqForm.categoryId} onChange={(e) => setReqForm({ ...reqForm, categoryId: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="wm-field">
              <label className="wm-label">Species *</label>
              <input className="wm-input" placeholder="Teak / Sal / Ply" value={reqForm.species} onChange={(e) => setReqForm({ ...reqForm, species: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Quantity *</label>
              <input className="wm-input tabular" type="number" value={reqForm.quantity} onChange={(e) => setReqForm({ ...reqForm, quantity: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Unit</label>
              <select className="wm-select" value={reqForm.unit} onChange={(e) => setReqForm({ ...reqForm, unit: e.target.value })}>
                {UNITS.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div className="wm-grid-2">
            <div className="wm-field">
              <label className="wm-label">Expected Price</label>
              <input className="wm-input" placeholder="₹2,300 / CFT" value={reqForm.expectedPrice} onChange={(e) => setReqForm({ ...reqForm, expectedPrice: e.target.value })} />
            </div>
            <div className="wm-field">
              <label className="wm-label">Required Date</label>
              <input className="wm-input" type="date" value={reqForm.requiredBy} onChange={(e) => setReqForm({ ...reqForm, requiredBy: e.target.value })} />
            </div>
          </div>
          <div className="wm-field">
            <label className="wm-label">Location</label>
            <input className="wm-input" value={reqForm.location} onChange={(e) => setReqForm({ ...reqForm, location: e.target.value })} />
          </div>
          <div className="wm-field">
            <label className="wm-label">Notes &amp; Dimensions</label>
            <textarea className="wm-textarea" value={reqForm.notes} onChange={(e) => setReqForm({ ...reqForm, notes: e.target.value })} />
          </div>
          <button type="submit" className="wm-btn wm-btn-primary wm-btn-full">Publish Requirement</button>
        </form>
      </BottomSheet>

      {/* QUOTATION COMPARISON SHEET */}
      {renderEnquiryComparison()}

      {/* ASK FOR REVISION MODAL */}
      <BottomSheet
        open={!!revisionModal}
        onClose={() => setRevisionModal(null)}
        title="Ask for Revision"
        subtitle="Moves status to Negotiation & notifies seller"
        center
      >
        <div className="wm-field">
          <label className="wm-label">What would you like revised?</label>
          <textarea
            className="wm-textarea"
            placeholder="e.g. Could you offer ₹2,290/CFT or waive transport for 500 CFT ready stock?"
            value={revisionNote}
            onChange={(e) => setRevisionNote(e.target.value)}
          />
        </div>
        <button
          type="button"
          className="wm-btn wm-btn-primary wm-btn-full"
          onClick={() => {
            if (!revisionNote.trim()) return toast('Enter your revision note first', 'warning');
            requestRevision(revisionModal.enquiryId, revisionModal.supplierId, revisionNote.trim());
            setRevisionModal(null);
          }}
        >
          Send Revision Request
        </button>
      </BottomSheet>

      {/* PDF PREVIEW */}
      <QuotePDFModal
        open={!!pdfModal}
        onClose={() => setPdfModal(null)}
        {...(pdfModal || {})}
        buyerName={state.buyerProfile.businessName || state.buyerProfile.name}
      />

      {/* CFT CALCULATOR */}
      <CalculatorModal open={showCalc} onClose={() => setShowCalc(false)} />

      {/* NOTIFICATIONS SHEET */}
      <BottomSheet open={showNotifs} onClose={() => { setShowNotifs(false); markAllNotifsRead('buyer'); }} title="Notifications">
        {buyerNotifs.length === 0 ? (
          <EmptyState icon={Bell} title="All caught up" description="No notifications right now." />
        ) : (
          buyerNotifs.map((n) => (
            <div key={n.id} className="wm-card-muted mb-2" style={{ borderColor: !n.read ? 'var(--wm-primary)' : undefined }}>
              <div className="wm-between"><span className="text-sm fw-700">{n.title}</span><span className="text-xs text-subtle">{n.time}</span></div>
              <p className="text-xs text-muted mt-1">{n.body}</p>
            </div>
          ))
        )}
      </BottomSheet>

      {/* SAVED ITEMS SHEET */}
      <BottomSheet open={showSaved} onClose={() => setShowSaved(false)} title="Saved Items">
        <div className="wm-row mb-3">
          <button type="button" className={`wm-chip ${savedTab === 'products' ? 'active' : ''}`} onClick={() => setSavedTab('products')}>Products ({state.wishlistProductIds.length})</button>
          <button type="button" className={`wm-chip ${savedTab === 'suppliers' ? 'active' : ''}`} onClick={() => setSavedTab('suppliers')}>Suppliers ({state.wishlistSupplierIds.length})</button>
        </div>
        {savedTab === 'products' ? (
          state.wishlistProductIds.length === 0 ? (
            <EmptyState icon={Heart} title="No saved products" description="Tap the heart icon on any product to save it here." />
          ) : (
            state.wishlistProductIds.map((id) => {
              const p = state.products.find((x) => x.id === id);
              if (!p) return null;
              return (
                <div key={id} className="wm-card mb-2 wm-between" style={{ padding: 10 }}>
                  <div className="wm-row" style={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => { setShowSaved(false); openProduct(p.id); }}>
                    <div style={{ width: 52, flexShrink: 0 }}><WoodTexture tex={p.tex} height={52} radius={10} /></div>
                    <div style={{ minWidth: 0 }}>
                      <div className="text-sm fw-700 truncate">{p.title}</div>
                      <div className="text-xs fw-700 tabular" style={{ color: 'var(--wm-primary)' }}>{formatINR(p.price)}/{p.unit}</div>
                    </div>
                  </div>
                  <button type="button" className="wm-icon-btn" onClick={() => toggleWishlistProduct(p.id)} aria-label="Remove"><Heart size={15} fill="#F0B45C" color="#94540B" /></button>
                </div>
              );
            })
          )
        ) : state.wishlistSupplierIds.length === 0 ? (
          <EmptyState icon={Bookmark} title="No saved suppliers" description="Bookmark preferred mills from their profile." />
        ) : (
          state.wishlistSupplierIds.map((id) => {
            const s = state.suppliers.find((x) => x.id === id);
            if (!s) return null;
            return (
              <div key={id} className="wm-card mb-2 wm-between" style={{ padding: 12 }}>
                <div onClick={() => { setShowSaved(false); setActiveSupplierId(s.id); }} style={{ cursor: 'pointer' }}>
                  <div className="font-head fw-700 text-sm">{s.name}</div>
                  <div className="text-xs text-muted">{s.city} · {s.type}</div>
                </div>
                <StarRating value={s.rating} />
              </div>
            );
          })
        )}
      </BottomSheet>

      {/* EDIT PROFILE */}
      <BottomSheet open={showEditProfile} onClose={() => setShowEditProfile(false)} title="Edit Buyer Profile">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <Avatar
            src={state.buyerProfile.avatar}
            name={profForm.name || state.buyerProfile.name}
            preset={state.buyerProfile.avatarPreset}
            size={60}
            borderColor="var(--wm-amber)"
            showEdit
            onEdit={() => setShowPicSheet(true)}
          />
          <div>
            <div className="text-sm fw-700">Profile Picture</div>
            <button type="button" className="wm-link-btn text-xs" style={{ padding: 0 }} onClick={() => setShowPicSheet(true)}>
              {state.buyerProfile.avatar ? 'Change / Remove photo' : 'Upload from device'}
            </button>
          </div>
        </div>
        <div className="wm-field"><label className="wm-label">Name</label><input className="wm-input" value={profForm.name} onChange={(e) => setProfForm({ ...profForm, name: e.target.value })} /></div>
        <div className="wm-field"><label className="wm-label">Business Name</label><input className="wm-input" value={profForm.businessName} onChange={(e) => setProfForm({ ...profForm, businessName: e.target.value })} /></div>
        <div className="wm-grid-2">
          <div className="wm-field"><label className="wm-label">City</label><input className="wm-input" value={profForm.city} onChange={(e) => setProfForm({ ...profForm, city: e.target.value })} /></div>
          <div className="wm-field"><label className="wm-label">State</label><select className="wm-select" value={profForm.state} onChange={(e) => setProfForm({ ...profForm, state: e.target.value })}>{INDIAN_STATES.map((st) => <option key={st}>{st}</option>)}</select></div>
        </div>
        <div className="wm-field"><label className="wm-label">GSTIN</label><input className="wm-input" maxLength={15} value={profForm.gstNumber} onChange={(e) => setProfForm({ ...profForm, gstNumber: e.target.value.toUpperCase() })} /></div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => { updateBuyerProfile(profForm); setShowEditProfile(false); }}>Save Changes</button>
      </BottomSheet>

      {/* ADDRESSES */}
      <BottomSheet open={showAddresses} onClose={() => setShowAddresses(false)} title="Manage Addresses">
        {state.buyerProfile.addresses.map((a) => (
          <div key={a.id} className="wm-card-muted mb-2">
            <div className="wm-between"><span className="text-sm fw-700">{a.label}</span>{a.primary && <span className="wm-pill primary">Primary</span>}</div>
            <div className="text-xs text-muted mt-1">{a.line}</div>
          </div>
        ))}
        <div className="wm-divider" />
        <div className="wm-field"><label className="wm-label">Label</label><input className="wm-input" placeholder="e.g. Site Godown" value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} /></div>
        <div className="wm-field"><label className="wm-label">Full Address</label><textarea className="wm-textarea" value={addrLine} onChange={(e) => setAddrLine(e.target.value)} /></div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full" onClick={() => { if (!addrLabel.trim() || !addrLine.trim()) return toast('Enter label and address', 'warning'); addBuyerAddress(addrLabel, addrLine); setAddrLabel(''); setAddrLine(''); }}>Add Address</button>
      </BottomSheet>

      {/* SUPPORT */}
      <BottomSheet open={showSupport} onClose={() => setShowSupport(false)} title="Support & Complaints">
        <div className="wm-field"><label className="wm-label">Subject</label><input className="wm-input" placeholder="e.g. Supplier quotation issue" value={cmpSubject} onChange={(e) => setCmpSubject(e.target.value)} /></div>
        <div className="wm-field"><label className="wm-label">Details</label><textarea className="wm-textarea" value={cmpDetail} onChange={(e) => setCmpDetail(e.target.value)} /></div>
        <button type="button" className="wm-btn wm-btn-primary wm-btn-full mb-3" onClick={() => { if (!cmpSubject.trim()) return toast('Enter subject', 'warning'); submitComplaint(cmpSubject, cmpDetail); setCmpSubject(''); setCmpDetail(''); }}>Submit Ticket</button>
        {state.complaints.map((c) => (
          <div key={c.id} className="wm-card-muted mb-2">
            <div className="wm-between"><span className="text-xs fw-700">{c.subject}</span><span className="wm-pill info">{c.status}</span></div>
            <div className="text-xs text-subtle mt-1">{c.date}</div>
          </div>
        ))}
      </BottomSheet>

      {/* VIDEO PREVIEW MOCK */}
      <BottomSheet open={showVideoPreview} onClose={() => setShowVideoPreview(false)} title="Yard Inspection Clip (Preview)" center>
        <WoodTexture tex={activeProduct?.tex || 'wood-teak'} height={190} radius={16} label="Moisture & Grain Check · Sample Preview" sublabel="Real prototype connects mill video uploads here" />
        <p className="text-xs text-muted mt-2 text-center">No stock photos or external video used — pure CSS timber grain simulation.</p>
      </BottomSheet>

      {/* PROFILE PICTURE SHEET */}
      <ProfilePicSheet
        open={showPicSheet}
        onClose={() => setShowPicSheet(false)}
        title="Buyer Profile Picture"
        name={state.buyerProfile.name}
        avatar={state.buyerProfile.avatar}
        avatarPreset={state.buyerProfile.avatarPreset}
        onSave={(patch) => updateBuyerProfile(patch)}
      />

      {/* NOTIFICATION PREFERENCES */}
      <BottomSheet open={showNotifPrefs} onClose={() => setShowNotifPrefs(false)} title="Notification Preferences" center>
        {[
          { key: 'enquiries', label: 'Enquiry updates', sub: 'New views & status transitions' },
          { key: 'quotations', label: 'Quotations received', sub: 'New & revised supplier quotes' },
          { key: 'chat', label: 'Chat messages', sub: 'Direct buyer–seller replies' },
          { key: 'promos', label: 'Seasonal timber offers', sub: 'Featured bulk deals & discounts' },
        ].map((p) => (
          <label key={p.key} className="wm-card-muted wm-between mb-2" style={{ cursor: 'pointer' }}>
            <div>
              <div className="text-sm fw-700">{p.label}</div>
              <div className="text-xs text-muted">{p.sub}</div>
            </div>
            <input
              type="checkbox"
              checked={!!state.buyerProfile.notifPrefs?.[p.key]}
              onChange={(e) => updateNotifPrefs('buyer', { [p.key]: e.target.checked })}
            />
          </label>
        ))}
      </BottomSheet>

      {/* CHANGE MOBILE NUMBER */}
      <BottomSheet open={showChangeMobile} onClose={() => setShowChangeMobile(false)} title="Change Mobile Number" center>
        <div className="wm-field">
          <label className="wm-label">New 10-digit Mobile Number</label>
          <input
            className={`wm-input tabular ${newMobileErr ? 'error' : ''}`}
            type="tel"
            maxLength={10}
            value={newMobile}
            onChange={(e) => { setNewMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); setNewMobileErr(''); }}
          />
          {newMobileErr && <span className="wm-err-text">{newMobileErr}</span>}
        </div>
        <button
          type="button"
          className="wm-btn wm-btn-primary wm-btn-full"
          onClick={() => {
            if (!/^[6-9]\d{9}$/.test(newMobile)) return setNewMobileErr('Enter a valid 10-digit Indian mobile number.');
            changeMobileNumber('buyer', newMobile);
            setShowChangeMobile(false);
          }}
        >
          Update Number
        </button>
      </BottomSheet>

      {/* DELETE ACCOUNT CONFIRM */}
      <BottomSheet open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Account?" center>
        <p className="text-sm text-muted mb-3">
          This resets all demo prototype data and returns you to Role Selection. Are you sure?
        </p>
        <div className="wm-grid-2">
          <button type="button" className="wm-btn wm-btn-outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
          <button type="button" className="wm-btn wm-btn-danger" onClick={() => { setShowDeleteConfirm(false); deleteAccount(); }}>Delete</button>
        </div>
      </BottomSheet>

      {/* GUEST BUYER REGISTER / SIGN IN GATE */}
      <BottomSheet
        open={showAuthGate}
        onClose={() => setShowAuthGate(false)}
        title="Sign In or Register"
        subtitle="Required to buy, enquire, save & chat"
        center
      >
        <p className="text-sm text-muted mb-3" style={{ lineHeight: 1.5 }}>
          You are exploring as a guest. Please <strong>Register</strong> or <strong>Sign In</strong> as a Buyer to {authGateReason}. Once logged in, you won&apos;t be asked again.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            className="wm-btn wm-btn-primary wm-btn-full"
            onClick={() => { setShowAuthGate(false); setScreen('profile-setup', 'buyer'); }}
          >
            Register New Buyer
          </button>
          <button
            type="button"
            className="wm-btn wm-btn-soft wm-btn-full"
            onClick={() => { setShowAuthGate(false); setScreen('phone', 'buyer'); }}
          >
            Sign In (Existing Mobile)
          </button>
          <button
            type="button"
            className="wm-btn wm-btn-outline wm-btn-full"
            onClick={() => setShowAuthGate(false)}
          >
            <ArrowLeft size={14} /> Back to Browsing
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
