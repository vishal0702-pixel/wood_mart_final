import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { createSeedState, nowTimeLabel, todayShort, formatINR } from '../data/seedData.js';

const STORAGE_KEY = 'woodmart_react_proto_v4';
const WoodMartContext = createContext(null);

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw);
    const seed = createSeedState();
    return {
      ...seed,
      ...parsed,
      // Always play the Splash Screen cleanly on page refresh while preserving saved profiles/data
      screen: 'splash',
      buyerLoggedIn: Boolean(parsed.buyerLoggedIn),
      sellerLoggedIn: Boolean(parsed.sellerLoggedIn),
      buyerProfile: { ...seed.buyerProfile, ...(parsed.buyerProfile || {}) },
      sellerProfile: { ...seed.sellerProfile, ...(parsed.sellerProfile || {}) },
    };
  } catch {
    return createSeedState();
  }
}

export function WoodMartProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const toast = useCallback((message, tone = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotif = (prev, role, title, body) => [
    {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      role,
      title,
      body,
      time: nowTimeLabel(),
      read: false,
    },
    ...prev.notifications,
  ];

  // Theme & navigation
  const toggleTheme = useCallback(() => {
    setState((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const setScreen = useCallback((screen, roleOverride) => {
    setState((s) => ({
      ...s,
      screen,
      role: roleOverride || s.role,
    }));
  }, []);

  const setRole = useCallback((role, enterApp = false) => {
    setState((s) => ({
      ...s,
      role,
      buyerLoggedIn: enterApp && role === 'buyer' ? true : s.buyerLoggedIn,
      sellerLoggedIn: enterApp && role === 'seller' ? true : s.sellerLoggedIn,
      authDone: enterApp ? true : s.authDone,
      screen: enterApp ? 'app' : s.screen,
    }));
  }, []);

  const enterBuyerAsGuest = useCallback(() => {
    setState((s) => ({
      ...s,
      role: 'buyer',
      screen: 'app',
      buyerTab: 'home',
    }));
  }, []);

  const switchRoleLive = useCallback(() => {
    setState((s) => {
      const next = s.role === 'buyer' ? 'seller' : 'buyer';
      toast(`Switched to ${next === 'buyer' ? 'Buyer App (Sharma Furniture)' : 'Seller App (Bhopal Timber Corp)'}`);
      return {
        ...s,
        role: next,
        screen: 'app',
        authDone: true,
        buyerLoggedIn: next === 'buyer' ? true : s.buyerLoggedIn,
        sellerLoggedIn: next === 'seller' ? true : s.sellerLoggedIn,
      };
    });
  }, [toast]);

  const setBuyerTab = useCallback((tab) => setState((s) => ({ ...s, buyerTab: tab })), []);
  const setSellerTab = useCallback((tab) => setState((s) => ({ ...s, sellerTab: tab })), []);

  const resetDemo = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({ ...createSeedState(), screen: 'app', authDone: true });
    toast('Demo data reset to Bhopal 500 CFT sample scenario');
  }, [toast]);

  const replaySplash = useCallback(() => {
    setState((s) => ({ ...s, screen: 'splash' }));
  }, []);

  // Profiles & Verification
  const updateBuyerProfile = useCallback(
    (patch) => {
      setState((s) => ({ ...s, buyerProfile: { ...s.buyerProfile, ...patch } }));
      toast('Buyer profile updated');
    },
    [toast]
  );

  const addBuyerAddress = useCallback(
    (label, line) => {
      setState((s) => ({
        ...s,
        buyerProfile: {
          ...s.buyerProfile,
          addresses: [
            ...s.buyerProfile.addresses,
            { id: `addr-${Date.now()}`, label, line, primary: s.buyerProfile.addresses.length === 0 },
          ],
        },
      }));
      toast('Address saved');
    },
    [toast]
  );

  const updateSellerProfile = useCallback(
    (patch) => {
      setState((s) => ({ ...s, sellerProfile: { ...s.sellerProfile, ...patch } }));
      toast('Seller profile updated');
    },
    [toast]
  );

  const setSellerVerificationStatus = useCallback(
    (status) => {
      setState((s) => ({
        ...s,
        sellerProfile: {
          ...s.sellerProfile,
          verificationStatus: status,
          documents: s.sellerProfile.documents.map((d) => ({
            ...d,
            status: status === 'Approved' ? 'Verified' : status === 'Rejected' ? 'Needs Re-upload' : 'Under Review',
          })),
        },
      }));
      toast(`Seller verification set to ${status}`, status === 'Rejected' ? 'danger' : status === 'Pending' ? 'warning' : 'success');
    },
    [toast]
  );

  const resubmitSellerDocs = useCallback(
    (updatedDocs) => {
      setState((s) => ({
        ...s,
        sellerProfile: {
          ...s.sellerProfile,
          verificationStatus: 'Pending',
          documents: updatedDocs.map((d) => ({ ...d, status: 'Under Review' })),
        },
        notifications: addNotif(s, 'seller', 'Documents Resubmitted', 'Your verification documents are back under review (Pending).'),
      }));
      toast('Documents resubmitted — status is now Pending');
    },
    [toast]
  );

  const completeEntry = useCallback(
    (roleOverride, isRegistration = false) => {
      setState((s) => {
        const nextRole = roleOverride || s.role;
        return {
          ...s,
          role: nextRole,
          authDone: true,
          buyerLoggedIn: nextRole === 'buyer' ? true : s.buyerLoggedIn,
          buyerRegistered: nextRole === 'buyer' ? true : s.buyerRegistered,
          sellerLoggedIn: nextRole === 'seller' ? true : s.sellerLoggedIn,
          sellerRegistered: nextRole === 'seller' ? true : s.sellerRegistered,
          screen: 'app',
        };
      });
      toast(isRegistration ? 'Registration complete! Welcome to WoodMart.' : 'Signed in successfully!');
    },
    [toast]
  );

  // Proper Logout (clears active login session, keeps catalogue/enquiries data intact)
  const logout = useCallback(() => {
    setState((s) => ({
      ...s,
      authDone: false,
      buyerLoggedIn: s.role === 'buyer' ? false : s.buyerLoggedIn,
      sellerLoggedIn: s.role === 'seller' ? false : s.sellerLoggedIn,
      screen: 'role',
      buyerTab: 'home',
      sellerTab: 'home',
    }));
    toast('Logged out. Choose Buyer or Seller to continue.');
  }, [toast]);

  // Delete Account (DOCX Account requirement — clears & resets to fresh state on role select)
  const deleteAccount = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      ...createSeedState(),
      screen: 'role',
      authDone: false,
      buyerLoggedIn: false,
      buyerRegistered: false,
      sellerLoggedIn: false,
      sellerRegistered: false,
    });
    toast('Account deleted in prototype demo.', 'warning');
  }, [toast]);

  const updateNotifPrefs = useCallback(
    (role, patch) => {
      setState((s) => {
        const key = role === 'seller' ? 'sellerProfile' : 'buyerProfile';
        return {
          ...s,
          [key]: {
            ...s[key],
            notifPrefs: { ...s[key].notifPrefs, ...patch },
          },
        };
      });
      toast('Notification preferences updated');
    },
    [toast]
  );

  const changeMobileNumber = useCallback(
    (role, newMobile) => {
      setState((s) => {
        const key = role === 'seller' ? 'sellerProfile' : 'buyerProfile';
        return {
          ...s,
          [key]: { ...s[key], mobile: newMobile },
        };
      });
      toast(`Mobile number updated to +91 ${newMobile}`);
    },
    [toast]
  );

  // Wishlist & recently viewed
  const toggleWishlistProduct = useCallback(
    (productId) => {
      setState((s) => {
        const exists = s.wishlistProductIds.includes(productId);
        const next = exists ? s.wishlistProductIds.filter((id) => id !== productId) : [productId, ...s.wishlistProductIds];
        toast(exists ? 'Removed from saved products' : 'Saved to wishlist');
        return { ...s, wishlistProductIds: next };
      });
    },
    [toast]
  );

  const toggleWishlistSupplier = useCallback(
    (supplierId) => {
      setState((s) => {
        const exists = s.wishlistSupplierIds.includes(supplierId);
        const next = exists ? s.wishlistSupplierIds.filter((id) => id !== supplierId) : [supplierId, ...s.wishlistSupplierIds];
        toast(exists ? 'Supplier removed from saved' : 'Supplier saved');
        return { ...s, wishlistSupplierIds: next };
      });
    },
    [toast]
  );

  const trackProductView = useCallback((productId) => {
    setState((s) => ({
      ...s,
      recentlyViewedIds: [productId, ...s.recentlyViewedIds.filter((id) => id !== productId)].slice(0, 8),
      products: s.products.map((p) => (p.id === productId ? { ...p, views: p.views + 1 } : p)),
    }));
  }, []);

  // Multi-supplier Enquiry (Buyer -> Seller live!)
  const sendEnquiry = useCallback(
    (payload) => {
      const id = `enq-${Date.now()}`;
      const time = nowTimeLabel();
      setState((s) => {
        const responses = payload.supplierIds.map((supId) => ({
          supplierId: supId,
          // Track per supplier separately: active seller gets 'New' (after 'Submitted'), others 'Submitted'
          status: supId === s.activeSellerId ? 'New' : 'Submitted',
          updatedAt: `${todayShort()}, ${time}`,
          notes: '',
          reminder: '',
          quotations: [],
        }));

        const newEnq = {
          id,
          title: payload.title,
          productId: payload.productId || null,
          categoryId: payload.categoryId,
          species: payload.species,
          grade: payload.grade,
          quantity: Number(payload.quantity),
          unit: payload.unit,
          dimensions: payload.dimensions,
          requiredBy: payload.requiredBy,
          location: payload.location,
          notes: payload.notes,
          attachments: payload.attachments || [],
          createdAt: todayShort(),
          buyerName: `${s.buyerProfile.name}${s.buyerProfile.businessName ? ` (${s.buyerProfile.businessName})` : ''}`,
          buyerMobile: `+91 ${s.buyerProfile.mobile}`,
          responses,
        };

        const newMsgs = payload.supplierIds.map((supId) => ({
          id: `msg-${Date.now()}-${supId}`,
          enquiryId: id,
          supplierId: supId,
          sender: 'system',
          type: 'system',
          text: `Enquiry submitted for ${payload.quantity} ${payload.unit} ${payload.species} (Req. by ${payload.requiredBy}).`,
          time,
        }));

        const notifiesSeller = payload.supplierIds.includes(s.activeSellerId);
        let notifications = addNotif(
          s,
          'buyer',
          'Enquiry Sent',
          `Sent "${payload.title}" to ${payload.supplierIds.length} supplier${payload.supplierIds.length > 1 ? 's' : ''}.`
        );
        if (notifiesSeller) {
          notifications = [
            {
              id: `n-sel-${Date.now()}`,
              role: 'seller',
              title: `New Lead: ${payload.quantity} ${payload.unit} ${payload.species}`,
              body: `${s.buyerProfile.name} (${s.buyerProfile.city}) sent an enquiry. Tap Leads to respond.`,
              time,
              read: false,
            },
            ...notifications,
          ];
        }

        return {
          ...s,
          enquiries: [newEnq, ...s.enquiries],
          messages: [...s.messages, ...newMsgs],
          notifications,
        };
      });
      toast('Enquiry sent! Switch to Seller to view in Leads.');
      return id;
    },
    [toast]
  );

  // Buyer Posts a Requirement
  const postRequirement = useCallback(
    (payload) => {
      setState((s) => {
        const req = {
          id: `req-${Date.now()}`,
          ...payload,
          quantity: Number(payload.quantity),
          postedBy: `${s.buyerProfile.name}${s.buyerProfile.businessName ? ` (${s.buyerProfile.businessName})` : ''}`,
          postedAt: todayShort(),
          quotedBy: [],
        };
        let notifications = addNotif(s, 'buyer', 'Requirement Posted', `"${payload.title}" is now visible to verified suppliers.`);
        notifications = [
          {
            id: `n-req-${Date.now()}`,
            role: 'seller',
            title: 'New Buyer Requirement',
            body: `${payload.quantity} ${payload.unit} ${payload.species} needed in ${payload.location}.`,
            time: nowTimeLabel(),
            read: false,
          },
          ...notifications,
        ];
        return {
          ...s,
          requirements: [req, ...s.requirements],
          notifications,
        };
      });
      toast('Requirement posted! Visible in Seller → Buyer Requirements.');
    },
    [toast]
  );

  // Seller converts a Buyer Requirement into an active lead + quotation
  const quoteRequirement = useCallback(
    (reqId, quotePayload) => {
      setState((s) => {
        const req = s.requirements.find((r) => r.id === reqId);
        if (!req) return s;
        const supId = s.activeSellerId;
        const enqId = `enq-req-${Date.now()}`;
        const time = nowTimeLabel();
        const qtId = `QT-B-${Math.floor(400 + Math.random() * 599)}`;
        const newQuote = {
          version: 1,
          id: qtId,
          createdAt: `${todayShort()}, ${time}`,
          rate: Number(quotePayload.rate),
          quantity: Number(quotePayload.quantity),
          unit: req.unit,
          transport: Number(quotePayload.transport || 0),
          discount: Number(quotePayload.discount || 0),
          gstRate: Number(quotePayload.gstRate ?? 18),
          deliveryDays: quotePayload.deliveryDays || '7–10 days',
          validDays: Number(quotePayload.validDays || 7),
          terms: quotePayload.terms || 'GST extra as shown. Payment and transport arranged directly.',
        };
        const newEnq = {
          id: enqId,
          title: req.title,
          productId: null,
          categoryId: req.categoryId,
          species: req.species,
          grade: 'Per Requirement',
          quantity: req.quantity,
          unit: req.unit,
          dimensions: req.dimensions,
          requiredBy: req.requiredBy,
          location: req.location,
          notes: req.notes,
          attachments: [],
          createdAt: todayShort(),
          buyerName: req.postedBy,
          buyerMobile: `+91 ${s.buyerProfile.mobile}`,
          responses: [
            {
              supplierId: supId,
              status: 'Quotation Sent',
              updatedAt: `${todayShort()}, ${time}`,
              notes: 'Quoted directly from Buyer Requirements feed.',
              reminder: '',
              quotations: [newQuote],
            },
          ],
        };
        const sysMsg = {
          id: `msg-qt-${Date.now()}`,
          enquiryId: enqId,
          supplierId: supId,
          sender: 'seller',
          type: 'quote',
          quoteId: qtId,
          text: `Quoted on your requirement: ${formatINR(newQuote.rate)}/${req.unit} × ${newQuote.quantity} + ${formatINR(newQuote.transport)} transport. GST ${newQuote.gstRate}% extra.`,
          time,
        };
        return {
          ...s,
          requirements: s.requirements.map((r) =>
            r.id === reqId ? { ...r, quotedBy: Array.from(new Set([...r.quotedBy, supId])) } : r
          ),
          enquiries: [newEnq, ...s.enquiries],
          messages: [...s.messages, sysMsg],
          notifications: addNotif(s, 'buyer', 'Quotation on Your Requirement', `Bhopal Timber Corp quoted ${formatINR(newQuote.rate)}/${req.unit} on "${req.title}".`),
        };
      });
      toast('Quotation sent to buyer for this requirement!');
    },
    [toast]
  );

  // Seller opens a lead -> auto New -> Viewed
  const markLeadViewed = useCallback((enquiryId, supplierId) => {
    setState((s) => ({
      ...s,
      enquiries: s.enquiries.map((e) => {
        if (e.id !== enquiryId) return e;
        return {
          ...e,
          responses: e.responses.map((r) => {
            if (r.supplierId !== supplierId) return r;
            if (r.status === 'New' || r.status === 'Submitted') {
              return { ...r, status: 'Viewed', updatedAt: `${todayShort()}, ${nowTimeLabel()}` };
            }
            return r;
          }),
        };
      }),
    }));
  }, []);

  // Seller accepts or declines an enquiry lead
  const updateLeadStatus = useCallback(
    (enquiryId, supplierId, nextStatus, noteText = '') => {
      setState((s) => {
        const time = nowTimeLabel();
        const enq = s.enquiries.find((e) => e.id === enquiryId);
        const sup = s.suppliers.find((x) => x.id === supplierId);
        const messages = noteText
          ? [
              ...s.messages,
              {
                id: `msg-st-${Date.now()}`,
                enquiryId,
                supplierId,
                sender: 'system',
                type: 'system',
                text: `${sup?.name || 'Supplier'} updated status to ${nextStatus}: ${noteText}`,
                time,
              },
            ]
          : s.messages;

        const targetRole = nextStatus === 'Accepted' || nextStatus === 'Negotiation' || nextStatus === 'Rejected' ? 'seller' : 'buyer';
        return {
          ...s,
          enquiries: s.enquiries.map((e) => {
            if (e.id !== enquiryId) return e;
            return {
              ...e,
              responses: e.responses.map((r) =>
                r.supplierId === supplierId ? { ...r, status: nextStatus, updatedAt: `${todayShort()}, ${time}` } : r
              ),
            };
          }),
          messages,
          notifications: addNotif(
            s,
            targetRole,
            `Status: ${nextStatus}`,
            `${enq?.title || 'Enquiry'} (${sup?.name || 'Supplier'}) is now ${nextStatus}.`
          ),
        };
      });
      toast(`Status updated to ${nextStatus}`, nextStatus === 'Rejected' ? 'danger' : 'success');
    },
    [toast]
  );

  // Save seller notes / follow-up reminder on a lead
  const saveLeadMeta = useCallback(
    (enquiryId, supplierId, notes, reminder) => {
      setState((s) => ({
        ...s,
        enquiries: s.enquiries.map((e) =>
          e.id !== enquiryId
            ? e
            : {
                ...e,
                responses: e.responses.map((r) =>
                  r.supplierId === supplierId ? { ...r, notes, reminder } : r
                ),
              }
        ),
      }));
      toast('Lead note & reminder saved');
    },
    [toast]
  );

  // Seller creates or revises a quotation (IMMUTABLE VERSIONING!)
  const sendQuotation = useCallback(
    (enquiryId, supplierId, payload) => {
      setState((s) => {
        const time = nowTimeLabel();
        const enq = s.enquiries.find((e) => e.id === enquiryId);
        const sup = s.suppliers.find((x) => x.id === supplierId);
        if (!enq) return s;

        let newVersion = 1;
        let qtId = '';
        const updatedEnquiries = s.enquiries.map((e) => {
          if (e.id !== enquiryId) return e;
          return {
            ...e,
            responses: e.responses.map((r) => {
              if (r.supplierId !== supplierId) return r;
              newVersion = r.quotations.length + 1;
              qtId = r.quotations.length > 0 ? `${r.quotations[0].id.split('-v')[0]}-v${newVersion}` : `QT-${supplierId.slice(-1).toUpperCase()}-${Math.floor(400 + Math.random() * 599)}`;
              const qObj = {
                version: newVersion,
                id: qtId,
                createdAt: `${todayShort()}, ${time}`,
                rate: Number(payload.rate),
                quantity: Number(payload.quantity),
                unit: payload.unit || e.unit,
                transport: Number(payload.transport || 0),
                discount: Number(payload.discount || 0),
                gstRate: Number(payload.gstRate ?? 18),
                deliveryDays: payload.deliveryDays || '7–10 days',
                validDays: Number(payload.validDays || 7),
                terms: payload.terms || 'GST extra as shown. Payment and delivery arranged directly between buyer & supplier.',
                revisionNote: payload.revisionNote || '',
              };
              return {
                ...r,
                status: newVersion > 1 ? 'Revised Quotation' : 'Quotation Sent',
                updatedAt: `${todayShort()}, ${time}`,
                quotations: [...r.quotations, qObj],
              };
            }),
          };
        });

        const msgText = `${newVersion > 1 ? `Revised Quotation v${newVersion}` : 'Quotation'} (${qtId}) sent: ${formatINR(payload.rate)}/${payload.unit || enq.unit} × ${payload.quantity} + ${formatINR(payload.transport || 0)} transport${Number(payload.discount) > 0 ? ` − ${formatINR(payload.discount)} disc.` : ''}. GST ${payload.gstRate ?? 18}% extra.`;

        return {
          ...s,
          enquiries: updatedEnquiries,
          messages: [
            ...s.messages,
            {
              id: `msg-q-${Date.now()}`,
              enquiryId,
              supplierId,
              sender: 'seller',
              type: 'quote',
              quoteId: qtId,
              text: msgText,
              time,
            },
          ],
          notifications: addNotif(
            s,
            'buyer',
            newVersion > 1 ? `Revised Quotation v${newVersion}` : 'New Quotation Received',
            `${sup?.name || 'Supplier'} sent ${qtId} on "${enq.title}".`
          ),
        };
      });
      toast('Quotation version sent — older versions stay locked.');
    },
    [toast]
  );

  // Buyer requests revision -> Negotiation
  const requestRevision = useCallback(
    (enquiryId, supplierId, message) => {
      setState((s) => {
        const time = nowTimeLabel();
        const enq = s.enquiries.find((e) => e.id === enquiryId);
        return {
          ...s,
          enquiries: s.enquiries.map((e) =>
            e.id !== enquiryId
              ? e
              : {
                  ...e,
                  responses: e.responses.map((r) =>
                    r.supplierId === supplierId
                      ? { ...r, status: 'Negotiation', updatedAt: `${todayShort()}, ${time}` }
                      : r
                  ),
                }
          ),
          messages: [
            ...s.messages,
            {
              id: `msg-neg-${Date.now()}`,
              enquiryId,
              supplierId,
              sender: 'buyer',
              type: 'text',
              text: `Revision Requested: ${message}`,
              time,
            },
          ],
          notifications: addNotif(
            s,
            'seller',
            'Revision Requested',
            `${s.buyerProfile.name} asked to revise quote on "${enq?.title || 'Enquiry'}".`
          ),
        };
      });
      toast('Revision request sent to supplier!', 'warning');
    },
    [toast]
  );

  // Buyer accepts quotation
  const acceptQuotation = useCallback(
    (enquiryId, supplierId) => {
      setState((s) => {
        const time = nowTimeLabel();
        const enq = s.enquiries.find((e) => e.id === enquiryId);
        const sup = s.suppliers.find((x) => x.id === supplierId);
        return {
          ...s,
          enquiries: s.enquiries.map((e) =>
            e.id !== enquiryId
              ? e
              : {
                  ...e,
                  responses: e.responses.map((r) =>
                    r.supplierId === supplierId
                      ? { ...r, status: 'Accepted', updatedAt: `${todayShort()}, ${time}` }
                      : r
                  ),
                }
          ),
          messages: [
            ...s.messages,
            {
              id: `msg-acc-${Date.now()}`,
              enquiryId,
              supplierId,
              sender: 'system',
              type: 'system',
              text: `Quotation accepted by buyer! Coordinate payment and delivery directly with ${sup?.name || 'supplier'}.`,
              time,
            },
          ],
          notifications: addNotif(
            s,
            'seller',
            'Quotation Accepted! 🎉',
            `${s.buyerProfile.name} accepted your quotation for "${enq?.title || 'Enquiry'}".`
          ),
        };
      });
      toast('Quotation accepted! Coordinate payment & delivery offline.');
    },
    [toast]
  );

  // Buyer rejects quotation
  const rejectQuotation = useCallback(
    (enquiryId, supplierId, reason = '') => {
      setState((s) => {
        const time = nowTimeLabel();
        const enq = s.enquiries.find((e) => e.id === enquiryId);
        return {
          ...s,
          enquiries: s.enquiries.map((e) =>
            e.id !== enquiryId
              ? e
              : {
                  ...e,
                  responses: e.responses.map((r) =>
                    r.supplierId === supplierId
                      ? { ...r, status: 'Rejected', updatedAt: `${todayShort()}, ${time}` }
                      : r
                  ),
                }
          ),
          messages: [
            ...s.messages,
            {
              id: `msg-rej-${Date.now()}`,
              enquiryId,
              supplierId,
              sender: 'system',
              type: 'system',
              text: `Quotation rejected by buyer.${reason ? ` Reason: ${reason}` : ''}`,
              time,
            },
          ],
          notifications: addNotif(
            s,
            'seller',
            'Quotation Rejected',
            `${s.buyerProfile.name} declined the quote on "${enq?.title || 'Enquiry'}".`
          ),
        };
      });
      toast('Quotation rejected', 'danger');
    },
    [toast]
  );

  // Chat message (synced across Buyer & Seller!)
  const sendMessage = useCallback((enquiryId, supplierId, text, type = 'text') => {
    setState((s) => {
      const time = nowTimeLabel();
      const sender = s.role;
      const updatedEnquiries = s.enquiries.map((e) => {
        if (e.id !== enquiryId) return e;
        return {
          ...e,
          responses: e.responses.map((r) => {
            if (r.supplierId !== supplierId) return r;
            const autoDiscuss = ['Submitted', 'New', 'Viewed'].includes(r.status);
            return autoDiscuss ? { ...r, status: 'In Discussion', updatedAt: `${todayShort()}, ${time}` } : r;
          }),
        };
      });

      return {
        ...s,
        enquiries: updatedEnquiries,
        messages: [
          ...s.messages,
          {
            id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            enquiryId,
            supplierId,
            sender,
            type,
            text,
            time,
          },
        ],
        notifications: addNotif(
          s,
          sender === 'buyer' ? 'seller' : 'buyer',
          `New message from ${sender === 'buyer' ? s.buyerProfile.name : s.sellerProfile.companyName}`,
          text.slice(0, 70)
        ),
      };
    });
  }, []);

  // Seller Product CRUD
  const addProduct = useCallback(
    (payload) => {
      setState((s) => ({
        ...s,
        products: [
          {
            id: `prd-${Date.now()}`,
            supplierId: s.activeSellerId,
            views: 0,
            trending: false,
            sponsored: false,
            createdAt: new Date().toISOString().slice(0, 10),
            ...payload,
            price: Number(payload.price),
            moq: Number(payload.moq),
            stock: Number(payload.stock),
            lowStockAt: Number(payload.lowStockAt || 100),
          },
          ...s.products,
        ],
      }));
      toast('Product added to catalogue');
    },
    [toast]
  );

  const updateProduct = useCallback(
    (productId, patch) => {
      setState((s) => ({
        ...s,
        products: s.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
      }));
      toast('Product updated');
    },
    [toast]
  );

  const deleteProduct = useCallback(
    (productId) => {
      setState((s) => ({
        ...s,
        products: s.products.filter((p) => p.id !== productId),
      }));
      toast('Product deleted', 'warning');
    },
    [toast]
  );

  // Reviews
  const addReview = useCallback(
    (supplierId, productId, rating, text) => {
      setState((s) => {
        const rev = {
          id: `rev-${Date.now()}`,
          supplierId,
          productId,
          author: `${s.buyerProfile.name}, ${s.buyerProfile.city}`,
          rating,
          text,
          date: todayShort(),
        };
        const supRevs = [rev, ...s.reviews.filter((r) => r.supplierId === supplierId)];
        const avg = (supRevs.reduce((a, b) => a + b.rating, 0) / supRevs.length).toFixed(1);
        return {
          ...s,
          reviews: [rev, ...s.reviews],
          suppliers: s.suppliers.map((sup) =>
            sup.id === supplierId ? { ...sup, rating: Number(avg), reviewCount: sup.reviewCount + 1 } : sup
          ),
        };
      });
      toast('Thank you! Review published.');
    },
    [toast]
  );

  // Subscription upgrade (Sample demo payment)
  const upgradeSubscription = useCallback(
    (plan, price) => {
      setState((s) => ({
        ...s,
        sellerProfile: {
          ...s.sellerProfile,
          subscription: {
            ...s.sellerProfile.subscription,
            plan,
            price,
            expiresOn: '31 Dec 2027',
            history: [
              { id: `pay-${Date.now()}`, date: todayShort(), plan: `${plan} Plan (Sample)`, amount: price, status: 'Paid' },
              ...s.sellerProfile.subscription.history,
            ],
          },
        },
      }));
      toast(`Upgraded to ${plan} plan (Sample demo)`);
    },
    [toast]
  );

  // Notifications & Support
  const markAllNotifsRead = useCallback((role) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.role === role ? { ...n, read: true } : n)),
    }));
  }, []);

  const submitComplaint = useCallback(
    (subject, detail) => {
      const code = `CMP-${Math.floor(100 + Math.random() * 899)}`;
      setState((s) => ({
        ...s,
        complaints: [{ id: code, role: s.role, subject, detail, date: todayShort(), status: 'Open' }, ...s.complaints],
      }));
      toast(`Support ticket #${code} submitted`);
    },
    [toast]
  );

  const value = {
    state,
    toasts,
    toast,
    dismissToast,
    toggleTheme,
    setScreen,
    setRole,
    enterBuyerAsGuest,
    switchRoleLive,
    setBuyerTab,
    setSellerTab,
    resetDemo,
    replaySplash,
    updateBuyerProfile,
    addBuyerAddress,
    updateSellerProfile,
    setSellerVerificationStatus,
    resubmitSellerDocs,
    completeEntry,
    logout,
    deleteAccount,
    updateNotifPrefs,
    changeMobileNumber,
    toggleWishlistProduct,
    toggleWishlistSupplier,
    trackProductView,
    sendEnquiry,
    postRequirement,
    quoteRequirement,
    markLeadViewed,
    updateLeadStatus,
    saveLeadMeta,
    sendQuotation,
    requestRevision,
    acceptQuotation,
    rejectQuotation,
    sendMessage,
    addProduct,
    updateProduct,
    deleteProduct,
    addReview,
    upgradeSubscription,
    markAllNotifsRead,
    submitComplaint,
  };

  return <WoodMartContext.Provider value={value}>{children}</WoodMartContext.Provider>;
}

export function useWoodMart() {
  const ctx = useContext(WoodMartContext);
  if (!ctx) throw new Error('useWoodMart must be used inside WoodMartProvider');
  return ctx;
}
